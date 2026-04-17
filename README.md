# Codex Admin Quick Start

A reusable admin template built with React, TypeScript, Ant Design v6, Tailwind CSS, ESLint, and Prettier.

## Stack

- React 19
- TypeScript
- Ant Design v6
- Tailwind CSS
- Rsbuild (bundler)
- RSTest + Testing Library

## Scripts (Bun)

- `bun run dev` - start development server
- `bun run build` - typecheck and build production bundle
- `bun run preview` - preview production build
- `bun run lint` - run ESLint
- `bun run test` - run unit tests
- `bun run format` - format project with Prettier

## Structure

- `src/routes` - route config, router builder, and provider
- `src/routes/form-route-contract.ts` - form route mode contract utilities
- `src/infrastructure/auth` - role and permission sandbox
- `src/infrastructure/http` - shared HTTP client and error normalization
- `src/infrastructure/msw` - dev-only MSW bootstrap and handlers (`/dev` routes only)
- `src/pages/home/*` - public pages
- `src/pages/templates/*` - template pages and feature API modules
- `src/shared/layout` - admin shell layout
- `src/shared/contexts` - global cross-page runtime contexts (for example theme mode)
- `src/shared/hooks` - reusable React hooks (for example table pagination behavior)
- `src/shared/utils` - focused pure helpers (for example display name normalization)

## Notes

- No Ant Design Pro is used.
- Routing, permissions, and menu are driven by typed route contracts.
- Theme mode supports `light` / `dark` / `system`; avoid hardcoded light-only background colors in new UI code.

## AI Documentation Pack

- Entry: `docs/ai/prompt-entry.md`
- Index: `docs/ai/README.md`
- Business routing map: `docs/ai/business-map.yaml`
- Component catalog: `docs/ai/component-catalog.yaml`
- Page recipes: `docs/ai/page-recipes.yaml`
- Rules: `docs/ai/ai-rules.md`
