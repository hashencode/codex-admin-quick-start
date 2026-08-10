---
title: Remove Generic Readonly Submission Feedback - Plan
type: fix
date: 2026-08-07
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# Remove Generic Readonly Submission Feedback - Plan

## Goal Capsule

- **Objective:** Remove the generic readonly submission warning and unused configuration contract while preserving disabled controls, hidden actions, and behavior-level write blocking.
- **Authority:** The user request and the readonly rules in `docs/ai/ai-rules.md`, `docs/ai/page-recipes.yaml`, and `.agents/memories/ACTIVE.md` override legacy template copy.
- **Execution profile:** Surgical changes to the shared contract, the basic form template, and existing tests; no route, permission, API, layout, or theme changes.
- **Stop conditions:** Stop if removing the warning would also remove the readonly early return or alter add/modify behavior.
- **Tail ownership:** Leave implementation uncommitted unless the user separately requests staging or delivery.

## Product Contract

### Summary

The basic readonly form remains visibly and behaviorally readonly without displaying generic “view mode cannot submit” feedback.

### Problem Frame

`BasicCrudFormRecipe` already hides actions and disables fields without rendering a generic readonly notice, but the basic form template still carries a generic warning call and an unused `submitBlockedMessage` contract. The remaining code contradicts the current readonly form policy and keeps an obsolete template capability alive.

### Requirements

- R1. Readonly forms must not render a generic view-mode Alert or emit a generic readonly submission warning.
- R2. Readonly forms must continue to hide or disable write controls and stop programmatic submissions before API calls.
- R3. `submitBlockedMessage` must be removed from the shared contract, page specification, and test fixture because no runtime code consumes it.
- R4. Add and modify submission behavior, success feedback, request-error feedback, routes, and permissions must remain unchanged.

### Scope Boundaries

- No changes to `BasicCrudFormRecipe` layout, mode parsing, route registration, permission contracts, API payloads, or shared message semantics.
- Do not refactor unrelated form-controller or hook code.
- Existing remote-search and upload work in the working tree remains untouched.

## Planning Contract

### Business Classification and Page Shape

- **Domain and recipe:** `form-management` using the `form-three-mode` / `BasicCrudFormRecipe` pattern.
- **Modules:** Filter area not applicable; content structure unchanged; feedback area removes generic readonly copy; permission area retains existing route and write guards.
- **Form type:** Basic three-mode form because the work changes existing `add / modify / readonly` behavior and introduces no new workflow or field structure.
- **Readonly detail strategy:** Continue reusing the same form in readonly mode.
- **Standard filter fields and action-column width:** Not applicable; no list filter or table action column changes.
- **Risk coverage:** Invalid parameters and permission branches remain under existing tests; query interaction is not applicable.

### Key Technical Decisions

- KTD1. Convert the generic readonly warning branch into a silent early return; the return remains the write boundary.
- KTD2. Delete `submitBlockedMessage` rather than deprecating it because repository-wide search shows no runtime consumer.
- KTD3. Verify the guard through programmatic submission, because hidden controls alone do not prove that the write adapter cannot run.

### Sequencing

Remove the contract and fixtures first, then clean the basic form guard, then update regression coverage and run a repository-wide residual scan.

## Implementation Units

### U1. Remove the obsolete contract and fixture configuration

- **Goal:** Remove the unused blocked-message capability from shared types and reusable specifications.
- **Requirements:** R1, R3.
- **Files:**
  - `src/shared/template-kit/contracts/page-state-contract.ts`
  - `src/shared/template-kit/recipes/basic-crud-form-recipe.test.tsx`
- **Approach:** Delete `submitBlockedMessage` from `FormStateCopyContract` and remove it from the base recipe test specification. Keep `submitSuccessMessage` unchanged.
- **Test scenarios:**
  - Readonly recipe rendering contains no generic notice, exposes no save action, and keeps form controls disabled.
  - Existing add/modify recipe and validation behavior remains green after the fixture change.
- **Verification:** TypeScript accepts all form specifications and repository search finds no shared-contract reference.

### U2. Make the basic-form readonly submission guard silent

- **Goal:** Remove the generic warning side effect without weakening write prevention.
- **Requirements:** R1, R2, R4.
- **Files:**
  - `src/pages/templates/form/basic-form-page.tsx`
  - `src/pages/templates/form/basic-form-page.test.tsx`
- **Approach:** Remove the page-level `submitBlockedMessage` entry and generic readonly warning call while retaining the early return. Remove `message` wiring only if it becomes unused after accounting for normal success and failure feedback.
- **Test scenarios:**
  - Programmatic submission in readonly mode produces no create/update request and no generic warning.
  - Readonly controls remain disabled and the save action remains unavailable.
  - Add and modify modes retain their existing write request, success feedback, and error feedback behavior.
- **Verification:** Targeted recipe and page tests pass, and diff review confirms the readonly return still precedes write logic.

## Verification Contract

| Gate | Applies to | Done signal |
|---|---|---|
| TypeScript typecheck | U1-U2 | `bun run typecheck` passes. |
| Targeted tests | U1-U2 | Shared recipe and basic-form page suites pass. |
| Full regression suite | U1-U2 | `bun run test` passes. |
| Lint | Changed TypeScript files | ESLint reports no newly introduced errors or unused imports. |
| Residual scan | Entire repository | Production source contains no `submitBlockedMessage` or generic readonly submission copy. |
| Diff boundary | Entire change | Existing remote-search, upload, and unrelated plan changes remain untouched. |

## Definition of Done

- Generic readonly Alert/toast/warning copy and `submitBlockedMessage` references are absent from production code and test fixtures.
- The readonly path still prevents write requests through an explicit early return.
- Add/modify feedback and all route, permission, API, layout, and theme behavior remain unchanged.
- Targeted tests, typecheck, lint, residual scan, and the full test suite pass.
- No unrelated refactor, formatting churn, abandoned experiment, staging, commit, or push is included.
