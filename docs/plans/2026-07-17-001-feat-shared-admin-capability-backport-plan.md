---
title: Shared Admin Capability Backport - Plan
type: feat
date: 2026-07-17
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
deepened: 2026-07-17
---

# Shared Admin Capability Backport - Plan

## Goal Capsule

- **Objective:** 将 `gmxgy-admin-new` 与 `fzzx-admin` 已验证的通用后台能力回流到当前脚手架，同时保持当前项目的路由、权限、接口与主题合同不变。
- **Authority:** 用户已确认按既有审计建议制定计划并执行；`AGENTS.md`、`docs/ai/ai-rules.md`、项目现有测试与源码优先于来源项目实现。
- **Execution profile:** 在当前 `codex/` 功能分支增量实施；保留工作区既有未提交改动，不覆盖登录、路由壳与迁移规范的现有变更。
- **Stop conditions:** 若回流要求复制业务 endpoint、权限键、菜单、品牌或状态机，停止该能力；若来源实现与当前项目 `antd@6`、主题或 route contract 冲突，以当前项目为准适配。
- **Tail ownership:** 完成代码、测试、文档和本地验证；不提交、不推送、不创建 PR，除非用户另行要求。

---

## Product Contract

### Summary

本计划回流表单 recipe、标准筛选、异步字段、上传下载、子路径部署、E2E 与跨仓治理能力。
实现只扩展当前共享层，不新增业务页面，也不改变已有菜单、权限和 API 合同。

### Problem Frame

当前脚手架已经具备稳定的 recipe、组件目录和测试基线，但若干跨项目反复验证过的错误边界尚未回流：多 Card 基础表单仍需页面散装，分步表单覆盖用户对齐偏好，远程选择和并发上传存在竞态缺口，下载 fallback 区分不了传输失败与业务失败，应用也缺少统一的子路径部署合同和可运行 E2E 入口。

若继续由业务页逐个补丁，这些缺口会在后续迁移中重复出现并产生项目间漂移。本次工作把已经跨业务验证的能力收敛到当前共享层，并用本项目测试重新证明，而不是把来源项目的业务实现直接复制过来。

### Requirements

**表单与列表 recipe**

- R1. `BasicCrudFormRecipe` 支持多 Card 分区，外层 Card 全宽且每个 Card 独立应用内容宽度与对齐合同；单 Card 现有调用保持兼容。
- R2. `StepFormRecipe` 复用共享宽度与对齐工具，允许显式控制必填标识，并在提交中阻止重复主操作。
- R3. 提供保存成功弹窗配置工具，使右上角关闭只留在当前页，确认按钮才执行既有离页回调。
- R4. 表格宽度审计正确解析 `resolveActionColumnWidth` 的密度补偿与上限，避免把运行时有效宽度误判为基准宽度。
- R5. 标准筛选字段新增 `number` 与 `remote-select`，继续保持筛选变更不自动查询，并复用 `RemoteSearchSelect` 而非 `custom`。

**异步组件与文件动作**

- R6. `RemoteSearchSelect` 包含过期请求隔离、StrictMode 稳定加载、可辨识且可聚焦重试的错误态、分页耗尽、字符串/数字值和外部事件组合行为。
- R7. `UploadFormItem` 在并发上传、删除后迟到响应和父级 value 回写场景下保持文件列表与表单值一致，并继续强制由业务注入 `uploadFile` adapter。
- R8. 下载工具只对真实传输失败启用安全 fallback，对 HTTP、业务错误和 JSON 错误 Blob 原样失败；fallback 仅允许相对路径或无凭据的 HTTP(S) URL，文件名和 URL 参数解析容错。
- R9. `ListExcelActions` 统一导出和模板下载的内部 loading 与重复点击阻断；业务页面继续拥有成功/失败反馈，避免双重提示。

**运行与治理**

- R10. 可选 `PUBLIC_APP_BASE` 仅接受规范化站内路径，并同时驱动 router basename、静态资源前缀和应用内新窗口/链接导航；根路径行为不变。
- R11. Playwright E2E 可以加载环境模式、管理本地开发服务、排除模板 spec、保留失败产物，并至少运行一个无业务凭据的浏览器 smoke。
- R12. 通用能力有项目内合同，明确来源 revision、适配、排除、状态和验证证据，禁止跨仓运行时依赖。
- R13. 所有新增行为至少有一个 happy path 和一个 failure/edge path，且通过当前项目类型检查、单测、构建与表宽审计。

### Acceptance Examples

- AE1. 给基础三态表单配置两个 section 时，页面渲染两个全宽 Card；一个使用默认 `compact`，另一个可独立使用 `wide`，保存工具条仍只出现一次。
- AE2. 远程搜索先请求旧关键字、后请求新关键字且旧请求最后返回时，只展示新结果；加载失败显示可聚焦的重试操作，分页重试保持关键字和页码，空页后不继续请求。
- AE3. 两个文件并发上传时，先完成或后完成都不会覆盖另一文件；用户删除上传中的文件后，迟到成功响应不会把它重新写回表单。
- AE4. Blob 请求遇到网络断开时打开安全 fallback；服务端返回 500、业务错误或 JSON Blob 时不打开新窗口并向调用方抛错。
- AE5. `PUBLIC_APP_BASE=/admin` 构建时 router 和应用内路径使用 `/admin`，未配置时 `/login`、`/template` 等现有路径保持原样。
- AE6. `bun run test:e2e -- --list` 至少发现一个正式 smoke 且不发现模板；`bun run test:e2e` 能在无业务凭据时启动受管服务并访问登录入口。

### Success Criteria

- 现有业务 route、permission、API endpoint 和菜单条目零变更。
- 新增共享能力都有本项目测试证据，来源项目只作为设计参考。
- 根路径部署与既有页面调用保持向后兼容。
- 工作区既有未提交改动完整保留，最终 diff 无冲突标记和格式错误。

### Scope Boundaries

**Included**

- 基础/分步表单 recipe、保存结果弹窗、标准筛选字段、远程选择、上传并发、下载动作、app base、E2E 和治理文档。
- 对现有表宽审计脚本的正确性补丁。

**Deferred to Follow-Up Work**

- PDF 预览、富文本、视频上传、动态列表等重依赖或业务状态机能力。
- 真实后端业务旅程和受限角色 E2E；本次 smoke 只验证应用启动、公开登录入口和子路径访问。
- 迁移事实框架与具体旧系统页面条目；等首个真实迁移 slice 出现后再用实际证据设计，不提前维护空模板体系。

**Excluded**

- 来源项目的业务 AppShell、登录/会话、权限矩阵、菜单、API client、上传 endpoint 与品牌配置。
- 跨仓 import、软链接、npm 私包或运行时读取相邻仓库。
- 新独立详情页；详情仍默认复用基础表单 `readonly`。

---

## Planning Contract

### Business Classification and Page Module Split

- **Domain:** shared template infrastructure；关联 `list-query` 与 `form-management`，不是新业务域。
- **Recipes:** `form-three-mode`、`form-step-standard`、`list-query-standard`；`advanced-form` 继续作为 business override。
- **Filter:** 扩展标准字段 union 与渲染，`number` 使用 `InputNumber`，`remote-select` 复用共享远程组件。
- **Content:** 多 Card 基础表单、分步宽度对齐、导出/下载按钮和表宽审计。
- **Feedback:** 远程加载失败/重试、上传失败、下载/导出异步反馈、保存成功弹窗。
- **Permission:** 不新增 `PermissionKey`，不修改角色矩阵，不在共享按钮中推导业务按钮权限。

### Form Type Decision

- **Basic:** 多 Card、远程下拉、上传和普通字段分组仍使用 `BasicCrudFormRecipe`，符合 `formTemplateDecisionMatrix` 的默认规则。
- **Step:** 只增强现有 `StepFormRecipe` 壳，不新增业务步骤状态机；仍用于用户明确的 2-5 阶段流程。
- **Advanced:** 本次不新增或抽取 `AdvancedFormRecipe`，因为没有新的稳定复杂表单样本。
- **Detail:** 不新增详情 recipe，继续用 `readonly` 表单同构展示。

### Key Technical Decisions

- KTD1. 回流采用“复制行为合同并本地适配”，不复制业务实现；来源项目文件只作为研究证据。
- KTD2. 多 Card 通过 `BasicCrudFormSpec.sections` 扩展，保留 `renderFields` 单 Card 兼容路径；宽度放在 Card body，不放在外层 Form。
- KTD3. 远程选择用 ref 保存最新回调和请求状态，使回调 identity 改变不触发重载，同时用请求 ID 丢弃过期结果。
- KTD4. 上传用同步 ref 作为并发提交源，只有待提交文件仍存在时才接受成功/失败响应，避免闭包快照覆盖。
- KTD5. 下载 fallback 只接受可识别的 Axios/fetch 传输错误与安全 URL；服务端和业务错误保持可观测，不用直链掩盖，跨源 HTTP(S) 静态文件通过 `noreferrer` 支持但拒绝凭据 URL 与危险 scheme。
- KTD6. `PUBLIC_APP_BASE` 只表示部署 basename；空值与 `/` 归一为根路径，其他值必须是无协议、query、hash、反斜杠和点段的站内绝对路径，静态资源前缀为 `${PUBLIC_APP_BASE}/`。
- KTD7. 无凭据 smoke 负责证明 Playwright、受管服务、路由与浏览器协同；只有明确依赖账号的未来 spec 才校验凭据，且测试账号/认证产物不得进入仓库。
- KTD8. `ListExcelActions` 自己拥有 pending 与重复点击阻断，调用页面拥有成功/失败消息；当前没有第二个独立消费者，不抽取 standalone 导出/下载按钮。

### Reuse List

- `src/shared/template-kit/form/form-content-width.ts`
- `src/shared/template-kit/recipes/basic-crud-form-recipe.tsx`
- `src/shared/template-kit/recipes/step-form-recipe.tsx`
- `src/shared/components/form-submit-toolbar.tsx`
- `src/shared/components/remote-search-select.tsx`
- `src/shared/components/upload-form-item.tsx`
- `src/shared/components/list-excel-actions.tsx`
- `src/shared/utils/download.ts`
- `src/shared/template-kit/list/template-list-filter-form.tsx`
- `src/shared/template-kit/list/resolve-action-column-width.ts`
- `src/shared/template-kit/hooks/use-crud-form-navigation.ts`
- `src/shared/components/list-row-actions.tsx`
- `src/routes/router.tsx`
- `e2e/templates/new-flow.e2e.template.spec.ts`

### Sequencing

1. 先落通用能力合同、来源证据和测试特征，固定回流边界。
2. 完成表单、列表、远程选择、上传下载等共享层能力。
3. 接入 app base 与 E2E 运行合同。
4. 运行聚焦测试，再运行全量质量门禁并检查既有脏文件。

### Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| 权限 | 通用按钮误隐藏或放开业务动作 | 不修改权限矩阵；按钮只接受调用方 `disabled/visible`，不推导权限。 |
| 参数 | app base 或下载 query 重复前缀、丢失 `0/false/hash`，或接受危险 URL | 纯函数测试覆盖根路径、重复前缀、非法 base、相对/HTTP(S)/危险 URL 与参数边界。 |
| 状态 | StrictMode、过期请求、并发上传和重复点击引发竞态 | 请求 ID、同步 ref、提交 guard 与对应失败测试。 |
| 主题 | 新组件写死颜色破坏 dark/system | 仅复用 Ant Design 组件、token 和现有语义 class，不新增硬编码颜色。 |
| 兼容 | recipe 新字段破坏现有调用 | 新字段全部可选，保留单 Card 与根路径默认行为，跑全量测试。 |
| 工作区 | 既有未提交改动与 app shell/E2E 文档重叠 | 不重写现有变更；只在必要位置增量 patch，最终逐文件审查 diff。 |

---

## Implementation Units

### U1. Shared capability governance

- **Goal:** 建立通用能力回流的本地合同与可追溯来源证据。
- **Requirements:** R12
- **Files:** `docs/ai/shared-capability-sync.md`, `docs/ai/component-catalog.yaml`
- **Approach:** 为每项能力记录来源仓库 revision、实现/测试路径、采用合同和排除项；组件目录只登记已落地能力及本地验证路径。
- **Test Scenarios:** 文档中的来源、状态与实际实现一致；未完成能力不得标记 `verified`。
- **Verification:** `rg` 检查禁止项与文件引用；最终人工对照 git diff。

### U2. Form recipe parity and save-result contract

- **Goal:** 让基础/分步表单承载来源项目已验证的布局和重复提交边界。
- **Requirements:** R1, R2, R3
- **Files:** `src/shared/template-kit/specs/basic-crud-form-spec.ts`, `src/shared/template-kit/recipes/basic-crud-form-recipe.tsx`, `src/shared/template-kit/recipes/basic-crud-form-recipe.test.tsx`, `src/shared/template-kit/specs/step-form-spec.ts`, `src/shared/template-kit/recipes/step-form-recipe.tsx`, `src/shared/template-kit/recipes/step-form-recipe.test.tsx`, `src/shared/template-kit/form/form-save-success-modal.ts`, `src/shared/template-kit/form/form-save-success-modal.test.ts`
- **Approach:** 新增可选 sections、每 Card body 宽度、可配置 required mark、提交禁用和纯配置保存弹窗。
- **Test Scenarios:** happy path 为多 Card 各自宽度与确认离页；edge 为 readonly/submitting 不提交、关闭弹窗不离页。
- **Verification:** `bun run test -- src/shared/template-kit/recipes/basic-crud-form-recipe.test.tsx src/shared/template-kit/recipes/step-form-recipe.test.tsx src/shared/template-kit/form/form-save-success-modal.test.ts`

### U3. Table-width audit and standard filter fields

- **Goal:** 修复表宽审计误差并减少业务筛选使用 `custom` 的理由。
- **Requirements:** R4, R5
- **Files:** `src/test/table-width-audit.ts`, `src/test/table-width-audit.test.ts`, `src/shared/template-kit/list/template-list-filter-form.tsx`, `src/shared/template-kit/list/template-list-filter-form.test.tsx`
- **Approach:** AST 解析 resolver 的 size/max 参数；增加 `number`、`remote-select` 字段并复用既有布局。
- **Test Scenarios:** happy path 为 large/middle/small 宽度和数值/远程筛选提交；修改 `number/remote-select` 不自动查询，点击“查询”才提交；edge 为 resolver 上限、清空远程值后重载空关键字。
- **Verification:** `bun run test -- src/test/table-width-audit.test.ts src/shared/template-kit/list/template-list-filter-form.test.tsx` 与 `bun run qa:table-widths`。

### U4. Remote search resilience

- **Goal:** 收敛远程搜索的请求竞态、错误重试和分页生命周期。
- **Requirements:** R6
- **Files:** `src/shared/components/remote-search-select.tsx`, `src/shared/components/remote-search-select.test.tsx`
- **Approach:** 保持公开 API 兼容，增加 typed option、latest callback ref、loading ref、retry page、pagination exhaustion 和键盘可操作的错误重试；内部 handler 必须组合而非覆盖调用方事件。
- **Test Scenarios:** happy path 为 string/number 值、load-on-mount、搜索、分页与外部 `onSearch/onChange/onPopupScroll` 组合；edge 为 stale failure、StrictMode、可聚焦重试、空页停止和 clear 重置。
- **Verification:** `bun run test -- src/shared/components/remote-search-select.test.tsx`

### U5. Concurrent upload integrity

- **Goal:** 防止并发上传和迟到响应覆盖当前表单值。
- **Requirements:** R7
- **Files:** `src/shared/components/upload-form-item.tsx`, `src/shared/components/upload-form-item.test.tsx`
- **Approach:** 用 `fileListRef` 作为原子更新源，区分父级回写与本组件最近发出的值；仅提交仍存在的上传项。
- **Test Scenarios:** happy path 为两个文件不同顺序完成都保留；edge 为一个失败不回滚另一个、删除后迟到成功不回填、上传期间父级 `value` 更新不会被内部迟到响应覆盖。
- **Verification:** `bun run test -- src/shared/components/upload-form-item.test.tsx`，必要时补 `test:browser`。

### U6. Download and export action infrastructure

- **Goal:** 统一下载错误语义与现有 Excel 动作的异步状态。
- **Requirements:** R8, R9
- **Files:** `src/shared/utils/download.ts`, `src/shared/utils/download.test.ts`, `src/shared/components/list-excel-actions.tsx`, `src/shared/components/list-excel-actions.test.tsx`
- **Approach:** 精确分类 transport failure；校验 fallback URL 与新窗口 features；在现有 `ListExcelActions` 内处理 pending 和双击，反馈继续由页面负责。
- **Test Scenarios:** happy path 为 Blob 文件名解析、已有 query/hash 与 `0/false` 参数、导出/下载 pending；edge 为业务错误不 fallback、JSON Blob、危险/凭据 URL、窗口打开异常与双击阻断。
- **Verification:** `bun run test -- src/shared/utils/download.test.ts src/shared/components/list-excel-actions.test.tsx`

### U7. App-base deployment contract

- **Goal:** 支持根路径和可选子路径两种部署，不破坏业务导航。
- **Requirements:** R10
- **Files:** `src/types/global.d.ts`, `src/shared/utils/app-base.ts`, `src/shared/utils/app-base.test.ts`, `src/routes/router.tsx`, `src/shared/template-kit/hooks/use-crud-form-navigation.ts`, `src/shared/template-kit/hooks/use-crud-form-navigation.test.ts`, `src/shared/components/list-row-actions.tsx`, `src/shared/components/list-row-actions.test.tsx`, `rsbuild.config.ts`
- **Approach:** basename、assetPrefix 与内部新窗口/链接都从同一严格规范化函数派生；外部、hash、相对 URL 不处理，并记录部署服务器必须为 app-base 下深层路由提供 history fallback。
- **Test Scenarios:** happy path 为 `/admin` 前缀和 router/build 接入；edge 为重复前缀、根路径、非法 base、关闭窗口 fallback、hash、相对和外部 URL；浏览器 smoke 访问 `/admin/login` 并刷新。
- **Verification:** 聚焦纯函数/导航测试；分别执行默认与 `/admin` 构建，并运行对应无凭据浏览器 smoke。

### U8. Operational E2E scaffold

- **Goal:** 让 Playwright 从模板文件变成可发现、可扩展的工程能力。
- **Requirements:** R11
- **Files:** `package.json`, `bun.lock`, `playwright.config.ts`, `.gitignore`, `docs/testing-standards.md`, `e2e/scaffold-smoke.spec.ts`, `e2e/templates/new-flow.e2e.template.spec.ts`
- **Approach:** 增加官方 test runner、环境模式、受管服务、失败产物、模板排除与无凭据正式 smoke；`--list` 不校验业务凭据，未来凭据型 spec 在执行时 fail-fast，认证状态与产物目录加入忽略项。
- **Test Scenarios:** happy path 为 discovery 至少列出 smoke、受管服务启动并打开登录入口；edge 为非法 `E2E_ENV_MODE` 明确失败、模板不进入 discovery、`PUBLIC_APP_BASE=/admin` 时 smoke 访问子路径入口。
- **Verification:** `bun run test:e2e -- --list`、`bun run test:e2e -- e2e/scaffold-smoke.spec.ts` 与子路径 smoke。

### U9. Catalog sync and full verification

- **Goal:** 确保代码、目录、治理状态和验证证据一致。
- **Requirements:** R12, R13
- **Files:** `docs/ai/component-catalog.yaml`, `docs/ai/shared-capability-sync.md`, all files changed by U2-U8
- **Approach:** 更新已验证状态和目录职责，检查脏文件、未使用代码、业务合同漂移与来源项目残留。
- **Test Scenarios:** happy path 为全部门禁通过；edge 为审计命令发现无宽度、跨仓 import、硬编码 endpoint 或真实凭据时不标记完成。
- **Verification:** 运行 Verification Contract 全部命令并逐项对照 Definition of Done。

---

## Verification Contract

| Gate | Command | Covers | Pass signal |
|---|---|---|---|
| Focused form | `bun run test -- src/shared/template-kit/recipes/basic-crud-form-recipe.test.tsx src/shared/template-kit/recipes/step-form-recipe.test.tsx src/shared/template-kit/form/form-save-success-modal.test.ts` | U2 | 所有表单 recipe 与 modal 测试通过。 |
| Focused list/async | `bun run test -- src/test/table-width-audit.test.ts src/shared/template-kit/list/template-list-filter-form.test.tsx src/shared/components/remote-search-select.test.tsx src/shared/components/upload-form-item.test.tsx` | U3-U5 | happy 与竞态/失败测试通过。 |
| Focused file actions | `bun run test -- src/shared/utils/download.test.ts src/shared/components/list-excel-actions.test.tsx` | U6 | 下载分类、URL 信任边界与 Excel 动作状态测试通过。 |
| Focused app base | `bun run test -- src/shared/utils/app-base.test.ts src/shared/template-kit/hooks/use-crud-form-navigation.test.ts src/shared/components/list-row-actions.test.tsx` | U7 | 根路径与子路径导航测试通过。 |
| Full unit suite | `bun run test` | U2-U9 | 全量 Rstest 通过，无现有回归。 |
| Type safety | `bun run typecheck` | U2-U9 | TypeScript 零错误。 |
| Table audit | `bun run qa:table-widths` | U3, U9 | 审计退出码为 0。 |
| Test build | `bun run build:test` | U7-U9 | 默认路径构建成功。 |
| Subpath build | `PUBLIC_APP_BASE=/admin bun run build:test` | U7 | 子路径静态资源前缀构建成功。 |
| E2E discovery | `bun run test:e2e -- --list` | U8 | 至少列出一个正式 smoke，模板被排除。 |
| E2E root smoke | `bun run test:e2e -- e2e/scaffold-smoke.spec.ts` | U8 | 受管服务启动，登录入口在无凭据时可访问。 |
| E2E subpath smoke | `PUBLIC_APP_BASE=/admin bun run test:e2e -- e2e/scaffold-smoke.spec.ts` | U7, U8 | `/admin/login` 可访问且资源无重复前缀。 |
| Diff hygiene | `git diff --check` | U1-U9 | 无空白错误或冲突标记。 |
| Boundary audit | `rg -n "gmxgy-admin-new|fzzx-admin|/api/.+upload|E2E_TEST_PASSWORD=" src docs package.json playwright.config.ts` | U1-U9 | 仅治理来源说明命中；无跨仓 import、硬编码上传 endpoint 或凭据值。 |

---

## Definition of Done

- [ ] U1 的治理文档记录来源 revision、采用合同和排除项，状态与验证结果一致。
- [ ] U2 的多 Card、分步宽度和保存 modal 合同由测试证明，单 Card 兼容。
- [ ] U3 的 resolver 审计和标准 `number/remote-select` 字段由测试证明。
- [ ] U4 的 stale、StrictMode、可访问重试、分页耗尽、事件组合和值类型边界由测试证明。
- [ ] U5 的并发完成、局部失败、父级回写、删除后迟到响应由测试证明。
- [ ] U6 的 transport-only fallback、安全 URL、Excel 动作 loading/双击由测试证明。
- [ ] U7 的根路径与 `/admin` 子路径构建、路由、内部导航和浏览器入口由测试证明。
- [ ] U8 的 Playwright 配置可 discovery 并运行无凭据 smoke，模板、认证状态与凭据不会误执行或入库。
- [ ] U9 的目录元数据和回流状态与最终代码、测试证据一致。
- [ ] 未新增路由、权限键、菜单、业务 API endpoint 或独立详情页。
- [ ] 未引入跨仓运行时依赖、硬编码颜色或来源项目业务配置。
- [ ] Verification Contract 全部门禁通过，或明确列出无法本地执行的外部环境项。
- [ ] 既有未提交改动未被回滚，最终 diff 已逐文件检查。
- [ ] 已移除实现过程中的废弃尝试、重复工具和未使用 import/变量。
