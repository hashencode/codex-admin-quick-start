---
title: "Derived Admin Page Boundary - Plan"
type: refactor
date: 2026-10-12
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# Derived Admin Page Boundary - Plan

## Goal Capsule

- **Objective:** 维护者能在已确认的衍生后台中明确区分示例与真实业务，新业务开发不再被旧规范引导到示例目录。
- **Means:** 按项目同步页面边界规范，并迁移 fzzx 发展中心业务模块（KTD1、KTD2）。
- **Authority:** 用户已确认的目录边界与行为约束优先；各项目现有路由、接口、权限和交互合同继续作为业务事实来源。底座规范参考固定提交 `codex-admin-quick-start@391844e`，医院项目迁移参考 `monitoring-admin-for-tcm-hospitals@13261b4`。
- **Execution profile:** 当前阶段只交付计划；后续实施在各项目现有 checkout 内完成，按 U1 → U2 → U3 收口。每个项目独立验证，不要求其他项目先完成。
- **Stop conditions:** 实施时若发现目标文件冲突无法保留已有内容、相对路径无法确定原目标，或必须改变业务合同才能迁移，应先报告具体冲突；不得用覆盖文件或兼容包装掩盖问题。
- **Delivery:** 后续实施者交付三个项目的限定 diff 与验证结果。提交、推送和 PR 按后续明确授权处理；本计划不授权提交现有无关改动。

---

## Product Contract

### Summary

同步仍存在旧规范的 fzzx、gmxgy 和 Shoppp Admin，并将 fzzx 的发展中心业务移出 `templates`。
所有真实业务操作保持现状；已完成修正及不存在同类问题的项目保留现状。

### Problem Frame

旧规范把模板示例和实际业务混在同一目录，又将示例 API、权限和路由当成业务实现依据。
fzzx 已因此将发展中心业务放入示例目录；gmxgy 和 Shoppp 的业务位置正确，但规范仍可能引导后续开发重复这个问题。

### Key Decisions

- **模板作为参考，实际业务独立放置。** 为维护者提供清楚的用途边界。Governs R1、R2、R3。\
  (session-settled: user-directed — chosen over 将实际业务继续放在 templates: 用户明确要求 templates 用于参考模板)
- **目录调整保持现有业务行为。** 此次只修正组织方式及其规范。Governs R4。\
  (session-settled: user-approved — chosen over 同时改造路由、接口和权限: 用户已要求迁移时保持原行为)

### Requirements

**Directory and dependency boundary**

- R1. `src/pages/templates/` 仅承载可运行的参考示例；真实业务放在 `src/pages/<domain>/`，其 API、局部组件、类型和测试随业务 colocate。
- R2. 业务不得运行时导入示例页面、示例 API、示例数据或示例权限；示例不得依赖具体业务。示例路由、示例测试及示例 MSW 引用属于允许的示例依赖。
- R3. 文档明确区分参考页面与运行时共享能力；共享复用继续使用现有 `src/shared/template-kit/`、`src/shared/components/` 等共享实现，不将示例代码列成业务必需依赖。

**Compatibility and scope**

- R4. 保持现有 URL、route key/title、菜单、接口地址、请求与响应合同、权限判断、表单模式、状态反馈和主题行为；只允许因移动产生的引用路径变化。
- R5. 修改范围为下表三个待修正项目；不同项目的权限、抽屉/弹窗/独立页面策略以各自现行合同为准。
- R6. 保留任务开始前已有的暂存、未暂存和未跟踪内容；后续提交仅包含本任务可分离的修改。

### Project Scope

| 已确认衍生项目 | 本次处理 | 依据与边界 |
| --- | --- | --- |
| `fzzx-admin` | 规范同步 + 发展中心迁移 | 113 个受跟踪文件、36 个页面模块；38 条发展中心路由完整保留 |
| `gmxgy-admin-new` | 仅规范同步 | 业务已在独立目录；保留正在进行的 Drawer/Modal 改造 |
| `shoppp/apps/admin` | 仅规范同步 | 修改限定在 Admin 文档；示例回归测试属于合法引用 |
| `sentry-lite/web` | 无需修改 | 当前业务已独立；`third_party/codex-admin-quick-start/` 是冻结的来源资料 |
| `monitoring-admin-for-tcm-hospitals` | 无需重复修改 | 目录与规范已在 `13261b4` 修正 |

底座规范已在 `391844e` 修正，本次不重复改底座规则。
历史记录中的 `oooooa/apps/pc` 已标记 retired-project，不作为在用后台处理。
以上是当前可访问且已有来源证据的项目范围，不声称覆盖未取得仓库的全部历史衍生项目。

不扩展到页面重写、UI 文案调整、API/RBAC 改造、新依赖、新共享抽象、自动同步工具或全站业务台账补齐。
不清理历史计划、验收报告和学习记录中的旧路径；只修正仍用于导航或执行的现行引用。

---

## Planning Contract

### Key Technical Decisions

- KTD1. **从固定底座提交提取边界规则，按本地合同增量合并。** 对应 R1–R3、R5；不整体覆盖衍生文档。将示例映射归入 `templateExamples`，保留已记录的真实 `businessDomains`；配方按目标用途分别使用 `referencePage(s)` 与 `sharedRecipe`，示例 API 不进入业务 `requiredPieces`。保留各项目已有示例 URL 和真实权限来源。
- KTD2. **fzzx 合并迁移完整业务子树，保留内部相对结构。** 对应 R1、R4；目标 `src/pages/development-center/` 已有 `placeholder-page.tsx`，逐项合并，避免覆盖或生成嵌套目录。仅修正离开迁移子树的相对引用，以及外部消费者；不建立旧目录兼容 re-export。
- KTD3. **以原始引用目标和路由合同验证机械移动。** 先记录文件、引用目标和路由元数据，再对照迁移结果。36 个 lazy imports 对应 38 条路由：37 个实际业务入口与 1 个占位入口，其中两个教师录入入口共享同一表单组件。
- KTD4. **把既有改动保留在工作区，不要求清仓或 stash。** 对应 R6；实施开始时重新记录各仓 HEAD、分支及 dirty diff。gmxgy 重叠文档按段落/字段合并。后续若要求提交，必须能证明任务 diff 可与既有改动分离；不能证明时先交付限定 diff，说明该文件的具体提交冲突。

### High-Level Technical Design

下图表达目录依赖方向；具体页面组成和共享 API 沿用现有实现。

```mermaid
flowchart TB
  Routes["既有业务路由"] --> Business["pages/domain 真实业务"]
  Business --> Shared["shared 运行时能力"]
  Examples["pages/templates 示例"] --> Shared
  ExampleRoutes["示例路由与示例测试"] --> Examples
  Docs["AI 规范与配方"] -.参考.-> Examples
  Docs -.业务实现指引.-> Business
```

业务与示例之间无运行时依赖（R2）。
这次不修改共享能力实现，也不重命名现有 `templateRoutes` 等变量。

### Sequencing and Preconditions

实施前分别读取项目 AGENTS、要求的 memories、AI 文档、测试规范及真实路由/权限来源。
本计划中的路径均相对各单元标明的仓库根；Shoppp 单元统一带 `apps/admin/` 前缀。

U1 的规范和现行路径文档与源码迁移在同一单元收口，避免工作区出现规则与实际目录相互矛盾的最终结果。
U2、U3 只依赖固定底座规范，无需等待 U1 的代码验证。
不创建 worktree，不新增仓库根目录。

---

## Implementation Units

### U1. Move fzzx development-center business modules

- **Repository:** `fzzx-admin`。
- **Goal / Requirements:** 修正规范并迁移真实发展中心业务，满足 R1–R6。
- **Business classification:** domain 为 development-center，保留行政、考试、毕业、机构、论文、学生、教学七个子域。列表、表单、特殊详情与证书渲染均沿用现有 recipe，不重新归类业务。
- **Module split:** filter/content/feedback/permission 随当前页面、局部组件和 access-policy 一起迁移；职责划分不变。
- **Form decision:** 保留当前 basic/step/advanced 选择及其字段、分步和动态结构依据；本次不增加表单或独立详情。现有 readonly、mode/id 与保存结果交互继续执行原合同。
- **Reuse:** 参考底座边界文档及医院迁移；运行时继续复用当前 `src/shared/template-kit/`、`src/shared/development-center/`、`src/infrastructure/auth/` 和 `src/routes/form-route-contract.ts`，不导入参考页面。
- **Files — move/modify:** 将受跟踪的 `src/pages/templates/development-center/**` 合并到 `src/pages/development-center/**`。修改 `src/routes/routes.config.ts` 的 36 个 lazy import specifiers；修改 `src/test/development-center-access-policy.test.ts`、`src/test/permissions.test.ts`、`src/test/development-center-s7.browser.test.tsx`、`src/test/development-center-recruit-brochure.browser.test.tsx` 的业务 import，以及 `src/test/permission-baseline.fixture.ts` 的 `PAGE_ROOT`。
- **Files — docs:** 修改 `README.md`、`docs/ai/README.md`、`ai-rules.md`、`business-map.yaml`、`page-recipes.yaml`、`component-catalog.yaml`、`page-skeleton-map.md`、`shared-capability-sync.md`；后七项均位于 `docs/ai/`。在 `AGENTS.md` 增加指向 section 6 的简短边界约束。
- **Approach:** 执行 KTD1–KTD3。业务映射以现有 `developmentCenterRoutes` 为来源，区分共享组件的不同入口，并明确占位入口状态；不得将示例权限写入发展中心合同。四个受跟踪字体/证书图片随目录移动并保持字节不变，忽略的 `.DS_Store` 不加入迁移提交。跨子域的内部资源引用保持原相对路径；离开业务子树的 import 按原解析目标减少一层上溯。修正论文 Browser Mode 测试的 `src/index.css` 引用。
- **Test scenarios:** happy path 为现有列表查询、表单保存及两类证书渲染；edge/failure 为原无写权限行为、非法/缺失 mode/id、API 失败及 readonly 提交阻断。直接路由入口和共享页面的两个教师录入入口保持原组件映射；占位入口继续显示原占位页。
- **Verification:** L3。采用下方受影响 suite 清单、changed-file 质量检查及一次类型检查；不新增仅验证搬文件的测试。
- **Risks:** 权限源码审计夹具包含 25 个页面路径，编译通过不能替代其验证；全部 38 条路由元数据、表单参数、查询/反馈状态与 light/dark/system 相关实现保持不变。

### U2. Align gmxgy documentation without replacing drawer work

- **Repository:** `gmxgy-admin-new`。
- **Goal / Requirements:** 消除旧规范引导，满足 R1–R6；实际业务不搬迁。
- **Business classification / Module split:** 现有各业务域与 list/form/detail 配方保留，filter/content/feedback/permission 无运行时变化。
- **Form decision:** 保留本地 presentationDecisionMatrix、普通单对象表单的 drawer 默认及 modal/独立页条件；basic/step/advanced 的结构决策独立于容器决策，均不重写。
- **Reuse:** 参考固定底座的规范边界；继续使用本地 `CrudFormDrawerRecipe`、共享配方及原业务 API/权限合同。
- **Files — modify:** `README.md`、`AGENTS.md`、`docs/ai/README.md`、`docs/ai/ai-rules.md`、`docs/ai/business-map.yaml`、`docs/ai/page-recipes.yaml`、`docs/ai/component-catalog.yaml`。不新增 page-skeleton-map。
- **Approach:** 执行 KTD1、KTD4。按字段用途迁移配方元数据：form-drawer、modal-list、custom-page 的共享目标归为 `sharedRecipe`；真实示例目标归为 `referencePage(s)`。保留 WIP 的 buildSteps、抽屉关闭/反馈合同、独立路由质量门禁和真实 account-management 映射。规范中的业务权限继续以 backend menuTree、buttonAuthIds/authId 及显式 institutionRole 条件为准。
- **Test scenarios:** 文档正常路径为新业务按独立目录实现并复用共享配方；边界检查为示例 API 未作为 requiredPieces、共享配方未被误标为示例、本地 drawer 合同及已有 WIP 未丢失。
- **Verification:** L0 文档 diff、YAML、交叉引用和本地合同对照；无运行时代码变化，不运行业务测试/typecheck/build。
- **Risks:** 四份核心规范与已有抽屉改造重叠，需最小增量合并；权限、params、state、theme 无运行时改动。

### U3. Align Shoppp Admin documentation within its app boundary

- **Repository:** `shoppp`；范围仅 `apps/admin/`。
- **Goal / Requirements:** 修正 Admin 规范，满足 R1–R6；实际业务不搬迁。
- **Business classification / Module split:** 保留 catalog、orders、dashboard 等业务域及现有 list/form/detail 配方，filter/content/feedback/permission 无运行时变化。
- **Form decision / Reuse:** 保留当前 basic/step/advanced 及 readonly 详情策略、现有 Admin 共享配方和业务合同；只采用底座目录边界与参考/复用区分。
- **Files — modify:** `apps/admin/README.md`、`apps/admin/AGENTS.md`、`apps/admin/docs/ai/README.md`、`ai-rules.md`、`business-map.yaml`、`page-recipes.yaml`、`component-catalog.yaml`、`page-skeleton-map.md`；后五项均位于 `apps/admin/docs/ai/`。
- **Approach:** 执行 KTD1。保留 `dashboard.browser.test.tsx` 对 AnalysisPage 的示例回归测试；该引用满足 R2。保留 `/admin/session`、应用权限与 workspace 合同。不调用整目录模板 importer，不更新原导入 manifest/UPSTREAM，不修改 root 产品计划、storefront 或 API。
- **Test scenarios:** 文档正常路径为真实业务在自身域目录实现；边界检查为合法示例测试仍被允许、原示例 URL 及 Shoppp 业务权威不变，所有修改限定在 Admin。
- **Verification:** L0 文档 diff、YAML 和交叉引用检查；不运行 monorepo 测试或构建。
- **Risks:** 容易把历史来源路径或合法示例测试误当问题；权限、params、state、theme 无运行时改动。

---

## Verification Contract

所有检查在对应单元内容稳定后执行一次；失败后的复跑必须由修正或新证据触发。
验证命令以实施时现有 package scripts 为准，记录实际范围和结果。

### Documentation Gates

U1–U3 检查新边界在 ai-rules、business-map、page-recipes、component-catalog、README 和 AGENTS 中一致，所有现行路径可定位。
YAML 保持可解析；示例与共享字段按语义迁移，保留本地扩展。
文档业务映射无需补全 gmxgy、Shoppp 全站台账，但不得把示例当真实业务或把部分记录声称为全部业务。
以变更 diff 对照既有 WIP；规范同步不得重置本地交互和权限合同。

### fzzx L3 Gates

- **Static closure:** 对比 113 个受跟踪文件的迁移清单、非 import 内容和四个二进制资源；目标占位页未变。迁移目录内部旧运行时引用清零，示例引用仍存在。重新检查 barrel、alias、workspace 及源码读取消费者，确认没有遗漏。38 条路由元数据与组件绑定保持一一对应。
- **Focused jsdom:** 使用现有 `bun run test` 限定迁移后的 `src/pages/development-center/`（目前 20 个 suite），以及 `src/test/development-center-access-policy.test.ts`、`src/test/permissions.test.ts`、`src/test/permission-baseline.test.ts`、`src/routes/auth-route-guards.test.tsx`、`src/shared/layout/app-shell.test.tsx`。权限 fixture 的 25 个业务消费者数量与内容合同不变。
- **Focused Browser Mode:** 使用现有 `test:browser` script 限定四个迁移 suite：class-form-page、graduation-certificate-renderer、paper-management、theory-certificate-renderer；以及两个外部 suite：`development-center-s7.browser.test.tsx`、`development-center-recruit-brochure.browser.test.tsx`。这些已有测试验证真实 DOM、移动后的 CSS、字体/图像和 modal import；不新增截图或浏览器框架。
- **Quality and types:** 用仓库现有 formatter/linter 检查本次 TS/TSX 改动文件，最后执行一次 `bun run typecheck`。不臆造 lint script，不默认运行 build 或全量测试。
- **Escalation:** 仅当引用闭包无法界定、迁移导致运行时模块/资源解析失败、其他消费者出现与本次变更有关的失败，或后续明确要求发布/PR closeout 时扩大验证。若选择含 `tsc -b` 的 build gate，替代独立 typecheck，不重复两者。既有无关失败应提供隔离证据，不盲目重跑。

---

## Definition of Done

- U1：113 个受跟踪文件已合并到真实业务目录，占位页及 38 条路由保持原合同；所有消费者、现行文档路径和资源引用一致，L3 结果可审查。
- U2：旧目录/依赖规范已修正，共享与示例配方区分准确，Drawer/Modal WIP 和本地权限合同完整保留，L0 通过。
- U3：Admin 规范一致，合法示例测试及原导入来源记录保留，修改范围限定在 `apps/admin/`，L0 通过。
- 全局：未改变 R4 所列业务行为，未纳入 R6 所列无关改动；未留下兼容包装、实验代码或无用途的新机制。Sentry、已修正医院和退役项目无实施修改。

### Sources

- `codex-admin-quick-start@391844e`：`docs/ai/ai-rules.md` section 6、`business-map.yaml`、`page-recipes.yaml`。
- `monitoring-admin-for-tcm-hospitals@13261b4`：现有业务目录迁移与合同保持方式。
- `fzzx-admin`：`src/routes/routes.config.ts`、`src/test/permission-baseline.fixture.ts`、`src/test/permission-baseline.test.ts`、`docs/testing-standards.md`。
- `gmxgy-admin-new`：`docs/ai/page-recipes.yaml` 的本地共享配方及 `ai-rules.md` 的容器决策/WIP。
- `shoppp`：`apps/admin/AGENTS.md`、`apps/admin/src/pages/dashboard/dashboard.browser.test.tsx`、`tools/import-admin-template.ts`。
- 衍生范围与退役记录：底座 `docs/ai/shared-capability-sync.md`；Sentry 边界：`sentry-lite/docs/architecture/frontend-foundation.md`。
