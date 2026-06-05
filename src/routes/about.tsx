import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/about";
import { seo } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: seo({
      title: "About | TanStack Start Template",
      description: "Learn about this TanStack Start template and what it includes.",
      url: absoluteUrl("/about"),
    }),
  }),
  component: About,
});
