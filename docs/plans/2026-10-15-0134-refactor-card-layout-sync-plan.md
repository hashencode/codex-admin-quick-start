---
title: Card Layout Sync - Plan
type: refactor
date: 2026-10-15
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# Card Layout Sync - Plan

## Goal Capsule

- **Objective:** 在用后台的关联内容呈现为清晰的共同工作区，维护者可以逐项目核实布局变化、功能保留及实际采用结果。
- **Means:** 从已验证布局提取通用规则，在各仓现有 recipe 上增量适配，再完成消费页检查与前后对比交付（KTD1–KTD6）。
- **Authority:** 本次用户授权与已确认的 Card 边界优先；各目标 AGENTS、任务入口、业务合同、测试及来源重建规范继续生效。
- **Execution profile:** 先完成盘点和适用页面前图，再按 U2 → U3/U4/U5/U6 推进；U7核实来源项目，U8收口。各仓使用当前 checkout，不创建 worktree。
- **Stop conditions:** 仅停止缺少必要证据、发生真实改动冲突或无法满足本地门禁的单元；继续其他独立单元，不覆盖 WIP 或伪造通过。
- **Delivery:** 各仓限定差异、共享能力与消费页两份证据，以及排除普通查询列表的截图索引。底座以本轮限定提交固化来源 SHA；不推送、不发布或创建 PR。

---

## Product Contract

### Summary

将 Card 分区布局规范、标准列表 recipe 的布局增量、相关测试和既有模板示例同步到 quick-start。
排查五个在用衍生后台，适配真实消费页并保留独立业务模块。
各项目分别报告共享能力同步、页面采用和适用页面的前后截图。

### Problem Frame

仅更新规范或示例不能证明存量业务页采用了新布局。
各仓 recipe 已有权限、分页、恢复与领域扩展，整文件覆盖会改变现有行为。
截图若晚于共享 recipe 修改，原页面基线会丢失。

### Key Decisions

- **按操作关联归组。** Governs R2, R4。（session-settled: user-directed — chosen over uniformly merging detail/form Cards: independent business modules retain their boundaries）
- **标准列表采用单 Card 分区。** Governs R3。（session-settled: user-approved — chosen over separate query/result Cards: reduce redundant spacing while retaining special regions）
- **能力同步与页面采用分别验收。** Governs R7, R8。（session-settled: user-approved — chosen over source-only verification: each target proves its own consumers）

### Requirements

**Scope and presentation**

- R1. 处理 quick-start 和下表五个在用后台；只处理其管理后台范围。
- R2. 通用规范明确操作关联、独立模块边界、主题分隔线和合理留白；规则按目标权威文档增量合并，避免重复定义。
- R3. 标准列表的查询、非空业务摘要和列表共用 Card，各区16px、横线分隔；无查询或摘要时省略对应区，顶部指标与附加弹层保持外部布局。
- R4. 直接联动的分类选择/内容或编辑/实时预览可共用 Card并保留内部列与分区；纵向独立表单、详情、指标、图表、审核记录及考试顶部概览保留边界。
- R5. 保留现有功能、权限、参数、payload、请求与恢复时序，以及表单对齐、区域宽度、局部滚动和已有吸顶；24px仅作编辑/预览场景参考。
- R6. 同步实际运行时、适用测试和既有模板示例；示例仍作参考，不引入来源业务 API、demo授权或无消费者组件。

**Verification and evidence**

- R7. 每个项目完成自己的适用门禁；来源测试不能替代目标验证。
- R8. 分别记录共享能力的来源/实现/门禁，以及逐消费页的采用、适配、例外和限制。
- R9. 交付实际改变的非普通查询列表前后图，使用一致视口与状态；无适用改造页面的项目明确记不适用，历史图明确标日期和身份。
- R10. 保留现有 WIP、历史来源包及独立工作流；不增加新容器选项、通用空 ReactNode检测器、额外共享组件或工作树。
- R11. 正式来源/增量采用使用不可变 SHA；目标旧采用版本不明时写unknown，不补造历史身份。

### Project Scope

表中 HEAD为计划阶段只读基线；实施前复核。所有文件路径均相对所属仓库根。

| Repository                         | Scope                              | Baseline HEAD                            | Initial evidence                                           |
| ---------------------------------- | ---------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| codex-admin-quick-start            | 本地底座与示例                     | bed1077aebef576bba6d5e3c27eb07926e9e3124 | 1个标准列表示例，无业务消费者；既有未跟踪目录边界计划保留  |
| gmxgy-admin-new                    | 已实现的来源及消费页核实           | ca31da59bd55354b0059b0fe4778e4aca70cccc4 | 61个直接业务消费文件与1示例；规范及商品编辑4个既有修改保留 |
| fzzx-admin                         | development-center业务与本地shared | 01ad4b12cbac5d3b3f216c932974b5fa0bb336ff | 17个标准业务消费文件；ERRORS.md独立WIP排除                 |
| monitoring-admin-for-tcm-hospitals | 医院监测后台                       | 7d3376a0ac92f59dc843fd41ac7f66d0e0446cfb | 3个标准业务消费文件；auth/account WIP按交集处理            |
| shoppp                             | apps/admin及本轮根级证据           | 6d0bf1041989aaeb27e0371d32170ffaa758cd12 | 8个标准业务消费文件，另有Users/Audit本地列表壳；起始clean  |
| sentry-lite                        | web及其来源/验证合同               | 2be9bda713d08eaa7a4431831623a3c5ddbd8ddd | 5个真实列表消费者；起始clean，现有active source为dee59a3   |

training-management-admin旧Vue项目和已退役oooooa不在范围内。
这些数量是直接消费文件，不作为完整路由数量；U1补齐复用封装、路由入口、插槽语义及测试闭包。

### Acceptance Examples

- AE1. Covers R3, R5. 普通列表输入筛选不立即请求；查询、重置和分页仍按原合同执行，三个内容分区共用Card，顶部指标和Drawer仍在外。
- AE2. Covers R4, R5. fzzx树节点选择仍立即筛选，隐藏树的角色不留下空列；考试排考左右各自的加载、错误和操作状态保持独立。
- AE3. Covers R3, R5. Sentry空反馈态没有空摘要；重新认证、凭据交付和未知结果恢复仍独立展示，认证不自动重放写入，读取重试不重复写入。
- AE4. Covers R8, R9. Shoppp只有普通查询列表发生变化时，记录页面采用结果及截图不适用，不为图库改造主题快照或订单详情。

### Scope Boundaries

独立模块、业务容器选型、controller/spec接口、API/权限/品牌、登录与会话、新响应式策略、键盘焦点机制均沿用现有合同。
不进行全站视觉重设计，不修改Shoppp API/storefront或产品主计划，不将Sentry布局证据记为候选/发布或人工视觉批准。
gmxgy商品预览规格名称回显的既有观察不纳入布局修改。

---

## Planning Contract

### Key Technical Decisions

- KTD1. **仅移植呈现层差异。** Governs R3, R5, R6。以目标recipe为底稿调整render；保留本地权限、toolbarExtraVisible、动作宽度、分页和刷新实现。
- KTD2. **复用已有插槽与业务所有者。** Governs R3, R5。摘要为空由页面返回null；Sentry四个安全/恢复区域移至既有外部插槽，原条件和handlers保持。
- KTD3. **先采前图，再修改该仓recipe。** Governs R9。共享默认也会改变业务页；稳定样例、路由、视口、主题、locale、树选择及滚动位置共同定义图对。
- KTD4. **保留布局位置，减少容器外壳。** Governs R4, R5。fzzx学员与医院指标库保留全宽查询；下方树/结果按原断点分列或堆叠，采用主题分隔。
- KTD5. **Sentry按新不可变底座版本建立来源包。** Governs R6, R10, R11。当前dee59a3至底座HEAD仅有3份文档差异；U2新增的运行时差异限定为列表布局。新包取真实Git blob，旧包保持原样；未改变的目标模块保持原字节，仅为变化的source重算本地适配。更新active pin、manifest、checker和visual绑定，完成全部adopted目的地重建。
- KTD6. **每仓独立归属与验证。** Governs R7, R8, R10。目标本地执行计划引用本主计划的R/U边界；证据文档记录本地结果。重叠WIP不得整文件覆盖、暂存或纳入来源提交。

### Local Contracts to Preserve

| Target                   | Existing contracts                                                                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| quick-start / monitoring | role-based creation、创建icon、toolbarExtraVisible、resolveActionColumnLayout；monitoring partial恢复优先级                   |
| fzzx                     | submitFilterRef、initialFilterValues、resetPageKey/effectiveCurrent/onResetPage、createAction.visible、PlusOutlined及动作布局 |
| Shoppp Admin             | locale、版本、IAM、邀请幂等、recent-auth、两套Users/Invitations查询与分页、Audit cursor                                       |
| Sentry web               | typed i18n、append/reversible cursor、StrictMode请求合同、session/CSRF、operationId、reauth及copy-once                        |
| gmxgy                    | 原onOpenForm、ReactNode/函数附加插槽及本地权限/列表偏好；不反向替换其他底座差异                                               |

### High-Level Technical Design

```mermaid
flowchart TB
  A[U1 消费页与插槽盘点] --> B[适用页面前图]
  B --> C[U2 底座布局与规范]
  C --> D[底座门禁与不可变来源]
  D --> E[U3 fzzx]
  D --> F[U4 医院监测]
  D --> G[U5 Shoppp Admin]
  D --> H[U6 Sentry web与来源重建]
  A --> I[U7 gmxgy既有采用核实]
  E --> J[U8 两类证据与前后图库]
  F --> J
  G --> J
  H --> J
  I --> J
```

布局只重组外壳；请求、权限、恢复和弹层仍由既有owner持有。
U3–U6共享U2来源，但各仓验证独立，单仓阻塞不阻断其他仓。

### Screenshot Contract

标准图对视口1280×800、相同theme/locale与固定测试样例；页面原有支持范围另按目标规范验收。
gmxgy既有商品图为1280×720，保留原图对尺寸并明确历史证据。
普通查询列表仍验证，但不进入交付图库。

| Project      | Initial gallery scope                       | Before/after identity                                              |
| ------------ | ------------------------------------------- | ------------------------------------------------------------------ |
| quick-start  | 不适用：仅标准列表示例变化                  | 不新增demo路线或合并dashboard以凑图                                |
| gmxgy        | 商品编辑共同Card                            | 复用2026-10-14真实before/after及报告，核对当前相关文件；新变化另拍 |
| fzzx         | 学员树工作区、考试排考                      | 同角色、树节点、筛选、表格数据与分页；考试需有效rule               |
| monitoring   | 指标目录/结果工作区                         | 相同目录选择、URL草稿/分页及结果；用已有真实App fixture机制        |
| Shoppp Admin | 暂不适用：Users/Audit及recipe变化属普通列表 | 独立快照预览、编辑分区与详情保留                                   |
| Sentry web   | 实际调整的管理安全/恢复状态                 | 选现有稳定reauth或只读恢复样例，不截图真实一次性凭据               |

截图保存至各仓根 .artifacts/screenshots/2026-10-15-card-layout-sync/。
保存前确认根.gitignore递归忽略/.artifacts/；图片、trace和临时日志不提交。
索引记录route、viewport、theme、locale、fixture/state、before/after代码身份、文件hash及新采/历史。
无法取得某状态时记录具体限制，不伪造前图或把其他版本冒充当前基线。

### Execution Prerequisites and Risks

- U1先核对每仓HEAD、dirty路径与相关文件hash；既有server归属和端口在运行阶段核实，不能连接其他checkout。
- monitoring账号页及测试已有重叠WIP。若recipe自动生效且业务文件无需改动，可验证但准确标工作树边界；确需改重叠文件时保留精确归属并由当前所有者协调，其他单元继续。
- fzzx真实排考数据和登录环境待运行阶段核实；无合适只读数据时用明确标记的真实App测试样例。
- Sentry不启用Ant cssVar，分割线采用theme.useToken；列表body标题使用Typography.Text，保持治理规则。
- 正式Sentry visual reference要求精确clean pinned checkout；本轮图库为有界说明证据，不替代正式完整视觉矩阵。
- 历史Sentry对比度失败只作历史限制，不预判当前候选门禁；只有本轮实际运行才能更新其结论。
- 本次无需外部调研：已有跨业务域实现与目标来源规则足以确定布局方式。

---

## Implementation Units

### U1. Inventory consumers and capture baselines

**Goal:** 固定真实消费闭包、保留项、WIP归属及适用前图。
**Requirements:** R1, R8–R11。
**Dependencies:** none。
**Files:** 各仓现有shared-capability-sync/downstream记录；新增本地有界计划与card-layout-adoption记录，Sentry放docs/architecture；截图索引位于根.artifacts。
**Approach:**

1. 复核起始HEAD和dirty，追踪标准recipe、复用壳、业务路由、插槽和测试闭包。
2. 将每页标为已符合、随recipe生效、需要适配、保留例外/不适用，写明业务关联与容器边界。
3. 在每仓首个布局mutation前采其适用before；完整记录KTD3的状态和来源。
4. 在需要实施的目标仓保存本地执行计划，引用本主计划的对应U、R及本地验证要求。

**Test expectation:** none — 只读盘点与证据准备；不在规划阶段运行应用或测试。
**Verification:** 清单分类合计与实际候选一致；前图存在且被忽略；未覆盖或暂存既有WIP。访问前提失败只标相应页面。

### U2. Sync the quick-start capability

**Goal:** 在底座固化通用规则、单Card列表及本地回归。
**Requirements:** R2, R3, R5–R8, R11。
**Dependencies:** U1的底座清单。
**Files:** docs/ai/ai-rules.md、page-guardrail-recipes.md、page-recipes.yaml、component-catalog.yaml、shared-capability-sync.md、downstream-capability-audit.md；src/shared/template-kit/recipes/standard-list-page-recipe.tsx与.test.tsx；src/pages/templates/list/table-query-page.tsx与.test.tsx及已有.browser.test.tsx。
**Approach:** 按KTD1修改recipe，按R2分层补规则；模板已使用recipe时保持源码不变并验证自动继承，不制造同义diff。根据实际变化更新原选择器及相关测试，保留全部本地业务断言。门禁完成后，以任务显式路径集合固化新底座SHA，排除旧未跟踪计划。
**Patterns:** gmxgy来源单Cardrender与目标现有spec、toolbar、permission及action layout。
**Test scenarios:**

- Covers AE1. 查询/摘要/列表共享容器，before/after插槽仍在外；附加刷新使用目标已有ReactNode/回调合同。
- 无查询和null摘要不产生空分区或分割线；有摘要保留位置及内容。
- 动态选择标题、批量动作、权限隐藏后的工具栏分隔仍正确。
- 查询、重置、列顺序、density、分页、虚拟滚动及旧数据刷新失败恢复沿用既有用例。
- 真实浏览器检查16px、主题分割线和控件可达；不新增纯Tailwind镜像单测。

**Verification:** 底座L3，含能力聚焦、示例与save-refresh闭包，以及一次含完整类型检查的build:test；限定source delta可追溯。

### U3. Adapt fzzx list and selection workspaces

**Goal:** 完成17个标准业务消费文件和两个关联工作区采用。
**Requirements:** R2–R9。
**Dependencies:** U1本仓前图、U2固定来源。
**Files:** 本仓U2同名规范/recipe/示例与既有测试；src/pages/development-center/student-management/student-list-page.tsx、student-management-pages.test.tsx；exam-management/exam/arrangement/exam-arrangement-page.tsx、exam-management/exam/s5-exam-pages.test.tsx；实际17消费者所属既有suites；docs/ai/card-layout-adoption.md。
**Approach:** 按KTD1保留本地筛选ref及分页合同；学员tree已在buildTableNode内，仅补分隔并省略隐藏树的空列。排考左300px树与右查询/列表共Card，顶部preview后果Alert外置；左右加载/恢复owner保持。核对审核warning、成绩Tabs、教师登录说明、证书Modal等插槽语义。
**Test scenarios:**

- Covers AE2. 树选择即时提交、常规筛选延迟提交、重置清理树与条件，导出仍使用已提交条件。
- 无树权限不留空列；排考缺examId、无rule及独立目录失败继续原恢复行为。
- 排考动态标题、工具栏、密度/列设置及局部横滚正常；不触发排考写入。
- 标准消费页各自保留权限/Drawer、证书、上传和原反馈合同。
- 两个工作区实际before/after可对比，原无sticky不新增吸顶。

**Verification:** fzzx本地L3受影响闭包、类型检查或等价构建及选定浏览器行为通过；17个文件与自定义排考逐项登记。

### U4. Adapt hospital-monitoring layouts

**Goal:** 完成3个标准消费者及指标目录工作区采用。
**Requirements:** R2–R10。
**Dependencies:** U1本仓前图、U2固定来源。
**Files:** 本仓U2同名规范/recipe/示例与测试；src/pages/indicator/indicator-list-page.tsx与.test.tsx、indicator-library-journey.browser.test.tsx；e2e/indicator-library-readonly.spec.ts；expert/expert-list-page.test.tsx、hospital/hospital-list-page.test.tsx；account既有闭包仅在明确归属内处理；docs/ai/card-layout-adoption.md。
**Approach:** 查询保持全宽，下方目录280px与结果共享外壳并用主题线分隔。IndicatorResults变轻量区域时保留key、component/controller和偏好；Drawer仍在原owner。账号WIP按KTD6处理，不能把其当前未提交行为推导成committed target采用。
**Test scenarios:**

- 目录选择更新URL/page，未提交草稿保留；目录/paging变化隔离旧结果。
- 无目录、目录错误、403和刷新失败继续现有显示/只读恢复合同，不留下空列。
- 动态目录标题、操作区、局部表格横滚及720只读Drawer可用。
- 标准列表保持partial恢复与账号/专家凭据交付外部边界。
- 指标工作区同fixture前后图，主体无横向溢出。

**Verification:** 本仓L3；受影响indicator/recipe/消费者回归及选定Browser通过，账号重叠边界和实际门禁分别记录。

### U5. Adapt Shoppp Admin consumers

**Goal:** 完成8个recipe消费文件及Users/Audit本地列表壳采用。
**Requirements:** R2, R3, R5–R10。
**Dependencies:** U1本仓清单、U2固定来源。
**Files:** apps/admin下U2同名规范/recipe/测试/列表示例；src/pages/iam/users-page.tsx、audit/audit-page.tsx、iam/iam-pages.test.tsx与.browser.test.tsx、audit/audit-page.test.tsx与.browser.test.tsx；8消费者已有suites；apps/admin/docs/ai/card-layout-adoption.md。
**Approach:** Users/Invitations和Audit只调整容器，不替换双查询、cursor及安全流程。order-report中间export摘要已返回null，保持其业务位置；collection反馈仍外置。既有列表示例不注册新路由。按R4保留商品/内容纵向模块、主题快照、导航实体和订单详情。
**Test scenarios:**

- Users/Invitations切换保持各自查询/分页、权限、邀请及Drawer状态。
- Audit First/Previous/Next、重启cursor及读取重试保持。
- 导出摘要空/有内容、下载与collection交接反馈布局正确。
- 8个标准消费者仍保留locale、版本、库存、IAM与发布合同。
- Covers AE4. 图库记不适用，普通列表验证仍完整记录。

**Verification:** Admin局部L3，不跑Shoppp全产品回归或改主计划；聚焦unit、实际Browser与类型/必要构建按本地规范完成。

### U6. Adapt Sentry and preserve provenance

**Goal:** 在真实5个列表消费者采用布局，同时保持来源重建与独立安全区域。
**Requirements:** R2–R11。
**Dependencies:** U1本仓安全状态前图、U2固定来源。
**Files:** web/src/shared/template-kit/recipes/standard-list-page-recipe.tsx；web/src/pages/admin/accounts/AdminAccountsPage.tsx、admin/projects/AdminProjectsPage.tsx、projects/access/ProjectAccessPage.tsx、projects/dsns/ProjectDsnsPage.tsx；tests/unit/web-template-kit-contract.test.ts及frontend-template/management/investigation-fidelity.test.ts；tests/e2e/foundation.spec.ts、management.spec.ts；docs/architecture/frontend-foundation.md、card-layout-adoption.md；third_party/codex-admin-quick-start/<newQuickStartSha>/manifest.json、sources、adaptations；实际pin/checker/visual绑定及其既有测试。
**Approach:**

1. 按KTD5从不可变底座blob建立新来源包，保持历史包原字节；保留未变目的地并核对每个适配hash。
2. recipe仅改变外壳，使用本地theme token和Typography.Text；cursor、session、i18n保持。
3. 四管理页的安全/恢复内容移至外部slot并按原完整条件返回null；不改handlers、operationId、显式重试或copy-once owner。
4. 文档分别登记source pin、布局能力和5消费者结果；说明有界截图与正式visual/candidate批准的区别。

**Test scenarios:**

- Covers AE3. 四管理页idle没有空摘要；reauth/feedback/credential状态仍在Card外。
- 明确认证不自动重放；已成功写后的刷新失败只读取重试；unknown结果使用同一operationId与原恢复动作。
- Issues可逆cursor及管理页append cursor、URL/locale和固定操作列保留。
- 所有adopted目的地从新pristine+local patch重建；历史包hash不变，无放宽checker。
- 安全样例before/after一致，light/dark线条与状态可读；不包含真实一次性凭据。

**Verification:** Sentry L3实际consumer Browser、unit、完整typecheck、其必需build及全部来源重建。build:web不含完整typecheck，二者不互相替代；不自动申报L4/发布/人工视觉通过。

### U7. Verify the gmxgy source adoption

**Goal:** 核实既有单Card实施及来源证据，不反向覆盖本地扩展。
**Requirements:** R2–R11。
**Dependencies:** U1来源清单。
**Files:** docs/ai/card-layout-adoption.md及现有shared-capability-sync.md；已有规范两处、标准recipe/测试、商品编辑/测试仅在发现本任务缺口时增量修改；原.artifacts/verification/2026-10-14-standard-list-card/与2026-10-14-mall-product-card/。
**Approach:** 核对61直接业务文件及复用页基类映射、query/summary/drawer边界，复用内容身份相同的已完成证据。商品编辑既有修改与规范当前工作树归属明确，不清仓、不与其他项目实现整文件互换。
**Test scenarios:** 内容未变时不重复已等价通过的门禁；出现本任务新差异时按实际闭包追加验证。商品图复用历史身份；实时预览、吸顶和重置的既有28项与真实浏览器报告保持实际范围。
**Verification:** 文档L0；若产生新的共享/页面差异，按本地规范重新选择L1–L3，只验证受影响版本。不得把2026-10-14截图标作新采集。

### U8. Reconcile adoption and deliver comparisons

**Goal:** 交付每项目准确的两类验证结果和前后图库。
**Requirements:** R7–R11。
**Dependencies:** U2–U7各自完成或留下具体限制。
**Files:** 底座docs/ai/shared-capability-sync.md、downstream-capability-audit.md；各仓本地card-layout-adoption.md；gmxgy-admin-new的.artifacts/screenshots/2026-10-15-card-layout-sync/comparisons.md。
**Approach:** 能力记录和消费清单逐项对应；索引链接各仓原图，不复制凭据或把来源计数并入目标。对无适用图项目保留明确行，限制保留passed/failed/blocked/not-run的实际含义。
**Test expectation:** none — 汇总证据，不重跑未变的门禁。
**Verification:** 每个项目均有能力、页面、例外/限制及图库结论；所有图可读、成对、身份可追溯且Git忽略，所有新增代码属于本任务，无废弃尝试残留。

---

## Verification Contract

| Scope             | Level                   | Required proof                                                                                               |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| 规范、计划和记录  | L0                      | 差异/链接/YAML与本地规则一致，无重复权威条款                                                                 |
| quick-start       | L3                      | recipe、table-query、save-refresh相关RSTest；现有table Browser；最后一次build:test含完整类型检查             |
| fzzx              | L3                      | 17消费者所属实际suites及student/s5-arrangement；目标真实浏览器与本地typecheck或等价build                     |
| monitoring        | L3                      | recipe、expert/hospital、indicator及可归属account闭包；指标Browser与本地类型门禁                             |
| Shoppp Admin      | L3                      | Admin相关RSTest及Users/Audit/报告等实际Browser；Admin本地类型门禁或必要build:test                            |
| Sentry web        | L3                      | 目标Vitest、built UI-contract Playwright、完整typecheck和build、frontend-foundation及template-fidelity全重建 |
| gmxgy既有等价范围 | L0 / unchanged evidence | 核对先前门禁与相关内容身份；新增runtime差异再按实际级别验证                                                  |

执行使用现有Bun scripts与真实测试路径；每仓证据记录实际命令、配置、代码版本和结果。
一般仓build:test包含typecheck，不重复独立检查；Sentry build不覆盖完整类型检查。
只有消费闭包无法界定、公共行为变化、实际跨模块失败或本地固定门禁要求时扩大验证；未通过的必要门禁不记verified。
截图不触发全站逐页截图或来源项目重测；各仓只启动自己需要的loopback服务，保持其他项目进程。

---

## Definition of Done

- R1–R11均有对应实施/验证证据或准确的具体限制；必要门禁未完成时不宣称整体采用完成。
- 底座不可变来源只包含本轮批准差量，旧计划和各仓既有WIP不纳入。
- 消费页盘点覆盖真实入口及复用封装，每页分类有依据；独立模块、特殊布局和原交互保持。
- 六个仓库分别报告共享能力与页面采用；Sentry来源重建和历史包校验独立通过。
- 图库符合Screenshot Contract，普通查询列表被排除，无适用图项目可见，历史与新采明确区分。
- 未留下临时组件、配置、兼容包装、失效选择器或废弃尝试；截图和临时产物均未提交。

---

## Sources

- gmxgy-admin-new :: docs/ai/ai-rules.md、page-guardrail-recipes.md；src/shared/template-kit/recipes/standard-list-page-recipe.tsx与.test.tsx；共享列表来源提交94e2d73。
- codex-admin-quick-start :: docs/ai/shared-capability-sync.md、downstream-capability-audit.md、form-standard-adoption.md；本地recipe/spec及table-query示例。
- fzzx-admin :: src/pages/development-center/student-management/student-list-page.tsx；exam-management/exam/arrangement/exam-arrangement-page.tsx；本地recipe/spec及s5-exam-pages测试。
- monitoring-admin-for-tcm-hospitals :: src/pages/indicator/indicator-list-page.tsx与test/Browser；e2e/indicator-library-readonly.spec.ts。
- shoppp :: apps/admin/AGENTS.md、docs/ai/page-recipes.yaml；Users/Audit、order-report、theme-editor及本地recipe。
- sentry-lite :: docs/architecture/frontend-foundation.md、form-standard-adoption.md、docs/testing-standards.md；active manifest、check-template-fidelity及management Browser合同。

## Execution checkpoint — 2026-10-15

| Unit | Actual outcome                                                                                | Evidence                                                                                                   |
| ---- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| U1   | 六仓基线、WIP归属、消费者与适用前图已固定                                                     | 规划盘点、各仓采用记录与截图 metadata；未创建 worktree                                                     |
| U2   | 底座布局、规则、metadata及示例回归完成；运行时来源 `4369688c2bf2190043c12ba5a6888c39170969fe` | 3 suites/24 unit、1 Browser、含完整类型检查的 build:test 通过                                              |
| U3   | 17个标准消费者及自定义排考采用；学员/排考关联工作区适配完成                                   | 14 suites/296互异unit分段通过、2 suites/5 Browser、build:test通过；原有一条 recipe lint提示基线隔离        |
| U4   | 3个标准消费者及指标工作区采用；原账号/认证WIP保留                                             | 15 suites/186互异unit与4 suites/16 Browser分段通过、build:test通过；账号证据属于混合工作树，定位hunk不提交 |
| U5   | Admin 8个标准消费者及Users/Audit本地壳采用                                                    | 11 suites/120 unit、5 suites/10 Browser、build:test通过；Collection未改格式提示保留                        |
| U6   | 5消费者采用、4安全/恢复区外置及新不可变来源包完成                                             | 4 suites/105 unit、50互异built Browser分段通过，完整typecheck/build与来源门禁通过；历史364文件原字节保留   |
| U7   | 来源已实现范围核实完成，本轮只补记录                                                          | L0；未改recipe/原规范/商品WIP，沿用对应版本的历史491 unit、28商品回归及真实浏览器证据                      |
| U8   | 六份本地采用记录与6组/12张前后图库完成；有界代码复核无必修发现，各目标显式路径本地提交完成    | 原图hash、成对状态、Git忽略与采用记录本地链接检查通过；普通查询列表排除；最终矩阵按L0核对                  |

测试中实际出现的超时、定位错误及既有格式/lint提示均在本地采用记录保留，表中的分段通过不表示初次命令全绿。未增加依赖、容器开关或公共状态机制；无需修改已确认的布局决策。最终采用提交及共享能力/消费页的独立验证结论登记于 `docs/ai/downstream-capability-audit.md`。
