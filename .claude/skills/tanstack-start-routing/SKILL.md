---
name: tanstack-start-routing
description: Use when adding or editing routes, layouts, server/API routes, loaders, or SEO in this TanStack Start app. Covers file-based routing conventions, the server.handlers API, and the seo() helper.
---

# TanStack Start routing

This project uses TanStack Start (SSR) with TanStack Router file-based routing.
Routes live in `src/routes/`. The plugin generates `src/routeTree.gen.ts` — never
edit it by hand.

## Adding a page route

Keep route files thin: a route file should export only `Route`. Put the component
in `src/components/` and import it. Exporting non-route members from a route file
triggers a code-splitting warning.

```tsx
// src/routes/about.tsx
import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/about";
import { seo } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: seo({
      title: "About",
      description: "About this site.",
      url: absoluteUrl("/about"),
    }),
  }),
  component: About,
});
```

Use the `@/*` alias for source code and `#/*` for shared types under `types/`.

## File naming conventions

- `routes/users.ts` → `/users`
- `routes/users/$id.ts` → `/users/$id` (dynamic segment)
- `routes/users.$id.posts.ts` → `/users/$id/posts` (flat style)
- `routes/api/file/$.ts` → `/api/file/$` (splat)
- `routes/my-script[.]js.ts` → `/my-script.js` (escaped literal dot)

Each resolved path may have only one handler file, or the build errors.

## Server / API routes

Add a `server.handlers` object to a `createFileRoute` call. Handlers receive
`{ request }` and return a `Response`. The file can be `.ts` (API-only) or `.tsx`
(API + component in one file).

```ts
// src/routes/api/hello.ts
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: async ({ request }) => Response.json({ ok: true }),
      POST: async ({ request }) => {
        const body = await request.json();
        return Response.json({ echo: body });
      },
    },
  },
});
```

For literal dots in the path (e.g. `/sitemap.xml`), name the file
`sitemap[.]xml.ts`. See `src/routes/sitemap[.]xml.ts` and `src/routes/robots[.]txt.ts`.

## Loaders

Prefer route `loader`s for data needed before render. They run on the server
during SSR. For shared/cached server state, integrate with TanStack Query (see the
`tanstack-query` skill).

```tsx
export const Route = createFileRoute("/people")({
  loader: async () => {
    const res = await fetch("https://api.example.com/people");
    return res.json();
  },
  component: People,
});

function People() {
  const data = Route.useLoaderData();
  // ...
}
```

## Root layout & SEO defaults

`src/routes/__root.tsx` is the shell. Site-wide meta defaults are set there via
`seo()` with values from `siteConfig` (`src/lib/site.ts`). Per-page `head()` meta
overrides/extends the defaults.

## After editing routes

Run `pnpm check` and, for behavior changes, `pnpm test`. The dev server
regenerates `routeTree.gen.ts` automatically; a one-off `pnpm build` also does.
