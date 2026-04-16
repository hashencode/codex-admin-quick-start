# AGENTS

## Mandatory Read Order (before any business implementation)
1. `docs/ai/ai-rules.md`
2. `docs/ai/business-map.yaml`
3. `docs/ai/page-recipes.yaml`
4. `docs/ai/component-catalog.yaml`
5. `src/routes/routes.config.ts`
6. `src/infrastructure/auth/permissions.ts`

## Execution Protocol
- Do not write code immediately.
- First output an implementation plan.
- The plan must follow `docs/ai/ai-rules.md` exactly.

## Required Plan Output
1. Business classification (domain + recipe)
2. Page module split (filter/content/feedback/permission)
3. Form type decision (basic/step/advanced) with criteria
4. Reuse list (existing files/components/hooks)
5. File change list (add/modify)
6. Test plan (at least happy path + one failure/edge case)
7. Risk list (permission/params/state/theme)

## Hard Constraints
- Default to form readonly reuse for detail display; no standalone detail page unless special-case criteria are met.
- Avoid hardcoded styles; keep `light/dark/system` compatibility.
- Any violation of `docs/ai/ai-rules.md` means the plan is invalid and must be regenerated.
