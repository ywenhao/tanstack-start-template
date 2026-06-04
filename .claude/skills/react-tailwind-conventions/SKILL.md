---
name: react-tailwind-conventions
description: Use when writing React 19 components or Tailwind CSS v4 styles in this project — component patterns, Server Functions, the cn-style class handling, and Tailwind v4 (CSS-first) configuration.
---

# React 19 + Tailwind CSS v4 conventions

## React 19

- Function components only. Components live in `src/components/`; route files
  import them (keep route files thin — see the `tanstack-start-routing` skill).
- React 19 is the compiler-friendly baseline. Don't reach for manual `useMemo`/
  `useCallback` everywhere — only when profiling shows a need.
- Prefer Suspense + the router's loaders / TanStack Query over ad-hoc
  `useEffect` data fetching.

### Server Functions

TanStack Start server functions run only on the server and are safe for secrets:

```tsx
import { createServerFn } from "@tanstack/react-start";

const getTime = createServerFn({ method: "GET" }).handler(async () => {
  return new Date().toISOString();
});
```

Call them from components or loaders. Environment variables without the `VITE_`
prefix are server-only and won't leak to the client bundle.

## Tailwind CSS v4

This project uses Tailwind v4 with the Vite plugin (`@tailwindcss/vite`) — there is
**no `tailwind.config.js`**. Configuration is CSS-first.

- The entry is `src/styles.css`, imported in `__root.tsx` as `?url`.
- Customize the theme with `@theme` in CSS, not a JS config:

  ```css
  @import "tailwindcss";

  @theme {
    --color-brand: oklch(0.7 0.15 250);
    --font-display: "Inter", sans-serif;
  }
  ```

- The `@tailwindcss/typography` plugin is installed; enable it in CSS with
  `@plugin "@tailwindcss/typography";` and use `prose` classes.

### Class strings

- Keep class lists readable; group by layout → spacing → color → state.
- For conditional/variant classes, a small `clsx`/`cva` helper is fine — add the
  dependency if you introduce one, and update the Tailwind `classRegex` in
  `.vscode/settings.json` so IntelliSense works inside it.

## Accessibility

- Use semantic elements and label interactive controls. Oxlint includes
  jsx-a11y-style correctness rules; `pnpm check` will flag common issues.

## Before finishing

Run `pnpm check` (format + lint + typecheck) and `pnpm test`.
