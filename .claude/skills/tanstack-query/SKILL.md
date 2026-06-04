---
name: tanstack-query
description: Use when fetching, caching, or mutating server state with TanStack Query in this TanStack Start app — useQuery/useMutation, query keys, SSR hydration, and the project's QueryClient wiring.
---

# TanStack Query

This project wires TanStack Query into TanStack Start with SSR hydration. The
integration lives in `src/integrations/tanstack-query/` and is connected to the
router in `src/router.tsx` via `setupRouterSsrQueryIntegration`. The `QueryClient`
is available on the router context.

## Where things are

- `src/integrations/tanstack-query/root-provider.tsx` — `getContext()` returns the
  `{ queryClient }` used as router context, and the provider component.
- `src/router.tsx` — calls `setupRouterSsrQueryIntegration({ router, queryClient })`
  so queries dehydrate on the server and hydrate on the client automatically.

## Client-side queries

```tsx
import { useQuery } from "@tanstack/react-query";

function Profile({ userId }: { userId: string }) {
  const { data, isPending, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetch(`/api/users/${userId}`).then((r) => r.json()),
  });

  if (isPending) return <p>Loading…</p>;
  if (error) return <p>Failed to load.</p>;
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
```

## Query keys

Use stable, serializable, hierarchical keys: `["user", userId]`,
`["posts", { page }]`. Keep key construction consistent so invalidation is
predictable. Consider a per-feature key factory for larger apps.

## Prefetch in a loader (SSR-friendly)

Because the SSR Query integration is set up, prefetching in a route loader makes
data available immediately on first paint and hydrates on the client:

```tsx
export const Route = createFileRoute("/posts")({
  loader: async ({ context }) => {
    await context.queryClient.prefetchQuery({
      queryKey: ["posts"],
      queryFn: () => fetch("/api/posts").then((r) => r.json()),
    });
  },
  component: Posts,
});

function Posts() {
  const { data } = useQuery({
    queryKey: ["posts"],
    queryFn: () => fetch("/api/posts").then((r) => r.json()),
  });
  // data is already populated from the server
}
```

## Mutations

```tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";

function AddPost() {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: (post: NewPost) =>
      fetch("/api/posts", { method: "POST", body: JSON.stringify(post) }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
  // mutation.mutate(newPost)
}
```

## Notes

- Devtools are mounted via `TanStackDevtools` in `__root.tsx` (dev only).
- Don't create ad-hoc `QueryClient` instances in components — use the one from
  context / the provider so SSR hydration stays consistent.
- After changes, run `pnpm check` and `pnpm test`.
