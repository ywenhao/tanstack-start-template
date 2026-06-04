---
name: vite-plus-toolchain
description: Use when linting, formatting, testing, or configuring tooling in this project. Explains the Vite+ (vp) CLI, where lint/format/test config lives, the pre-commit hooks, and why ESLint/Prettier/standalone Vitest are intentionally absent.
---

# Vite+ (`vp`) toolchain

This project uses [Vite+](https://viteplus.dev) as a single, Rust-powered
toolchain (`vp`): Oxlint for linting, Oxfmt for formatting, and a bundled
Vitest-compatible test runner. There is **no** ESLint, Prettier, or standalone
`vitest` — do not add them.

## Config location

Everything is configured in `vite.config.ts` (imported from `vite-plus`, not
`vite`):

- `lint` — Oxlint options. `options.typeCheck: true` means `vp check` also runs
  TypeScript type-checking. The Vite+ oxlint plugin enforces importing config
  helpers from `vite-plus`.
- `fmt` — Oxfmt options. Defaults: double quotes, semicolons, trailing commas.
- `test` — test runner config (jsdom env, globals, `src/test/setup.ts`).
- `staged` — lint-staged-style map run by the pre-commit hook.

Both `lint` and `fmt` ignore `**/routeTree.gen.ts` (generated).

## Commands

```bash
pnpm check          # format + lint + typecheck — run before finishing a task
pnpm check:fix      # same, auto-fix
pnpm lint           # oxlint only (type-aware)
pnpm lint:fix
pnpm format         # oxfmt write
pnpm format:check
pnpm typecheck      # tsc --noEmit
pnpm test           # vp test run
pnpm test:watch
```

Under the hood these call `vp lint`, `vp format`, `vp check`, `vp test`.

## Tests

- Import the test API from `vite-plus/test`, never `vitest`:

  ```ts
  import { describe, it, expect } from "vite-plus/test";
  ```

- `globals: true` is set, and globals + `@testing-library/jest-dom` matchers are
  typed via `tsconfig.json` `types` (`vite-plus/test/globals`,
  `@testing-library/jest-dom`).
- Component tests use `@testing-library/react` + jsdom. See `src/test/`.

## Pre-commit hooks

`pnpm install` runs the `prepare` script (`vp config`), which installs git hooks
into `.vite-hooks/`. On commit, `.vite-hooks/pre-commit` runs `vp staged`, which
formats and lints staged files per the `staged` config in `vite.config.ts`.

- The hook logic file `.vite-hooks/pre-commit` is committed; the generated runner
  `.vite-hooks/_/` is gitignored and regenerated on install.
- Bypass once with `VITE_GIT_HOOKS=0 git commit ...` (avoid unless necessary).

## Adding/adjusting lint rules

Edit the `lint.rules` object in `vite.config.ts` (ESLint-v8-compatible rule
names / Oxlint categories like `correctness`, `suspicious`, `pedantic`). Don't
create a separate `.oxlintrc.json` unless you have a specific reason — keep config
centralized in `vite.config.ts`.

## Editor integration

Install the **Oxc** extension (VS Code: `oxc.oxc-vscode`; Zed: the `oxc`
extension). Both `.vscode/settings.json` and `.zed/settings.json` are preconfigured
to use the project-local Oxc binaries for format-on-save and lint diagnostics.
