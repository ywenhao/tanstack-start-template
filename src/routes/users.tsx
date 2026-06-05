import { createFileRoute } from "@tanstack/react-router";
import { Users } from "@/components/users";
import { usersQuery } from "@/lib/server/users";
import { seo } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/users")({
  head: () => ({
    meta: seo({
      title: "Users | TanStack Start Template",
      description: "Example list backed by a TanStack Start server function.",
      url: absoluteUrl("/users"),
    }),
  }),
  // Prefetch on the server so the data is ready (and SSR'd) before render.
  loader: ({ context }) => context.queryClient.ensureQueryData(usersQuery()),
  component: Users,
});
