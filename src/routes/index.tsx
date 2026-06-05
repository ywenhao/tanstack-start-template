import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/home";
import { seo } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo({
      title: "Home | TanStack Start Template",
      description:
        "Welcome to a production-ready TanStack Start template with Vite, TypeScript, Tailwind CSS, and Vite+.",
      url: absoluteUrl("/"),
    }),
  }),
  component: Home,
});
