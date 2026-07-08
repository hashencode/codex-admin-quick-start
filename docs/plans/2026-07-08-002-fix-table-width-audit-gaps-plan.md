---
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
execution: code
product_contract_source: ce-plan-bootstrap
title: "fix: Resolve table width audit gaps"
date: 2026-07-08
---

# fix: Resolve table width audit gaps

## Goal Capsule

Use the existing `qa:table-widths` workflow to close the current static audit gaps in `codex-admin-quick-start`. The work is limited to table column widths and `scroll.x` values reported by the audit.

## Project Plan Output Compatibility

- Business classification: template list/detail/dashboard/form examples; mapped to `list-query-standard`, `custom-page-shell`, `form-three-mode`, and `advanced-form` as existing page types.
- Page module split: filter unchanged; content table columns and scroll fixed; feedback unchanged; permission unchanged.
- Form type decision: no new form type selection. Existing basic/step/advanced/detail page decisions stay unchanged.
- Reuse list: Ant Design `Table`, existing page-local column definitions, existing action column constants, `scripts/audit-table-widths.ts`, and `src/test/table-width-audit.test.ts`.
- File change list: add this plan; modify only files reported by `bun run qa:table-widths`.
- Test plan: run strict table audit for the happy path; run audit unit tests and typecheck for regression coverage.
- Risk list: permission/params/state not touched; theme risk low because no visual style tokens are added; scroll width risk mitigated by summing fixed column widths conservatively.

## Scope Boundaries

In scope:

- Add missing ordinary column `width` values.
- Add missing `scroll={{ x: ... }}` values for tables with fixed column widths.
- Keep operation columns on their existing fixed width path.

Out of scope:

- Runtime DOM sampling.
- Business API, routing, permission, filtering, pagination, and state changes.
- Refactoring table abstractions or changing visible table copy.

## Implementation Units

### U1: Template Surface Gaps

- Fix gaps in dashboard, advanced form, profile, list prompt generator, and table query template pages.
- Verification: `bun run qa:table-widths -- --strict`.

### U2: Regression Gates

- Run the audit test suite and TypeScript check.
- Verification: `bun run test -- src/test/table-width-audit.test.ts` and `bun run typecheck`.

## Definition Of Done

- Strict table width audit reports no issues.
- Existing audit tests pass.
- TypeScript passes.
- Changes are committed separately from the workflow setup commit.
