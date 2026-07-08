---
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
execution: code
product_contract_source: ce-plan-bootstrap
title: 'chore: Add table width audit workflow'
date: 2026-07-08
---

# chore: Add table width audit workflow

## Goal Capsule

- **Objective:** Add the reusable table column width audit workflow to this template repository so future list work starts from a fast static check.
- **Authority:** Preserve existing template behavior, routes, permissions, theme support, and page recipes.
- **Execution profile:** Small developer-tooling sync with focused tests and no runtime UI behavior change.
- **Stop conditions:** Stop if the copied auditor cannot typecheck in this repository or if the audit produces ambiguous failures that require page behavior changes.

---

## Product Contract

### Summary

This plan syncs the table width audit experience from `fzzx-admin` into the template repository as a report-only quality tool.
The command should detect missing static `width`, missing `scroll.x`, undersized static `scroll.x`, and unresolved dynamic width cases without modifying business code.

### Problem Frame

Column width fixes are easy to miss when developers rely on manual grep and browser inspection.
The template should carry a repeatable first-pass audit command so new repositories inherit the workflow before business pages diverge.

### Requirements

- R1. Add a project-local command for static Ant Design `Table` width auditing.
- R2. Detect high-confidence missing column `width` values and missing `scroll.x` contracts.
- R3. Detect known column width totals that exceed available static `scroll.x` values.
- R4. Report dynamic or unresolved width expressions as manual review warnings, not auto-fixes.
- R5. Document the command in the list column width rules without introducing production API or business-page assumptions.
- R6. Keep all existing page behavior, permissions, routes, and theme behavior unchanged.

### Project Plan Output Compatibility

- **Business classification:** Developer workflow/tooling; no business domain and no page recipe.
- **Page module split:** Filter/content/feedback/permission modules are not touched.
- **Form type decision:** N/A; no form page is created or changed.
- **Reuse list:** `src/test`, `docs/ai/list-column-width-rules.md`, existing Bun/Rstest/TypeScript setup.
- **File change list:** Add `src/test/table-width-audit.ts`, add `src/test/table-width-audit.test.ts`, modify `package.json`, modify `docs/ai/list-column-width-rules.md`, modify `.agents/memories/LEARNINGS.md`.
- **Test plan:** Happy path table with complete widths passes; missing width and undersized scroll fail; unresolved width warns; project command scans current TSX tables.
- **Risk list:** Permission/routes/params/theme risk is low because no UI runtime code changes; false positives are the main risk.

### Scope Boundaries

- No automatic code rewrite mode.
- No production login, DOM measurement, or browser sampling in the static audit command.
- No changes to menus, routes, permissions, API contracts, or page templates.

---

## Planning Contract

### Key Technical Decisions

- KTD1. Keep the first synced version report-only by default because AST auto-fix would be fragile and existing repositories may have historical width debt; use `--strict` only when the repository is ready for blocking enforcement.
- KTD2. Place the auditor in `src/test` to reuse the existing test/tooling area and avoid creating a new root folder.
- KTD3. Use the existing `typescript` dependency for AST inspection instead of regex-only parsing or new dependencies.
- KTD4. Cap generic width suggestions to the template's conservative list rules; project-specific production measurements remain owned by downstream business repos.

---

## Implementation Units

### U1. Add Static Auditor and Tests

- **Goal:** Add the reusable TypeScript audit module plus focused parser tests.
- **Requirements:** R1, R2, R3, R4
- **Dependencies:** None
- **Files:** `src/test/table-width-audit.ts`, `src/test/table-width-audit.test.ts`
- **Approach:** Sync the proven auditor shape, keep exports testable, and localize width suggestions for template defaults.
- **Patterns to follow:** Existing `src/test` Rstest placement and TypeScript module style.
- **Test scenarios:** A complete table reports no issues; a missing width produces `missing-width`; an undersized scroll value produces `scroll-too-small`; an unresolved identifier produces `unknown-width`; semantic suggestions stay within template defaults.
- **Verification:** Focused Rstest coverage passes.

### U2. Wire Command and Documentation

- **Goal:** Make the audit easy to run and visible in the template rules.
- **Requirements:** R1, R5, R6
- **Dependencies:** U1
- **Files:** `package.json`, `docs/ai/list-column-width-rules.md`, `.agents/memories/LEARNINGS.md`
- **Approach:** Add `qa:table-widths`, document it as the first static check before manual/browser review, and add one concise memory entry.
- **Patterns to follow:** Existing package script style and concise memory format.
- **Test scenarios:** The package script resolves; docs explain the report-only boundary, strict mode, and do not mention project-specific production data.
- **Verification:** `bun run qa:table-widths` runs in this repository.

### U3. Verify Repository Integration

- **Goal:** Validate the synced workflow without touching unrelated behavior.
- **Requirements:** R1, R6
- **Dependencies:** U1, U2
- **Files:** No additional files expected.
- **Approach:** Run the audit command, focused tests, and typecheck; inspect git status for unrelated changes.
- **Patterns to follow:** Existing CE scoped-commit practice.
- **Test scenarios:** Current repository tables either pass or produce actionable audit output; TypeScript build includes the new test utility.
- **Verification:** `qa:table-widths`, focused Rstest, and typecheck pass or failures are documented.

---

## Verification Contract

| Gate                                                 | Applies to | Done signal                                                                                 |
| ---------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------- |
| `bun run qa:table-widths`                            | U1, U2     | Static audit completes and reports current repository status without blocking existing debt |
| `bun run test -- src/test/table-width-audit.test.ts` | U1         | Focused parser and reporting tests pass                                                     |
| `bun run typecheck`                                  | U1, U2     | New TypeScript utility compiles with the repository                                         |

---

## Definition of Done

- The audit command is available as `bun run qa:table-widths`.
- The command is documented as a static first-pass check with optional `--strict` enforcement.
- Focused tests cover pass, failure, edge, and manual-review cases.
- No route, permission, API, theme, or page runtime behavior changes are introduced.
