# Codex Admin Quick Start

A reusable admin template built with React, TypeScript, Ant Design v6, Tailwind CSS, ESLint, and Prettier.

## Stack

- React 19
- TypeScript
- Ant Design v6
- Tailwind CSS
- Rsbuild (bundler)
- Vitest + Testing Library

## Scripts (Bun)

- `bun run dev` - start development server
- `bun run build` - typecheck and build production bundle
- `bun run preview` - preview production build
- `bun run lint` - run ESLint
- `bun run test` - run unit tests
- `bun run format` - format project with Prettier

## Structure

- `src/contracts` - route contract and validators
- `src/shared/layout` - admin shell layout
- `src/infrastructure/auth` - role and permission sandbox
- `src/domain/*` - feature pages (dashboard/form/list/profile/exception)

## Notes

- No Ant Design Pro is used.
- Routing, permissions, and menu are driven by typed route contracts.
