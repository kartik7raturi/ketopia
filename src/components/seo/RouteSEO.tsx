import { useLocation } from "react-router-dom";
import { SEO } from "@/components/seo/SEO";
import { FAQ_ITEMS, FAQ_SECTION_ITEMS } from "@/lib/seo/faqContent";
import {
  breadcrumbSchema,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo/schema";

const publicPages: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Custom Keto Diet Plans, Recipes & Meal Planning",
    description:
      "Build a personalized keto diet plan, explore practical low-carb recipes, and plan balanced meals with Ketopia.",
  },
  "/recipes": {
    title: "Easy Keto Recipes for Breakfast, Lunch & Dinner",
    description:
      "Browse keto-friendly breakfast, lunch, dinner, snack, and dessert recipes with ingredients, steps, and nutrition details.",
  },
  "/quick-meals": {
    title: "Quick Keto Meals Ready in 30 Minutes",
    description:
      "Find simple keto and low-carb meal ideas with practical prep times, ingredients, and nutrition details.",
  },
  "/ai-meal-plan": {
    title: "AI Keto Meal Planner",
    description:
      "Build a personalized keto meal plan around your food preferences, restrictions, and goals.",
  },
  "/challenges": {
    title: "Keto and Healthy Habit Challenges",
    description:
      "Explore structured challenges that help you build consistency with keto, nutrition, movement, and everyday wellness habits.",
  },
  "/course": {
    title: "Keto Course: Learn the Ketogenic Diet Step by Step",
    description:
      "Learn keto fundamentals, meal planning, and practical strategies through Ketopia's self-paced video course.",
  },
  "/course-sales": {
    title: "Ketopia Keto Course and Meal Planning Program",
    description:
      "Explore Ketopia's structured keto learning program, practical meal planning resources, and tools for your low-carb journey.",
  },
  "/transformations": {
    title: "Ketopia Community Stories and Transformations",
    description:
      "Read community-shared stories about building sustainable habits with keto recipes, meal planning, and everyday support.",
  },
  "/guide": {
    title: "Keto Diet Guide for Beginners",
    description:
      "Start with the basics of ketogenic eating, keto-friendly foods, macro tracking, and practical meal planning.",
  },
  "/stories": {
    title: "Keto Journey Stories from the Ketopia Community",
    description:
      "Explore personal stories from people working toward their nutrition and wellness goals with Ketopia.",
  },
  "/blog": {
    title: "Keto Nutrition Articles, Guides & Meal Planning Tips",
    description:
      "Explore practical articles on keto nutrition, low-carb ingredients, meal plans, and getting started with ketogenic eating.",
  },
  "/faq": {
    title: "Keto Diet FAQs: Food, Macros & Getting Started",
    description:
      "Find clear answers to common questions about ketogenic eating, keto foods, ketosis, and meal planning.",
  },
  "/support": {
    title: "Ketopia Support and Help Center",
    description:
      "Get help with Ketopia features, your account, recipes, and keto meal planning tools.",
  },
  "/about": {
    title: "About Ketopia: Keto Recipes, Plans & Learning",
    description:
      "Learn about Ketopia and our resources for keto recipes, personalized meal plans, and nutrition tracking.",
  },
  "/careers": {
    title: "Careers at Ketopia",
    description:
      "Learn about opportunities to help Ketopia build useful keto recipes, meal-planning tools, and community resources.",
  },
  "/privacy": {
    title: "Ketopia Privacy Policy",
    description:
      "Read how Ketopia handles personal information and protects your privacy when you use our website and services.",
  },
  "/terms": {
    title: "Ketopia Terms of Service",
    description:
      "Review the terms and conditions for using Ketopia's website, content, and services.",
  },
  "/contact": {
    title: "Contact Ketopia",
    description:
      "Contact the Ketopia team with questions about keto recipes, meal plans, your account, or our services.",
  },
  "/imprint": {
    title: "Ketopia Imprint",
    description: "Find publisher and contact information for the Ketopia website.",
  },
  "/refund-policy": {
    title: "Ketopia Refund Policy",
    description: "Review the refund and cancellation terms for Ketopia purchases.",
  },
  "/shop": {
    title: "Keto Products and Resources from Ketopia",
    description:
      "Browse products and resources selected for people following a ketogenic or low-carb lifestyle.",
  },
  "/vip-upgrade": {
    title: "Ketopia Premium Keto Plans and Tracking Tools",
    description:
      "Explore Ketopia premium features for custom keto plans, meal planning, recipes, and progress tracking.",
  },
  "/ketopia-plr": {
    title: "Ketopia Private Label Rights Program",
    description:
      "Learn about Ketopia's private label rights program and its keto-focused content and resources.",
  },
};

const noindexPaths = [
  "/auth",
  "/reset-password",
  "/checkout",
  "/dashboard",
  "/profile",
  "/admin",
  "/articles",
  "/onboarding",
  "/ai-meal-plan",
  "/thank-you",
  "/thank-you-vip",
  "/community",
  "/leaderboard",
  "/marketplace",
  "/progress",
  "/tracker",
  "/weekly-plan",
  "/custom-plan",
];

const isPathOrChild = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

const faqSchema = (items: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

const RouteSEO = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const isBlogPost = path.startsWith("/blog/");
  const isRecipe = path.startsWith("/recipes/");
  const isCourseLesson = /^\/course\/[^/]+\/[^/]+$/.test(path);
  const isPrivate =
    noindexPaths.some((privatePath) => isPathOrChild(path, privatePath)) ||
    isCourseLesson ||
    path.startsWith("/community/join/") ||
    (!publicPages[path] && !isBlogPost && !isRecipe);
  const title = publicPages[path]?.title ??
    (isBlogPost
      ? "Keto Article"
      : isRecipe
        ? "Keto Recipe"
        : isCourseLesson
          ? "Keto Course Lesson"
          : "Page Not Found");
  const description = publicPages[path]?.description ??
    "Explore Ketopia's keto recipes, meal planning resources, and practical guides.";

  const jsonLd: object[] = [];
  if (path === "/") {
    jsonLd.push(organizationSchema(), websiteSchema(), faqSchema(FAQ_SECTION_ITEMS));
  } else if (path === "/faq") {
    jsonLd.push(faqSchema(FAQ_ITEMS));
  } else if (path === "/recipes") {
    jsonLd.push(
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Keto Recipes", path: "/recipes" },
      ]),
    );
  } else if (path === "/course") {
    jsonLd.push(
      {
        "@context": "https://schema.org",
        "@type": "Course",
        name: "Master Keto, Step by Step",
        description:
          "Video lessons covering everything from keto basics to advanced fat-loss strategies.",
        provider: {
          "@type": "Organization",
          name: "Ketopia",
          url: "https://ketopia.online/",
        },
      },
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Keto Course", path: "/course" },
      ]),
    );
  } else if (
    publicPages[path] &&
    path !== "/" &&
    path !== "/recipes" &&
    !path.startsWith("/blog/")
  ) {
    const name = publicPages[path].title.split(":")[0];
    jsonLd.push(
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name, path },
      ]),
    );
  }

  return (
    <SEO
      title={title}
      description={description}
      path={path}
      noindex={isPrivate}
      jsonLd={jsonLd}
    />
  );
};

export default RouteSEO;
