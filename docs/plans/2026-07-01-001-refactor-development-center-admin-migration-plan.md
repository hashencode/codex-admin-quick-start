---
title: refactor: Migrate development-center-admin onto starter template
type: refactor
status: active
date: 2026-07-01
---

# refactor: Migrate development-center-admin onto starter template

## Overview

Use `codex-admin-quick-start` as the starting template for a new target repo named `development-center-admin-new`, then migrate the old `development-center-admin` behavior into it page by page.

**Target repo:** `development-center-admin-new`

**Template repo:** `codex-admin-quick-start`

**Source repo:** `development-center-admin`

**Path convention:** Target file lists are relative to `development-center-admin-new`. Source references are relative to `development-center-admin` and appear only as migration evidence.

The migration goal is not to copy the old implementation. The target should keep the template project's route contract, permission model, theme system, `template-kit` recipes, and testing baseline, while preserving the old project's business contracts: API paths, success code semantics, role visibility, menu compatibility, upload/download behavior, default values, and page-specific special handling.

## Problem Frame

The old project is already on React + TypeScript + Rsbuild + Ant Design 6, but it carries many project-specific branches:

- login and menu data are stored in browser storage and old Vue menu links can still be opened from the shell
- API success is `code === 0`, login expiration is `code === 1`, and other codes use `msg`
- requests attach `token` and optional navigation year `year` headers
- roles are numeric business roles, including `发展中心 = 1`, `基地管理员 = 2`, `基地教师 = 3`, `基地学员 = 4`, and `论文专家 = 11`
- student and institution pages handle sensitive personal data such as身份证号、手机号、工作单位 and institution files
- pages contain non-CRUD actions such as import, template download, export, generate ticket, audit, arrange exam, insert student into room, and confirm arrangement
- several UI elements are role-specific and should not be flattened into template defaults

The target repo should therefore be built from the template, then receive a compatibility and migration layer before any page is migrated.

## Requirements Trace

- R1. Create `development-center-admin-new` from the current starter template rather than copying the old `src` wholesale.
- R2. Preserve old business behavior, including API contracts, path semantics, role visibility, token/year headers, upload/download flows, and old-system fallbacks.
- R3. Classify every old page before implementation as standard list, basic form, modal list, step form, or business override.
- R4. Prefer `StandardListPageRecipe`, `BasicCrudFormRecipe`, `ModalListPageRecipe`, and `StepFormRecipe` where the page fits.
- R5. Mark special pages and actions as `business override` instead of forcing them through a standard recipe.
- R6. Keep detail display on readonly form routes by default; do not add standalone detail pages unless the display structure is materially different.
- R7. Add explicit TypeScript API contracts and keep `docs/api/api.md` as the authority before page work starts.
- R8. Preserve route-prefix navigation so list -> add/modify/readonly does not lose menu highlight.
- R9. Cover migration with happy path, failure/edge, permission, parameter, query, and complex-interaction tests.
- R10. Maintain light/dark/system theme compatibility and avoid hardcoded legacy styles unless explicitly logged and bounded.

## Scope Boundaries

- Do not directly copy old layout primitives such as `ListLayout`, `TableLayout`, `FormLayout`, `SearchLayout`, or old Redux shell into the target.
- Do not add every old dependency up front. Add heavy dependencies only when a migrated page truly needs them.
- Do not redesign business workflows during migration. UI can move to the template baseline, but behavior should remain old-project compatible.
- Do not treat UI hiding as backend authorization. Backend permission enforcement remains required.
- Do not use template default behavior to replace old explicit behavior.
- Do not delete, simplify, or "normalize" old behavior merely because it looks unusual. Every unusual branch must be classified as preserve, adapter, override, defer-with-owner, or remove-with-confirmation before implementation.

### Deferred to Separate Tasks

- Backend permission hardening: this plan covers frontend migration and verification, not backend authorization changes.
- Old Vue system retirement: the target should preserve compatible outbound links first; removing them is a later product decision.
- Generalizing single-business components into starter-level shared components: only promote after at least three stable cross-domain uses.

## Business Classification

| Source page | Domain | Recipe decision | Notes |
|---|---|---|---|
| `src/pages/institution-management/InstitutionList.tsx` | 查询列表 | `list-query-standard` | Standard filters, table, pagination, add/edit/view actions. |
| `src/pages/institution-management/InstitutionEdit.tsx` | 表单管理 | `form-three-mode`, basic | Single-stage form with uploads and area selector. Detail uses readonly form. |
| `src/pages/exam-management/exam/ExamList.tsx` | 查询列表 | `list-query-standard` plus action overrides | Includes development-center-only actions and ticket generation. |
| `src/pages/exam-management/exam/ExamEdit.tsx` | 表单管理 | `form-three-mode`, basic | Small single-stage exam form. |
| `src/pages/exam-management/exam/StudentExamList.tsx` | 查询列表 | `list-query-standard` | Read-oriented list. |
| `src/pages/exam-management/exam/ExamReviewList.tsx` | 查询列表 | `list-query-standard` plus action overrides | Import, export, delete, count data, add/edit/view. |
| `src/pages/exam-management/exam/ExamReviewEdit.tsx` | 表单管理 | `form-three-mode`, basic | Remote student and exam options; score fields. |
| `src/pages/exam-management/exam/ExamResultList.tsx` | 查询列表 | `business override` shell with standard list substructure | Tabs and role-gated score mutation actions make the page non-standard at shell level. |
| `src/pages/exam-management/exam/ExamResultEdit.tsx` | 表单管理 | `form-three-mode`, basic | Score/status edit; readonly detail stays on form route. |
| `src/pages/exam-management/classroom/ClassroomList.tsx` | 查询列表 | `list-query-standard` plus import override | Import room data and normal CRUD actions. |
| `src/pages/exam-management/classroom/ClassroomEdit.tsx` | 表单管理 | `form-three-mode`, basic | Base selector and area selector. |
| `src/pages/exam-management/exam/arrangement/ExamArrangement.tsx` | 业务工作台 | `business override` | Static tree, rule modal, student adjustment modal, arrangement confirmation, exports. |
| `src/pages/exam-management/exam/arrangement/components/StudentAdjustModal.tsx` | 弹窗列表 | `modal-list-standard` where possible | Modal list with insert action. |
| `src/pages/exam-management/exam/arrangement/components/ArrangementRuleModal.tsx` | 高级表单 | `business override`, advanced | Dynamic periods, rooms, strategy regions. |
| `src/pages/paper-management/PaperList.tsx` | 查询列表 | `list-query-standard` plus modal/action overrides | Upload modal, audit modal, standards modal, role-specific actions. |
| `src/pages/paper-management/components/PaperUploadModal.tsx` | 弹窗表单 | basic modal form override | Upload + student selector + role-specific endpoint. |
| `src/pages/paper-management/components/AuditModal.tsx` | 弹窗表单 | basic modal form override | Audit status + reason. |

## Page Module Split

| Module | Migration rule |
|---|---|
| 筛选区 | Standard list pages use `TemplateListFilterForm` fields first: `input`, `select`, `date`, `date-range`. Remote search uses `selectProps.showSearch/filterOption/onSearch` or `RemoteSearchSelect` only when real remote lookup is needed. |
| 内容区 | Lists use `TemplateListContent` and `useStandardPagination`; forms use `BasicCrudFormRecipe`; workbench pages keep custom layout but reuse state and action helpers where possible. |
| 反馈区 | Every async page must show `loading / empty / error / partial` where applicable. Forms must show invalid params, detail load failure, submit failure, and readonly submit blocking. |
| 权限区 | Route permissions use `PermissionKey`; role and button-level visibility is preserved as domain action permissions, not hardcoded directly in render blocks. |

## Form Type Decision

- Basic forms: institution, exam, exam review, exam result, classroom, paper upload, and audit. They are single-stage, mostly under 12 primary inputs per section, and do not depend on previous-step outputs.
- Step forms: none in the first migration slice. No old page naturally has a 2-5 step linear workflow that benefits from `StepFormRecipe`.
- Advanced or business override forms: arrangement rule configuration. It has dynamic period rows, room selectors, and strategy region rules, so it matches advanced/business override criteria.
- Detail display: readonly form reuse is the default for institution, exam, exam review, exam result, and classroom. No standalone detail page should be created in the first pass.

## Context & Research

### Relevant Template Patterns

- `src/routes/routes.config.ts`: route-driven menu contract with permission keys.
- `src/infrastructure/auth/permissions.ts`: central `PermissionKey` and role mapping.
- `src/infrastructure/http/api-client.ts`: normalized error handling and env-driven API base.
- `src/shared/layout/app-shell.tsx`: shell, menu, theme, user controls, and dev visibility.
- `src/shared/template-kit/recipes/standard-list-page-recipe.tsx`: standard list shell.
- `src/shared/template-kit/recipes/basic-crud-form-recipe.tsx`: add/modify/readonly form shell.
- `src/shared/template-kit/recipes/modal-list-page-recipe.tsx`: modal list shell.
- `src/shared/template-kit/list/use-template-list-controller.ts`: latest-request list lifecycle.
- `src/shared/template-kit/form/use-template-form-controller.ts`: form detail/load/save lifecycle.
- `src/shared/components/list-row-actions.tsx`: row actions, dangerous confirmations, custom render support.
- `src/shared/components/remote-search-select.tsx`: remote searchable selector.
- `src/shared/components/query-state-block.tsx`: status feedback.
- `src/shared/components/form-page-header.tsx`: secondary page title and back action.

### Relevant Source Patterns

- `src/hooks/useAjax.ts`: API envelope, token/year headers, login expiration handling, request formatting.
- `src/router/routes.tsx`: `/xxz` path prefix and old-system links.
- `src/router/router.tsx`: old page route map and menu titles.
- `src/scripts/enum.ts`: role and business enums.
- `src/scripts/utils.ts`: path generation, pagination transform, upload/download helpers, null formatting, area helpers.
- `src/components/common/AuthWrapper.tsx`: role-gated rendering.
- `src/components/layout/HeaderLayout.tsx`: year selector, dashboard links, manual links, old user controls.
- `src/pages/exam-management/exam/arrangement/*`: business override arrangement workflow.

### Institutional Learnings

- No `docs/solutions/` directory exists in the template repo. The applicable institutional guidance is in `docs/ai/*`, especially the legacy migration workflow and list/form migration rules.

### External References

- None. Local template and source project patterns are sufficient for this migration plan.

## Key Technical Decisions

| Decision | Rationale |
|---|---|
| Start from the template repo, not the old repo | The template already has the desired route contract, permission shape, theme, recipes, and tests. Copying old `src` would keep the legacy special cases as the architecture. |
| Add a development-center API adapter before pages | Old `useAjax` behavior is cross-cutting. Centralizing `code/msg`, token/year headers, blob downloads, and login expiration prevents page-level drift. |
| Treat old role ids as domain roles, then map them to `PermissionKey` | The target needs route-level permissions and old role semantics. Mapping gives both without mixing role checks into every component. |
| Write `docs/api/api.md` before page migration | The template rule says API contracts are authoritative there, and the current file is empty. Migrating pages without this would repeat old-source inference. |
| Use business override for arrangement and tabbed score result shell | These workflows have state and layout beyond first-phase recipes. Forcing them into standard recipes would create broad escape hatches. |
| Keep single-domain modal components page-local | Paper audit/upload modals are paper-domain behavior, so they should live under `src/pages/paper-management/components/` until another domain proves reuse. |
| Keep old page text unless there is an explicit reason | Migration rules require text parity. User-facing copy should not reveal backend implementation details or be invented during migration. |
| Add dependencies lazily | Old dependencies include editor, PDF, video, Excel, compressor, and legacy drag/drop. Only page-required dependencies should enter `package.json`. |

## Migration Workflow Compliance Gates

Every migrated page must pass these gates before implementation is considered complete:

| Gate | Required output | Blocks implementation? |
|---|---|---|
| Source audit | Old route, target route, menu entry, page title, fixed copy, API list, permission/action matrix, filters, columns, form fields, default values, hidden fields, and complex local state. | Yes |
| API contract freeze | Endpoint, method, payload source, full-object vs patch semantics, null/undefined mapping, response shape, success decision, error code handling, and retry behavior. | Yes |
| Unusual logic register | Every strange-looking old branch is classified as preserve, adapter, override, defer-with-owner, or remove-with-confirmation. | Yes |
| Recipe fit decision | Page is marked `list-query-standard`, `form-three-mode`, `modal-list-standard`, `step-form-standard`, or `business override`, with reason. | Yes |
| Old-vs-new account comparison | At least one write-enabled role and one restricted/base role are compared against old behavior. | Yes |
| Completion checks | Typecheck, relevant unit/component tests, browser/manual complex interaction check, route-prefix check, permission check, and API payload check. | Yes |

## Unusual Legacy Logic Register

The old project contains logic that may look abnormal in a clean template but is business-significant until proven otherwise. During migration, each item must be explicitly preserved or documented with a product/backend owner-approved change.

| Legacy behavior | Default migration stance | Why it must not be ignored |
|---|---|---|
| `code === 0` success, `code === 1` login expiration, other codes use `msg` | Preserve in API adapter | Changing this breaks global success/error/login semantics. |
| `token` and optional `year` request headers | Preserve in API/download/upload helpers | Year changes query scope and token controls session continuity. |
| `/tcm/management/xxz` and old Vue outbound links | Preserve until deployment owner confirms replacement | Removing them can strand users in old-menu flows. |
| Numeric role ids and role-specific UI | Preserve through permission/action matrix | Role behavior is domain-specific and not equivalent to template `admin/editor/viewer`. |
| Center-only score import/template/edit controls | Preserve as action permission branches | Existing source plan already shows this is intentional business access control. |
| Full-object vs patch writes for status, audit, delete, arrange, insert | Freeze per action before coding | Simplifying payloads can silently drop fields or fail backend validation. |
| Upload/import/template/download endpoints | Preserve endpoint, headers, accepted file types, and success messages | File flows often have backend-specific contracts not captured by generic upload UI. |
| `resetAll` beyond form fields | Preserve for trees, tabs, pagination, modal state, upload state, and search cache | Partial reset is a known migration failure pattern. |
| Arrangement rule dynamic periods/rooms/regions | Preserve as business override | This is a workflow state machine, not a standard CRUD form. |
| Paper expert and base-role branches | Preserve as paper-domain action rules | Treating them as generic roles can expose or hide audit/upload actions incorrectly. |

## Open Questions

### Resolved During Planning

- Should the target be created from the current starter template or from old source? Use the starter template as the base.
- Are old special cases important? Yes. They should be preserved as explicit business contracts or `business override`, not normalized away.
- Is the old project structurally similar enough to migrate without external research? Yes. Both are React + TypeScript + Rsbuild + Ant Design 6, and the decisive constraints are local.

### Deferred to Implementation

- Exact git initialization and remote setup for `development-center-admin-new`: decide when creating the repo.
- Whether production base path remains `/tcm/management/xxz` or changes: preserve old behavior until deployment owner confirms otherwise.
- Exact backend API docs source: `docs/api/api.md` must be filled from old source and backend confirmation during implementation.
- Which old heavy dependencies are still needed after page-level migration: decide per page instead of bulk installing.
- Whether empty operation columns should be removed for read-only roles: decide during visual QA after preserving action visibility semantics.
- Whether any unusual legacy behavior is intentionally obsolete: default to preserve unless a product/backend owner confirms removal.

## Output Structure

```text
development-center-admin-new/
  docs/
    ai/
    api/api.md
    migration/development-center-page-matrix.md
  src/
    infrastructure/
      auth/
      http/
    routes/
    shared/
      components/
      constants/
      hooks/
      template-kit/
      types/
      utils/
    pages/
      auth/
      institution-management/
      exam-management/
      paper-management/
    test/
  e2e/
```

## High-Level Technical Design

> This illustrates the intended approach and is directional guidance for review, not implementation specification. The implementing agent should treat it as context, not code to reproduce.

```mermaid
flowchart TB
  Template["Starter template"]
  Scaffold["development-center-admin-new scaffold"]
  Api["API adapter + docs/api contracts"]
  Auth["role/permission/session compatibility"]
  Shell["route/menu/header shell"]
  Shared["bounded shared migration components"]
  StandardPages["standard list/basic form pages"]
  OverridePages["business override pages"]
  QA["old-vs-new verification matrix"]

  Template --> Scaffold
  Scaffold --> Api
  Scaffold --> Auth
  Api --> Shell
  Auth --> Shell
  Shell --> Shared
  Shared --> StandardPages
  Shared --> OverridePages
  StandardPages --> QA
  OverridePages --> QA
```

## Context Management Strategy

This migration must run in small slices. No implementation pass should load or migrate the whole old project at once.

### Slice Order

| Slice | Scope | Why this boundary keeps context small |
|---|---|---|
| S0. Scaffold and baseline | Target repo creation, package/env metadata, template sanity check | No old page context needed. |
| S1. Contracts | API adapter, session, role mapping, storage constants, route base path | Uses old infrastructure files only, not page implementations. |
| S2. Shell | route config, menu adapter, header extras, permission matrix | Uses old router/layout/header files only. |
| S3. Low-risk CRUD | institution and classroom list/form pages | Exercises list/form recipes and upload/area fields with limited domain scope. |
| S4. Exam standard pages | exam list/form, student exam list, exam review list/form, exam result form | Migrates the largest standard domain after recipe patterns are proven. |
| S5. Exam overrides | exam result tab list, arrangement workbench, arrangement modals | Isolated because these pages carry the highest state and action-contract risk. |
| S6. Paper domain | paper list, upload modal, audit modal, standards modal | Isolated because role rules and modal workflows are paper-specific. |
| S7. Final QA | old-vs-new matrix, unusual logic register, E2E smoke, docs cleanup | Uses completed artifacts rather than reloading all source files. |

### Per-Slice Context Budget

Each slice should create a migration packet before coding:

- source files in scope
- target files in scope
- relevant `docs/api/api.md` entries
- route and permission entries touched
- unusual legacy logic entries touched
- tests/checks required for completion

Do not read unrelated old pages "for reference" during a slice. Use `rg` to find facts, then open only the files listed in that slice packet.

### Page Packet Template

Each page packet in `docs/migration/development-center-page-matrix.md` should contain:

- source page path and target page path
- recipe classification and reason
- old route and target route
- old fixed copy and target copy decision
- API contracts used
- role/action visibility matrix
- unusual logic register links
- default value contract: UI value, form/component value, request payload value
- resetAll scope
- completion checks and result

### Handoff Rule

After each slice, update `docs/migration/migration-slice-log.md` with completed files, unresolved decisions, test results, and next-slice entry points. The next implementation pass should start from that log plus the relevant packet, not from a fresh full-project scan.

## Implementation Units

- [ ] **Unit 1: Scaffold target project from starter**

**Goal:** Create the target repo from the template and remove template identity while keeping starter architecture.

**Requirements:** R1, R10

**Dependencies:** None

**Files:**
- Modify: `package.json`
- Modify: `README.md`
- Modify: `.env.development`
- Modify: `.env.test`
- Modify: `.env.production`
- Modify: `AGENTS.md`
- Create: `docs/migration/development-center-page-matrix.md`
- Create: `docs/migration/migration-slice-log.md`

**Approach:**
- Copy the starter repo into the target location and rename package/project metadata to `development-center-admin-new`.
- Keep `docs/ai/*`, `src/shared/template-kit/*`, `src/infrastructure/*`, `src/test/templates/*`, and `e2e/templates/*`.
- Keep template demo routes dev-only until production menu is fully migrated, then decide whether to remove or hide them.
- Document source-to-target page mapping in `docs/migration/development-center-page-matrix.md` before page implementation.
- Add columns for source audit status, API contract status, unusual logic status, old-vs-new comparison status, and completion check status.
- Initialize `docs/migration/migration-slice-log.md` so each future context window has a compact handoff point.

**Patterns to follow:**
- `docs/ai/legacy-page-migration-workflow.md`
- `docs/ai/legacy-page-migration-checklist.md`

**Test scenarios:**
- Happy path: target project installs and starts with starter shell and hidden/dev template routes intact.
- Edge case: production env does not expose dev-only template routes.

**Verification:**
- Typecheck/build baseline passes before any old page is migrated.
- `docs/migration/development-center-page-matrix.md` lists every old page and its target recipe decision.

- [ ] **Unit 2: Freeze API, session, role, and storage contracts**

**Goal:** Centralize old project API envelope, headers, login expiration, downloads, storage keys, role ids, and permission mapping.

**Requirements:** R2, R7, R9

**Dependencies:** Unit 1

**Files:**
- Modify: `docs/api/api.md`
- Modify: `src/infrastructure/http/api-client.ts`
- Create: `src/infrastructure/http/development-center-client.ts`
- Create: `src/infrastructure/http/development-center-client.test.ts`
- Modify: `src/infrastructure/auth/permissions.ts`
- Create: `src/infrastructure/auth/development-center-session.ts`
- Create: `src/infrastructure/auth/development-center-session.test.ts`
- Create: `src/shared/constants/development-center.ts`
- Create: `src/shared/types/development-center.ts`
- Create: `src/shared/utils/file-download.ts`
- Create: `src/shared/utils/file-download.test.ts`

**Approach:**
- Define the old envelope shape `{ code, data, msg }` and normalize `code === 0`, `code === 1`, and business error codes in one adapter.
- Preserve token and year header behavior from old `useAjax`.
- Add blob download/upload helper contracts for import/export/template/ticket flows.
- Map numeric old roles to target `PermissionKey` and action permissions.
- Record every endpoint used by the old pages in `docs/api/api.md` before pages consume it.
- Redact sensitive fields such as身份证号、手机号、token, and uploaded file URLs from logs, test fixtures, and error telemetry.

**Execution note:** Add characterization tests for the adapter before migrating pages, because many page behaviors depend on this contract.

**Patterns to follow:**
- Template: `src/infrastructure/http/api-client.ts`
- Source: `src/hooks/useAjax.ts`
- Source: `src/scripts/const.ts`
- Source: `src/scripts/enum.ts`

**Test scenarios:**
- Happy path: `code === 0` unwraps `data` and returns typed data.
- Error path: `code === 1` maps to login expiration and clears/redirects through the session path.
- Error path: non-zero non-one code maps `msg` to a visible API error.
- Edge case: year is absent, so the request omits the `year` header.
- Edge case: blob download keeps file name/type and sends token header.

**Verification:**
- API adapter tests pass.
- `docs/api/api.md` contains endpoint, method, request payload source, response shape, and success decision for every migrated page.

- [ ] **Unit 3: Build route, menu, header, and permission compatibility**

**Goal:** Preserve old navigation semantics inside the target route-driven shell.

**Requirements:** R2, R3, R8, R9, R10

**Dependencies:** Unit 2

**Files:**
- Modify: `src/routes/routes.config.ts`
- Modify: `src/routes/form-route-contract.ts`
- Modify: `src/shared/layout/app-shell.tsx`
- Create: `src/shared/layout/development-center-header-extra.tsx`
- Create: `src/shared/layout/development-center-menu-adapter.ts`
- Create: `src/shared/layout/development-center-menu-adapter.test.ts`
- Modify: `src/infrastructure/auth/auth-context.tsx`
- Create: `src/infrastructure/auth/permission-matrix.test.ts`

**Approach:**
- Register target routes with old page titles and route-prefix form paths.
- Preserve `/xxz` path semantics unless deployment confirms a different base path.
- Add a compatibility adapter for old menu storage and old-system external links without replacing route-driven menu.
- Add header extras for year selector, dashboard links, manual links, student registration link, and list auto-refresh preference where applicable.
- Keep page-level permission and button/action permission separate.

**Patterns to follow:**
- Template: `src/routes/routes.config.ts`
- Template: `src/shared/layout/app-shell.tsx`
- Source: `src/router/routes.tsx`
- Source: `src/components/layout/AdminLayout.tsx`
- Source: `src/components/layout/HeaderLayout.tsx`

**Test scenarios:**
- Happy path: a development-center role sees development-center menu entries and center-only header links.
- Permission path: base roles do not see development-center-only actions but can still access allowed pages.
- Edge case: old menu item without `/xxz` opens old Vue path instead of trying to navigate within React Router.
- Edge case: form routes stay under their list prefix, preserving menu highlight.

**Verification:**
- Route config contains every old route title.
- Permission matrix tests cover center, base admin, base teacher, base student, and paper expert.

- [ ] **Unit 4: Add bounded shared migration components**

**Goal:** Provide only the shared components needed by multiple migrated pages, without importing old layout architecture.

**Requirements:** R2, R4, R5, R10

**Dependencies:** Unit 2

**Files:**
- Create: `src/shared/components/development-center/area-selector.tsx`
- Create: `src/shared/components/development-center/upload-form-item.tsx`
- Create: `src/shared/components/development-center/import-upload-button.tsx`
- Create: `src/shared/components/development-center/area-selector.test.tsx`
- Create: `src/shared/components/development-center/upload-form-item.test.tsx`

**Approach:**
- Port area selection, upload form item, import upload button, and reusable audit/upload modal behavior only when used by multiple pages.
- Keep paper audit/upload modals out of `src/shared` in the first pass because they are single-domain business components.
- Use Ant Design 6 APIs and theme tokens/Tailwind classes rather than old Sass class names.
- Reuse `ListRowActions.render` for custom row actions such as upload triggers, audit buttons, or non-text actions.
- Do not port old PDF/video/rich text/editor components unless a migrated page requires them.

**Patterns to follow:**
- Template: `src/shared/components/remote-search-select.tsx`
- Template: `src/shared/components/list-row-actions.tsx`
- Source: `src/components/common/AreaSelector.tsx`
- Source: `src/components/common/UploadFormItem.tsx`

**Test scenarios:**
- Happy path: upload component displays existing URL values and returns the old submit payload shape.
- Error path: upload failure shows a recoverable message and does not mutate form state as successful.
- Edge case: area selector round-trips province/city/district codes without losing district.
- Theme path: components render without hardcoded light-only backgrounds.

**Verification:**
- Shared components have focused tests before being used by pages.
- No old layout component is copied into `src/shared`.

- [ ] **Unit 5: Migrate standard list pages and action contracts**

**Goal:** Migrate old list pages that fit the standard list recipe while preserving old filters, columns, action visibility, request payloads, and operation widths.

**Requirements:** R2, R3, R4, R7, R8, R9, R10

**Dependencies:** Units 2, 3, 4

**Files:**
- Create: `src/pages/institution-management/api.ts`
- Create: `src/pages/institution-management/institution-list-page.tsx`
- Create: `src/pages/institution-management/institution-list-page.test.tsx`
- Create: `src/pages/exam-management/api.ts`
- Create: `src/pages/exam-management/exam-list-page.tsx`
- Create: `src/pages/exam-management/student-exam-list-page.tsx`
- Create: `src/pages/exam-management/exam-review-list-page.tsx`
- Create: `src/pages/exam-management/classroom-list-page.tsx`
- Create: `src/pages/exam-management/exam-list-page.test.tsx`
- Create: `src/pages/exam-management/exam-review-list-page.test.tsx`
- Create: `src/pages/exam-management/student-exam-list-page.test.tsx`
- Create: `src/pages/exam-management/classroom-list-page.test.tsx`
- Create: `src/pages/paper-management/api.ts`
- Create: `src/pages/paper-management/paper-list-page.tsx`
- Create: `src/pages/paper-management/components/audit-modal.tsx`
- Create: `src/pages/paper-management/components/audit-modal.test.tsx`
- Create: `src/pages/paper-management/components/paper-upload-modal.tsx`
- Create: `src/pages/paper-management/components/paper-upload-modal.test.tsx`
- Create: `src/pages/paper-management/paper-list-page.test.tsx`
- Modify: `src/routes/routes.config.ts`
- Modify: `src/infrastructure/msw/handlers/template-handlers.ts`

**Approach:**
- For each list, first write the old-new comparison into `docs/migration/development-center-page-matrix.md`.
- Implement `StandardListPageSpec` with typed filters, request builder, response selector, `isPartial`, semantic state copy, and fixed action column width.
- Preserve old query behavior: filter changes do not request, submit requests, reset resets full list state.
- Freeze every write action contract separately: endpoint, method, payload source, full-object versus patch, state mapping, null/undefined behavior, and success decision.
- Use `ListRowActions` with visible action sets and fixed width comments.

**Patterns to follow:**
- Template: `src/pages/templates/list/table-query-page.tsx`
- Template: `src/shared/template-kit/recipes/standard-list-page-recipe.tsx`
- Source: `src/pages/institution-management/InstitutionList.tsx`
- Source: `src/pages/exam-management/exam/ExamList.tsx`
- Source: `src/pages/exam-management/exam/ExamReviewList.tsx`
- Source: `src/pages/exam-management/classroom/ClassroomList.tsx`
- Source: `src/pages/paper-management/PaperList.tsx`

**Test scenarios:**
- Happy path: each list loads records and renders old key columns.
- Query path: changing a filter does not call the request; clicking `查询` calls once with transformed payload.
- Reset path: reset clears filter, pagination, selected rows, and page-local temporary state.
- Permission path: center-only actions are visible for role 1 and hidden for base roles.
- Error path: API failure shows semantic error title/description and retry.
- Edge path: unknown enum values render fallback text instead of blank cells.
- Integration path: add/edit/view navigation stays under list path prefix.

**Verification:**
- Each migrated list has at least a happy path and one failure/edge test; representative high-risk lists additionally cover query, reset, permission, and failure.
- Manual comparison uses one write-enabled account and one restricted account for each migrated page group.

- [ ] **Unit 6: Migrate basic forms and readonly detail routes**

**Goal:** Migrate single-stage edit/detail pages into `BasicCrudFormRecipe` with old payload, validation, default, reset, and readonly semantics.

**Requirements:** R2, R3, R4, R6, R7, R8, R9, R10

**Dependencies:** Units 2, 3, 4

**Files:**
- Create: `src/pages/institution-management/institution-form-page.tsx`
- Create: `src/pages/institution-management/institution-form-page.test.tsx`
- Create: `src/pages/exam-management/exam-form-page.tsx`
- Create: `src/pages/exam-management/exam-review-form-page.tsx`
- Create: `src/pages/exam-management/exam-result-form-page.tsx`
- Create: `src/pages/exam-management/classroom-form-page.tsx`
- Create: `src/pages/exam-management/exam-form-page.test.tsx`
- Create: `src/pages/exam-management/exam-review-form-page.test.tsx`
- Create: `src/pages/exam-management/exam-result-form-page.test.tsx`
- Create: `src/pages/exam-management/classroom-form-page.test.tsx`
- Modify: `src/routes/routes.config.ts`
- Modify: `src/infrastructure/msw/handlers/template-handlers.ts`

**Approach:**
- Use `parseFormModeParams`, `useFormModeAccess`, `useTemplateFormController`, and `BasicCrudFormRecipe`.
- Build explicit `toValues` and `toPayload` mappers for every form.
- Preserve old hidden fields such as ids and parent/resource keys.
- Preserve old default semantics by documenting UI value, form value, and request payload value when they differ.
- For readonly mode, show readonly notice, disable fields, hide submit toolbar, and hard-block submit behavior.

**Patterns to follow:**
- Template: `src/pages/templates/form/basic-form-page.tsx`
- Source: `src/pages/institution-management/InstitutionEdit.tsx`
- Source: `src/pages/exam-management/exam/ExamEdit.tsx`
- Source: `src/pages/exam-management/exam/ExamReviewEdit.tsx`
- Source: `src/pages/exam-management/exam/ExamResultEdit.tsx`
- Source: `src/pages/exam-management/classroom/ClassroomEdit.tsx`

**Test scenarios:**
- Happy path: add mode submits expected payload and shows success feedback.
- Happy path: modify mode fetches detail, maps response into form values, and submits update payload.
- Readonly path: readonly mode fetches detail, disables fields, hides save/reset, and blocks submit.
- Parameter path: invalid `mode` or missing `id` shows first-level visible error and back action.
- Error path: detail fetch failure shows retry; submit failure shows semantic error.
- Edge path: null response values map to safe form values without uncontrolled input warnings.

**Verification:**
- Every migrated form has at least happy path and one failure/edge test.
- Manual comparison confirms add/modify/readonly behavior against old project.

- [ ] **Unit 7: Migrate exam result tab page and exam arrangement workbench as overrides**

**Goal:** Preserve the special score result tabs and arrangement workflow without weakening the template architecture.

**Requirements:** R2, R3, R5, R7, R8, R9, R10

**Dependencies:** Units 2, 3, 4, 5, 6

**Files:**
- Create: `src/pages/exam-management/exam-result-list-page.tsx`
- Create: `src/pages/exam-management/exam-result-list-page.test.tsx`
- Create: `src/pages/exam-management/arrangement/exam-arrangement-page.tsx`
- Create: `src/pages/exam-management/arrangement/exam-arrangement-page.test.tsx`
- Create: `src/pages/exam-management/arrangement/arrangement-rule-modal.tsx`
- Create: `src/pages/exam-management/arrangement/student-adjust-modal.tsx`
- Create: `src/pages/exam-management/arrangement/student-adjust-modal.test.tsx`
- Create: `src/pages/exam-management/arrangement/classroom-selector.tsx`
- Modify: `src/routes/routes.config.ts`
- Modify: `src/infrastructure/msw/handlers/template-handlers.ts`

**Approach:**
- Keep `ExamResultList` as a business override shell because it uses lazy-rendered tabs and candidate-type-specific flows. Reuse standard list primitives inside each tab where practical.
- Gate `导入成绩`, `下载导入模版`, and score edit action by development-center role, preserving the old plan already recorded in the source repo.
- Keep `ExamArrangement` as business override because it combines overview tree, list, rule modal, confirm arrangement, delete rank, export arrangement, and ticket generation.
- Use `ModalListPageRecipe` for `StudentAdjustModal` if the modal list fits without broad escape slots.
- Treat `ArrangementRuleModal` as advanced/business override with explicit `resetAll`.

**Execution note:** Add characterization tests before refactoring arrangement state, because this page has the highest state and action-contract risk.

**Patterns to follow:**
- Template: `src/shared/template-kit/recipes/modal-list-page-recipe.tsx`
- Template: `src/shared/template-kit/hooks/use-latest-request.ts`
- Source: `src/pages/exam-management/exam/ExamResultList.tsx`
- Source: `src/pages/exam-management/exam/arrangement/ExamArrangement.tsx`
- Source: `src/pages/exam-management/exam/arrangement/components/ArrangementRuleModal.tsx`
- Source: `src/pages/exam-management/exam/arrangement/components/StudentAdjustModal.tsx`

**Test scenarios:**
- Happy path: result tab switch loads the correct candidate type without losing previous tab state.
- Permission path: role 1 sees score import/template/edit; roles 2/3/4 do not.
- Error path: result list failure is scoped to the active tab and retry works.
- Happy path: arrangement overview loads statistic tree and list.
- Integration path: confirm arrangement calls the frozen endpoint and refreshes overview/list.
- Edge path: deleting a ranked candidate or inserting a student handles stale list state without old request overwriting new data.
- Edge path: arrangement rule modal reset clears periods, rooms, strategy regions, temporary search text, and validation summary.

**Verification:**
- Browser-mode or manual QA covers tab switching, arrangement modal open/save/reset, and student insert interaction.
- Old-vs-new matrix marks these pages as override and explains why.

- [ ] **Unit 8: Complete migration QA, docs, and production readiness**

**Goal:** Verify behavior parity and clean up migration-specific risk before the target is used as the refactor base.

**Requirements:** R2, R7, R9, R10

**Dependencies:** Units 1-7

**Files:**
- Modify: `docs/migration/development-center-page-matrix.md`
- Modify: `docs/migration/migration-slice-log.md`
- Modify: `docs/api/api.md`
- Create: `e2e/development-center-smoke.spec.ts`
- Create: `docs/migration/legacy-unusual-logic-register.md`
- Modify: `README.md`

**Approach:**
- Complete the old-new comparison checklist for every page.
- Complete `docs/migration/legacy-unusual-logic-register.md` and link each preserved/deferred/removed legacy branch to a page or API contract.
- Confirm `docs/migration/migration-slice-log.md` accurately summarizes every completed slice and can bootstrap future work without rereading the whole old project.
- Record API contract gaps or backend confirmations in `docs/api/api.md`.
- Add E2E smoke for login/session, route access, one representative list, one representative form, paper audit/upload, and exam arrangement.
- Verify keyboard flow and screen-reader-visible state text for tabs, modals, upload controls, and readonly forms.
- Run manual QA with at least development-center and restricted/base roles.
- Remove unused template routes only after migration QA confirms target route coverage.

**Patterns to follow:**
- `docs/testing-standards.md`
- `docs/ai/legacy-page-migration-pr-self-check.md`
- `docs/ai/legacy-page-migration-pr-self-check-lite.md`

**Test scenarios:**
- Happy path: login/session loads shell, menu, year selector, and first route.
- Happy path: a list query, form modify, and readonly view flow all work.
- Permission path: center-only actions are hidden for base roles and visible for center role.
- Failure path: API 500 and business error code show recoverable states.
- Edge path: unknown enum and null list records render safe fallback text.
- Integration path: import/upload/download flows attach token and use correct endpoint.

**Verification:**
- Unit/component tests pass.
- Browser-mode tests cover complex components.
- E2E smoke passes against the configured test environment or MSW-backed environment.
- Manual old-vs-new matrix is complete.
- No item remains unclassified in `docs/migration/legacy-unusual-logic-register.md`.

## Implementation Dependency Graph

```mermaid
flowchart TB
  U1["Unit 1: scaffold"]
  U2["Unit 2: API/session contracts"]
  U3["Unit 3: routes/menu/permissions"]
  U4["Unit 4: shared components"]
  U5["Unit 5: standard lists"]
  U6["Unit 6: basic forms"]
  U7["Unit 7: overrides"]
  U8["Unit 8: QA/docs"]

  U1 --> U2
  U1 --> U3
  U2 --> U4
  U2 --> U5
  U3 --> U5
  U4 --> U5
  U2 --> U6
  U3 --> U6
  U4 --> U6
  U5 --> U7
  U6 --> U7
  U7 --> U8
```

## System-Wide Impact

```mermaid
flowchart TB
  Storage["browser storage: token, role, menu, year"]
  Auth["auth context + permission matrix"]
  Client["development-center API client"]
  Routes["route config + form route contract"]
  Shell["AppShell + header extras"]
  Recipes["template-kit recipes"]
  Pages["migrated pages"]
  Backend["legacy backend endpoints"]

  Storage --> Auth
  Storage --> Client
  Auth --> Shell
  Auth --> Pages
  Client --> Pages
  Routes --> Shell
  Routes --> Pages
  Recipes --> Pages
  Pages --> Backend
```

- **Interaction graph:** storage/session feeds permission and API headers; routes feed shell/menu and page navigation; recipes feed page lifecycle; pages call legacy backend contracts.
- **Error propagation:** API adapter converts old business errors and HTTP errors into target `ApiError` shape. Pages render through `QueryStateBlock` or form state gate.
- **State lifecycle risks:** tab pages, arrangement modal state, upload state, local search values, pagination, and list auto-refresh require explicit `resetAll`.
- **API surface parity:** every legacy endpoint must be listed in `docs/api/api.md`; non-form writes need frozen contract records.
- **Integration coverage:** import/export/upload/download, role-gated actions, route-prefix navigation, and arrangement state changes need cross-layer tests or manual QA.
- **Unchanged invariants:** old business endpoints, role meanings, candidate/exam/paper enum values, and visible action semantics should remain stable unless product explicitly changes them.

## Risk Analysis & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Permissions drift because old role ids are mixed with new `PermissionKey` | High | High | Add role-to-permission matrix and action-level permission tests before pages. |
| API contracts are inferred incorrectly from old page code | High | High | Fill `docs/api/api.md` first and freeze method/payload/success contract per endpoint. |
| Strange but intentional old logic is dropped during cleanup | High | High | Maintain an unusual logic register and require preserve/adapter/override/defer/remove classification. |
| Business override pages become unbounded custom architecture | Medium | High | Keep overrides page-local and reuse shared hooks/components only where they already fit. |
| Query behavior changes from submit-only to auto-query | Medium | Medium | Use `StandardListPageRecipe` and test no request on filter change. |
| Form readonly mode accidentally allows submit | Medium | High | Use `BasicCrudFormRecipe` and add readonly hard-block tests. |
| Route-prefix navigation breaks menu highlight | Medium | Medium | Keep form paths under list prefixes and test list -> form navigation. |
| Upload/download headers diverge from old project | Medium | High | Centralize file helper and test token/year behavior. |
| PII leaks into logs, fixtures, or screenshots | Medium | High | Redact身份证号、手机号、token, and file URLs in adapter logs, tests, and QA artifacts. |
| Theme breaks due to old hardcoded styles | Medium | Medium | Prefer Tailwind and Ant Design tokens; log unavoidable hardcoded styles. |
| Heavy dependencies inflate bundle or conflict with React 19 | Medium | Medium | Add dependencies lazily and validate per page. |
| Arrangement state has hidden edge cases | High | High | Characterize old behavior first and mark as business override. |

## Test Plan

- API adapter: `development-center-client.test.ts` covers success, business error, login expiration, headers, and blob download.
- Permission matrix: tests cover roles 1, 2, 3, 4, and 11 at route and action level.
- List pages: at least one happy path and one failure/edge path per domain, plus query-submit behavior and reset behavior.
- Form pages: add/modify/readonly, invalid `mode`, missing id, submit success/failure, and field boundary.
- Business overrides: result tabs, arrangement rule modal reset, student adjust modal, confirm arrangement, ticket generation, and stale request handling.
- Browser mode: upload, remote select, area/cascader, modal list, dynamic rule form.
- E2E smoke: login/session, menu route, representative list, representative form, paper audit/upload, exam arrangement.
- Completion checklist: each page records typecheck result, unit/component result, browser/manual complex interaction result, route-prefix result, permission result, API payload result, and old-vs-new comparison result.

## Documentation / Operational Notes

- `docs/api/api.md` must be treated as a migration blocker, not optional documentation.
- `docs/migration/development-center-page-matrix.md` should be updated page by page and used as the manual QA checklist.
- Keep old page text unless a business owner explicitly confirms a wording change.
- Keep production old-system outbound links until a deployment owner confirms replacement routes.
- Do not remove old project behavior simply because it is special. Classify it first, then migrate, override, or explicitly defer.

## Sources & References

- Template rules: `docs/ai/ai-rules.md`
- Template recipes: `docs/ai/page-recipes.yaml`
- Template components: `docs/ai/component-catalog.yaml`
- Template testing: `docs/testing-standards.md`
- Migration workflow: `docs/ai/legacy-page-migration-workflow.md`
- List migration rules: `docs/ai/list-migration-rules.md`
- Form migration rules: `docs/ai/form-migration-rules.md`
- Source route map: `src/router/routes.tsx`
- Source router: `src/router/router.tsx`
- Source API hook: `src/hooks/useAjax.ts`
- Source roles/enums: `src/scripts/enum.ts`
- Source utilities: `src/scripts/utils.ts`
- Source shell: `src/components/layout/AdminLayout.tsx`
- Source header: `src/components/layout/HeaderLayout.tsx`
- Source page types: `src/types/.fetch.ts`
