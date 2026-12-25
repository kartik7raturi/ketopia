import { supabase } from "../src/integrations/supabase/client";

interface SitemapRequest {
  method?: string;
}

interface SitemapResponse {
  setHeader(name: string, value: string): void;
  status(code: number): SitemapResponse;
  send(body: string): void;
}

interface RecipeUrl {
  slug: string;
  lastmod: string | null;
}

const PAGE_SIZE = 1000;
const MAX_URLS = 50000;
const xmlEscape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

async function fetchRecipeUrls(): Promise<RecipeUrl[]> {
  const recipes: RecipeUrl[] = [];

  for (let offset = 0; offset < MAX_URLS; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("recipes")
      .select("slug,updated_at")
      .order("updated_at", { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) throw error;
    const rows = data ?? [];
    recipes.push(
      ...rows.map((recipe) => ({ slug: recipe.slug, lastmod: recipe.updated_at })),
    );
    if (rows.length < PAGE_SIZE) break;
  }

  if (recipes.length < MAX_URLS) {
    for (let offset = 0; offset < MAX_URLS - recipes.length; offset += PAGE_SIZE) {
      const { data, error } = await supabase
        .from("user_recipes")
        .select("slug,created_at")
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) throw error;
      const rows = data ?? [];
      recipes.push(
        ...rows.map((recipe) => ({ slug: recipe.slug, lastmod: recipe.created_at })),
      );
      if (rows.length < PAGE_SIZE) break;
    }
  }

  const seen = new Set<string>();
  return recipes.filter((recipe) => {
    if (!recipe.slug || seen.has(recipe.slug)) return false;
    seen.add(recipe.slug);
    return true;
  });
}

export default async function handler(req: SitemapRequest, res: SitemapResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).send("Method not allowed");
  }

  try {
    const recipes = await fetchRecipeUrls();
    const urls = recipes
      .map(({ slug, lastmod }) => {
        const loc = `https://ketopia.online/recipes/${encodeURIComponent(slug)}`;
        const modified = lastmod ? `<lastmod>${xmlEscape(lastmod.slice(0, 10))}</lastmod>` : "";
        return `<url><loc>${xmlEscape(loc)}</loc>${modified}</url>`;
      })
      .join("");
    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls +
      "</urlset>";

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
    if (req.method === "HEAD") return res.status(200).send("");
    return res.status(200).send(xml);
  } catch (error) {
    console.error("Failed to generate recipe sitemap", error);
    return res.status(500).send("Unable to generate recipe sitemap");
  }
}
