---
title: Quick Start Capability Backflow and Downstream Audit - Plan
type: refactor
date: 2026-09-16
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# Quick Start Capability Backflow and Downstream Audit - Plan

## Goal Capsule

- **Objective:** 后续从 quick-start 创建或升级的管理后台能够复用已验证的列表操作布局和 PDF 恢复能力，同时只在真实业务命中时采用目录批量上传与聚合编辑器并发经验。
- **Means:** 先在 quick-start 本地完成两项运行时回流和两项候选规则登记，再以冻结的新 quick-start revision 对既有衍生项目执行 changed-only 只读审计（KTD1-KTD8）。
- **Authority:** 用户已确认的两阶段决策 > `AGENTS.md` 与项目记忆 > `docs/ai/README.md` 和 `docs/ai/shared-capability-sync.md` > 本计划。
- **Execution profile:** 阶段 1 采用 L3 共享能力验证；候选规则和阶段 2 只读审计采用 L0。若消费者闭包无法界定、依赖或构建链发生变化，或任务升级为发布收口，则整体升级 L4。
- **Stop conditions:** 阶段 1 不得覆盖当前未提交文档；没有验证通过且可解析的不可变 quick-start revision 时不得开始正式下游增量审计；任一来源能力需要复制业务 endpoint、权限、菜单、品牌或领域状态机时停止该项回流。
- **Tail ownership:** 实现者负责 quick-start 代码、测试、规则、审计合同和审计结论。创建本地提交、推送、PR 以及任何衍生仓代码修改均需另行授权。

---

## Product Contract

### Summary

本计划先把两个来源项目最近形成的稳定通用能力适配回 quick-start：操作列使用 280px 上限内的静态单行或连续双行布局，PDF 使用 PDF.js、浏览器原生预览和下载三级恢复，并以 source/session 隔离迟到事件。

目录批量上传和聚合嵌套编辑器并发保护只进入独立候选段，不创建无消费者组件，也不占用当前能力状态。quick-start 阶段完成并冻结新 revision 后，既有衍生项目只做增量差异审计；需要修改的项目进入各自后续计划。

### Problem Frame

quick-start 当前能力基线停在 2026-09-02 至 2026-09-03。`gmxgy-admin-new` 和 `fzzx-admin` 在 2026-09-11 至 2026-09-15 又形成了操作列双行布局、PDF 回退会话隔离、目录批量上传和整包保存并发保护等增量。

其中前两项已有 quick-start 对应共享组件和真实模板消费者，适合升级本地合同；后两项没有本地消费者，若直接抽组件会违反“无消费者不提前抽象”的既有准入规则。既有衍生项目也不会自动获得 quick-start 更新，需要一个以旧、新 revision 为边界的可复现审计过程。

### Key Decisions

- **先稳定 quick-start，再审计既有衍生项目。** (session-settled: user-approved — chosen over 在同一批次并行修改所有仓库: 共享接口先稳定可以避免多仓重复返工。) Governs R1-R4, R21-R26.
- **操作列和 PDF 进入运行时共享实现，目录上传和聚合并发只进入候选规则。** (session-settled: user-approved — chosen over 四项都抽成共享组件: 后两项在 quick-start 没有真实消费者。) Governs R5-R20.
- **阶段 2 只产出审计结论，不批量修改衍生仓库。** (session-settled: user-approved — chosen over 在本计划内完成所有下游迁移: 每个衍生项目拥有独立 adapter、权限和业务状态机。) Governs R21-R26.

### Requirements

**基线与治理**

- R1. 阶段 1 必须以 quick-start 当前 `HEAD=5b732ffd17fac02cd10088ba0a1b5ff456e819a7` 和实施时重新冻结的 dirty allowlist 为起点，保留全部既有未提交内容。
- R2. 重叠文档必须逐 hunk 增量合并，不得 reset、stash、整文件覆盖或把既有 WIP 记成本计划产物。
- R3. 所有回流代码、adapter、测试和文档必须归 quick-start 本地所有，不得跨仓 import、软链接、相邻目录运行时读取或新增私有共享包。
- R4. 来源 revision 只作为证据；阶段 1 的本地状态只有在实现和对应验证通过后才能登记为 `verified`。

**操作列布局**

- R5. 标准列表必须按全部可达有序动作组合和当前 density 静态计算布局；最终宽度不超过 280px 时保持单行，超过时采用稳定连续双行切分。
- R6. 双行切分必须保持动作顺序，最小化两行中较宽一行；存在相同最优值时选择更早切点，divider 只出现在同一行的相邻动作之间。
- R7. 每个标准 action 必须声明稳定 `key` 和 `contentWidth`；动态文案按最长可达值声明，自定义 `render` 按不可拆分原子项声明。
- R8. `ListRowActions` 必须先过滤不可见动作，再在页面预算内决定当前记录的一行或两行；隐藏动作后的短记录允许自然恢复单行。
- R9. 两行仍超过 280px 时静态审计必须失败；运行时不得通过裁剪、隐藏、重排或“更多”菜单伪装合规。
- R10. quick-start 特有的 `appBasePath`、confirm、danger、disabled、link 和 custom render 合同必须保持兼容，Standard recipe 的列宽、layout metadata 和 `scroll.x` 必须随 density 同步更新。

**PDF 回退与会话隔离**

- R11. PDF 预览必须按 `PDF.js → native iframe → download` 降级，并在 native 阶段始终保留显式下载恢复入口。
- R12. PDF fallback 的 state 和 event 必须绑定规范化 source identity 与 preview session；换源、A→B→A、受控关闭和同源重开都必须创建新会话。
- R13. PDF.js 模块加载、Document 加载、render boundary、native fetch、Blob/object URL 和 iframe 初始化的可观测失败必须进入正确的下一阶段。
- R14. native iframe 初始 JSX 不得携带 `src`；同一个 layout effect 必须先注册 error listener，再赋值 `src`，并对称清理 listener。
- R15. 关闭、换源和卸载必须 abort 旧 fetch、revoke object URL，并忽略旧 PDF.js、native promise 或 iframe callback；StrictMode 重放不得产生重复 transition 或反馈。
- R16. iframe `load/error` 不得被描述为能证明浏览器实际绘制 PDF；不得自行增加超时判失败，图片、视频、unknown、下载、`modalStyles` 和 UploadFormItem 接入必须保持原合同。

**候选经验**

- R17. `directory-batch-upload` 必须作为未进入当前状态表的候选记录目录批次所有权、relative path、分层校验、generation/request 隔离、受限并发和 success/partial/unknown 终态。
- R18. `aggregate-nested-editor-concurrency` 必须作为未进入当前状态表的候选记录 server baseline 与 working state 分离、父宿主唯一 owner、目标冲突预检、同步保存锁、目标级合并和 unknown 禁盲重放。
- R19. 两项候选必须注明 `local consumer = none`、来源证据等级、业务排除项和晋升门槛，不得进入组件目录或标记为本地 `verified`。
- R20. 论文文件名、Excel 列、身份字段、课程章节、endpoint、payload、权限和领域状态必须保留在来源或 exclusions 中，不得成为 quick-start 默认合同。

**衍生项目传播与审计**

- R21. 新建衍生项目必须在实例化清单中记录采用的 quick-start revision；采用本计划完成后的基线时无需执行历史增量审计。
- R22. 正式阶段 2 必须同时冻结旧 quick-start baseline、新 quick-start revision、目标 branch/HEAD、scope、dirty state 和派生身份依据。
- R23. 每个目标只比较其已采用 baseline 到新 quick-start revision 的能力增量，并按本地消费者、adapter、排除项和验证证据判定。
- R24. 审计结果限定为 `已等价`、`候选适用`、`不适用` 或 `需单独计划`；目标路径、旧 baseline 或证据无法解析时必须使用 `需单独计划`，不得退化为相似度猜测。
- R25. 目标 dirty 但不与能力路径重叠时可审计 committed HEAD 并排除 WIP；dirty 与目标能力重叠时不得给出 `已等价` 或 `不适用`。
- R26. 阶段 2 只更新 quick-start 的审计记录，不写入目标仓；任一需要适配的目标必须另建分仓计划并重新选择验证等级。
- R27. 冻结新 quick-start revision 前必须保存基线 dirty patch 的路径和内容指纹，并证明旧基线到新 revision 的差量只包含本计划拥有的改动；无法分离既有 WIP 时不得开始阶段 2。

### Acceptance Examples

- AE1. Covers R5-R10. `large` 下单行内容宽度 248px 保持 280px 单行，249px 进入 wrapped；隐藏部分动作后当前记录可回到单行且换行边界没有 divider。
- AE2. Covers R7-R10. 模板页保留 `appBasePath` 链接处理和原有 confirm/custom render 行为，density 跨阈值时 layout、列宽及 `scroll.x` 同步改变。
- AE3. Covers R9. 任一可达组合在最佳双行切分后仍超过 280px 时 strict 审计失败，页面不会静默裁剪或折叠动作。
- AE4. Covers R11-R16. PDF source A 进入 native 后切到 B 再回 A，每个会话从 PDF.js 开始；旧会话的延迟错误不会让新会话降级。
- AE5. Covers R13-R16. native iframe 初始化出现同步可观测 error 时进入 download；仅收到 iframe load 不被记录为“PDF 已成功绘制”。
- AE6. Covers R17-R20. 读者不能从能力台账或组件目录误认为 quick-start 已实现目录批量上传或聚合嵌套编辑器。
- AE7. Covers R22-R25. 某目标缺少可解析的旧 quick-start revision 时，矩阵结果是 `需单独计划：旧基线缺失`，而不是对当前文件做猜测性全量比较。
- AE8. Covers R25-R26. 某目标的 dirty diff 与 PDF 文件重叠时，审计保存冲突证据并停止该能力结论，不修改目标仓。
- AE9. Covers R27. 新 quick-start commit 意外包含实施前已有的迁移文档 WIP 时，纯净差量门禁失败且不生成任何下游采用结论。

### Scope Boundaries

#### Included

- quick-start 本地操作列 layout calculator、`ListRowActions`、Standard/Modal recipe 兼容、模板消费页和表宽审计。
- quick-start 本地 PDF fallback reducer、lazy loader/error boundary、native iframe、会话隔离和 FilePreview 回归。
- 两项运行时能力的组件目录与规则投影，以及两项候选能力的 ledger、迁移错误模式和适用规则登记。
- 实例化 revision 记录与下游审计合同。
- 对可访问且身份可验证的既有衍生项目执行 changed-only 只读审计。

#### Deferred to Follow-Up Work

- 每个审计结果为 `需单独计划` 的衍生项目适配。
- 首个真实目录上传或聚合嵌套编辑器消费者的业务实现、adapter、测试和能力晋升。
- 后端 version、ETag、条件写或目标级 API 等严格并发能力。

#### Excluded

- 批量修改、提交或推送衍生项目。
- 新建跨仓共享包、自动同步工具或脚手架生成器。
- PDF.js、React-PDF、Ant Design 或构建依赖升级。
- 菜单、路由、权限、业务 API、品牌、i18n 和领域状态机迁移。
- 把 iframe 生命周期事件包装成可靠的 PDF 绘制成功探测。

---

## Planning Contract

### Business Classification

- **Domain:** quick-start 共享基础设施与跨项目能力治理，不属于具体业务域。
- **Recipe:** `StandardListPageRecipe` 负责操作列布局；`FilePreview` 是独立共享组件，不套页面 recipe。
- **Page module split:** 筛选、内容、反馈和权限模块均保持现状；本计划只改变模板内容区的操作布局和预览恢复边界。
- **Form type:** 不涉及 basic、step 或 advanced 表单选型。
- **Reuse:** 复用 `ListRowActions`、`StandardListPageRecipe`、`ModalListPageRecipe`、`FilePreview`、download contract、table-width audit、shared capability ledger 和 scaffold checklist，不新增平行体系。

### Key Technical Decisions

- KTD1. **操作列采用“静态页面预算 + 行级可见动作布局”。** 页面枚举可达组合决定模式和列宽，组件只对当前记录过滤后的动作分行；不使用 DOM 动态测宽。Implements R5-R10.
- KTD2. **保留旧 resolver 出口，但标准 recipe 迁移到完整 layout result。** 兼容非标准调用，标准链路统一取得 mode、row budget、column width 和 unsupported 结果。Implements R5, R9-R10.
- KTD3. **Standard recipe 强制新合同，Modal recipe 只保持兼容。** 当前模板页是唯一生产示例；浏览器 synthetic fixture 负责证明超过阈值、虚拟滚动和固定右列。Implements R5-R10.
- KTD4. **PDF 使用独立纯 reducer 和 keyed PDF 子树。** reducer 拒绝旧 source/session event，父级通过 `previewKey + previewSession` 重建 PDF 会话；不把 PDF fallback 混入通用 renderer error state。Implements R11-R16.
- KTD5. **native 只对可观测失败降级。** fetch、Blob/object URL、初始化时 error 可进入 download；iframe load 不作为绘制成功证明，也不设置推测性超时。Implements R13-R16.
- KTD6. **候选经验独立于当前状态表。** 候选段不使用 `source/adapting/verified/project-only` 状态，逐项标记 implementation-tested、implementation-untested 或 plan-only 证据；这样既保留未来准入价值，也不改变 `source=来源已验证` 的现有语义。Implements R17-R20.
- KTD7. **下游审计使用 immutable revision delta。** (session-settled: user-approved — chosen over 在 quick-start 工作树未冻结时直接比对所有下游: 可复现 revision 能区分共享增量与本地漂移。) 阶段 1 验证通过后仍需用户授权本地提交；冻结前还要证明 old→new revision 只含本计划拥有的差量。没有新 SHA 或无法分离既有 WIP 时阶段 2 停止。Implements R21-R27.
- KTD8. **审计合同留在 quick-start，结果按目标分行。** 审计文档保存 project identity、refs、consumer、adapter、dirty overlap、evidence level、recommendation 和 risk；不写目标仓。Implements R22-R26.

### High-Level Technical Design

```mermaid
flowchart TB
  P[Reachable action combinations] --> L[Action layout calculator]
  D[Table density] --> L
  L --> C[Column width and scroll delta]
  L --> B[Single or wrapped row budget]
  V[Current row visible actions] --> A[ListRowActions]
  B --> A
  A --> R[One or two natural-height rows]
  Q[Static audit] --> P
  Q --> C
```

```mermaid
stateDiagram-v2
  [*] --> PdfJs
  PdfJs --> Native: observable renderer or module failure
  PdfJs --> PdfJs: rendered
  Native --> Download: observable fetch, Blob, URL, or iframe init failure
  Native --> Native: iframe lifecycle only; download remains available
  PdfJs --> Closed: close, source change, or unmount
  Native --> Closed: abort and revoke
  Download --> Closed: close or source change
  Closed --> PdfJs: new source or preview session
```

```mermaid
flowchart TB
  I[Freeze quick-start old baseline and dirty allowlist] --> Q[Implement and verify quick-start]
  Q --> G{Local commit authorized and new SHA frozen?}
  G -->|No| M[Deliver audit contract only and stop]
  G -->|Yes| F[Freeze each target identity and adopted baseline]
  F --> A[Changed-only read audit]
  A --> E[已等价]
  A --> C[候选适用]
  A --> N[不适用]
  A --> S[需单独计划]
```

### Sequencing

1. 冻结 quick-start 基线、reverse consumers、dirty allowlist 和来源 revision。
2. 先完成操作列纯函数与共享组件，再接 Standard recipe、模板和静态审计。
3. 完成 PDF reducer、renderer 错误传播、native fallback 和 keyed session 隔离。
4. 运行 L3 门禁后更新规则、组件目录、候选能力和审计合同。
5. 获得本地提交授权并冻结新 quick-start SHA；未获授权则在阶段 1 停止。
6. 对既有衍生项目执行 L0 只读增量审计，只产出矩阵和后续建议。

### Risks and Dependencies

| Risk | Impact | Mitigation |
| --- | --- | --- |
| 当前 8 个 dirty 文档与计划目标重叠 | 覆盖用户 WIP 或错误归属改动 | 实施前冻结完整 allowlist；重叠文件逐 hunk 合并并在交付中单列既有与新增内容 |
| 自定义 action 宽度声明失真 | AST 自洽但实际仍溢出 | 静态文本按统一口径校准；动态文案和 custom render 进入 Browser fixture |
| 虚拟表格不支持自然单双行高度 | 快速滚动、固定右列或 hover 错位 | Browser Mode 预检作为 recipe 迁移门禁；失败时停止而不是固定双行高度 |
| iframe 事件被误当作 PDF 绘制证明 | 假成功或错误超时降级 | 只处理可观测失败，native 阶段始终保留下载 |
| PDF 迟到事件污染新预览 | 新文件无故降级或 URL 泄漏 | keyed session、event identity、AbortController 和 object URL 对称清理 |
| 候选记录混入当前状态表或 component catalog | 后续项目误用未验证抽象 | 使用独立候选段并记录 `local consumer = none`，只进入 ledger 和错误模式 |
| 没有新 quick-start commit SHA 或 revision 混入既有 WIP | 下游 delta 不可复现或传播无关改动 | 阶段 2 硬门禁；冻结前核对基线 patch 指纹和 old→new 纯净差量 |
| 目标旧 baseline 或派生身份缺失 | changed-only 分母不成立 | 结果降级为 `需单独计划`，不改做文件相似度审计 |

### Sources and Research

- quick-start incumbent：`src/shared/components/list-row-actions.tsx`、`src/shared/template-kit/list/resolve-action-column-width.ts`、`src/shared/components/file-preview.tsx`、`src/test/table-width-audit.ts`。
- 操作列来源：`gmxgy-admin-new@94e7c0e` 与 `fzzx-admin@d4b913c` 的同名 resolver、组件、审计和规则。
- PDF 来源：`fzzx-admin@5e59b06` 的三级 fallback，以及 `gmxgy-admin-new@ce5aea2..8993788` 的 iframe 初始化和会话隔离增量。
- 候选来源：`gmxgy-admin-new :: docs/plans/2026-09-15-1758-docs-directory-batch-upload-contract-plan.md`、`fzzx-admin :: docs/plans/2026-09-15-1758-docs-aggregate-editor-concurrency-contract-plan.md`；两份候选文档为来源工作树证据，不伪装成已提交 SHA。
- 下游先例：`gmxgy-admin-new :: docs/plans/2026-09-02-1206-refactor-derived-admin-capability-audit-plan.md` 与 `docs/plans/2026-09-02-1449-refactor-post-promotion-downstream-incremental-review-plan.md`。
- 平台边界：[Ant Design Table](https://ant.design/components/table/)、[Ant Design Upload](https://ant.design/components/upload/)、[MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe)、[MDN webkitRelativePath](https://developer.mozilla.org/en-US/docs/Web/API/File/webkitRelativePath)。

---

## Implementation Units

### U1. Add the bounded action layout contract

- **Goal:** 建立 280px 阈值、density padding、稳定连续双行切分和 unsupported 结果的共享纯函数，并让 `ListRowActions` 渲染当前记录的一或两行。
- **Requirements:** R5-R10; KTD1-KTD2.
- **Dependencies:** None.
- **Files:** `src/shared/template-kit/list/resolve-action-column-width.ts`, `src/shared/template-kit/list/resolve-action-column-width.test.ts`, `src/shared/template-kit/list/resolve-action-column-layout.test.ts`, `src/shared/template-kit/list/index.ts`, `src/shared/components/list-row-actions.tsx`, `src/shared/components/list-row-actions.test.tsx`, `src/shared/components/list-row-actions.browser.test.tsx`.
- **Approach:** 适配来源纯算法但保留 quick-start 兼容出口；为标准 action 增加 `contentWidth`，为组件增加 layout metadata。单行继续使用现有 flat DOM，wrapped 模式才创建两个行组；保留 `appBasePath` 和现有动作行为。
- **Execution note:** 先用纯函数和组件测试固定阈值、tie-break、visible 过滤及兼容行为，再改实现。
- **Test scenarios:**
  1. `large` 的 248/249px 和 `middle/small` 的 264/265px 分别跨过单行阈值。
  2. 空动作、单动作、多组合、同值较早切点和两行仍超限返回确定结果。
  3. 隐藏动作后 wrapped 页面中的当前记录恢复单行，且换行边界没有 divider。
  4. confirm、disabled、link、custom render 和 `appBasePath` 在第二行与旧单行调用中保持行为。
  5. Browser Mode 中虚拟 Table 使用数值双轴 scroll、fixed-right 操作列和混合单双行数据，快速滚动、横向滚动及 light/dark 均无重叠或裁切。
- **Verification:** 纯函数和组件测试证明所有布局分支；真实浏览器预检通过后才能进入 U2。

### U2. Connect the standard recipe, template, and width audit

- **Goal:** 让 Standard recipe、模板消费页和静态审计消费同一 layout result，同时保持 Modal recipe 与非标准调用兼容。
- **Requirements:** R5-R10; KTD2-KTD3.
- **Dependencies:** U1.
- **Files:** `src/shared/template-kit/specs/standard-list-page-spec.ts`, `src/shared/template-kit/recipes/standard-list-page-recipe.tsx`, `src/shared/template-kit/recipes/standard-list-page-recipe.test.tsx`, `src/shared/template-kit/recipes/modal-list-page-recipe.tsx`, `src/shared/template-kit/recipes/modal-list-page-recipe.test.tsx`, `src/pages/templates/list/table-query-page.tsx`, `src/pages/templates/list/table-query-page.test.tsx`, `src/test/table-width-audit.ts`, `src/test/table-width-audit.test.ts`.
- **Approach:** `buildColumns` helper 暴露完整 layout resolver；Standard recipe 在 column discovery 和正式构建时提供无副作用 helper，Modal recipe 提供兼容 helper。模板页使用具名 action width map 和 reachable combinations，审计检查 key 覆盖、layout metadata、unsupported 结果与 `scroll.x` 差量。
- **Test scenarios:**
  1. density 切换跨过阈值时 mode、row budget、column width 和 `scroll.x` 在同一次列重建中更新。
  2. 模板三个短动作仍保持单行，权限隐藏动作后顺序和链接不变。
  3. 审计接受合法 single/wrapped 标准页，拒绝未知 key、遗漏宽度、两行超限、旧标准 resolver 和不足的 `scroll.x`。
  4. Modal recipe 继续使用 middle density 和兼容单行调用，不被误判为标准页迁移完成。
- **Verification:** 当前唯一生产模板消费者和 synthetic 跨阈值 fixture 均通过，strict 审计只约束计划内标准链路。

### U3. Establish the PDF fallback state machine

- **Goal:** 建立 source/session 绑定的三级 PDF fallback，并把 PDF 加载与渲染错误统一传入状态机。
- **Requirements:** R11-R13, R16; KTD4-KTD5.
- **Dependencies:** None.
- **Files:** `src/shared/components/pdf-preview-fallback.ts`, `src/shared/components/pdf-preview-fallback.test.ts`, `src/shared/components/file-preview-pdf-content.tsx`, `src/shared/components/file-preview-pdf-load-error.test.tsx`, `src/shared/components/file-preview.tsx`, `src/shared/components/file-preview.test.tsx`.
- **Approach:** 新增纯 reducer，renderer 为 PDF.js、native 或 download；event 携带 source/session 并拒绝陈旧或重复错误。PDF 内容组件向父级报告 `Document.onLoadError`，lazy loader/module rejection 和 error boundary 也进入同一状态机。
- **Execution note:** 先写 reducer transition 和 lazy/module/render failure 测试，再连接 FilePreview。
- **Test scenarios:**
  1. PDF.js 加载成功保持 PDF.js；module rejection、Document load error 和 render throw 只触发一次 native transition。
  2. 浏览器不支持 native 时 PDF.js 失败直接进入 download。
  3. 旧 source/session 和重复 failure event 不改变当前 renderer。
  4. 图片、视频、unknown 和现有下载错误继续走原有 renderer contract。
- **Verification:** 纯 reducer覆盖完整 transition，FilePreview 单元测试证明错误来源均进入同一 PDF 状态机。

### U4. Isolate native PDF resources and preview sessions

- **Goal:** 让每次 PDF 打开拥有独立状态与资源生命周期，并使 native 初始化的可观测失败能够可靠降级。
- **Requirements:** R11-R16; KTD4-KTD5.
- **Dependencies:** U3.
- **Files:** `src/shared/components/file-preview.tsx`, `src/shared/components/file-preview.test.tsx`, `src/shared/components/file-preview-pdf-load-error.test.tsx`, `src/shared/components/file-preview.browser.test.tsx`, `src/shared/components/upload-form-item.test.tsx`, `src/shared/components/upload-form-item.browser.test.tsx`.
- **Approach:** PDF 专属 keyed 子树拥有 reducer、handlers、loader、error boundary 和 native frame。native fetch 使用 AbortController，Blob URL 对称 revoke；iframe 在 layout effect 中先监听后赋 `src`。受控关闭也递增 session，使同源重开不复用旧状态。
- **Test scenarios:**
  1. source A→B→A 和同 source close→open 每次都从 PDF.js 开始。
  2. 旧 PDF.js error、延迟 native fetch resolve/reject 和 iframe error 不影响新会话。
  3. iframe `src` setter 同步触发 error 时 listener 已存在并进入 download。
  4. controlled close、source change 和 unmount 会 abort fetch、移除 listener 并 revoke object URL。
  5. StrictMode effect replay 后只有一个有效 listener、一次 transition 和一次用户反馈。
  6. UploadFormItem 打开的 PDF、图片、视频、unknown、download 和 `modalStyles` 保持原结果。
- **Verification:** FilePreview 与 UploadFormItem 的单元及 Browser Mode 回归通过，测试不以 iframe load 证明 PDF 已绘制。

### U5. Align row-layout rules and evidence

- **Goal:** 让列表规则、目录、测试标准和项目记忆统一投影 U1-U2 已验证的 280px 单行/双行合同。
- **Requirements:** R1-R10.
- **Dependencies:** U1-U2.
- **Files:** `docs/ai/ai-rules.md`, `docs/ai/list-action-guidelines.md`, `docs/ai/list-column-width-rules.md`, `docs/ai/list-migration-rules.md`, `docs/ai/legacy-page-migration-checklist.md`, `docs/ai/legacy-page-migration-error-patterns.md`, `docs/ai/component-catalog.yaml`, `docs/ai/shared-capability-sync.md`, `docs/testing-standards.md`, `.agents/memories/ACTIVE.md`, `.agents/memories/LEARNINGS.md`.
- **Approach:** 删除活动规则中的“标准操作列全部单行”口径，登记 `bounded-row-action-layout` 的本地实现、适配边界和验证证据；当前 dirty 文档只做逐 hunk 增量合并。
- **Test expectation:** none -- 文档和记忆只投影 U1-U2 已验证行为，不新增运行时。
- **Verification:** 定向检索不再出现竞争操作列规则，当前 WIP 中的状态能力、排序持久化和证据分级内容完整保留。

### U8. Align PDF rules and evidence

- **Goal:** 让组件目录和能力台账投影 U3-U4 已验证的 PDF 三级回退与 source/session 隔离合同。
- **Requirements:** R1-R4, R11-R16.
- **Dependencies:** U3-U4.
- **Files:** `docs/ai/component-catalog.yaml`, `docs/ai/shared-capability-sync.md`, `docs/testing-standards.md`.
- **Approach:** 扩展既有 `file-preview` 条目，不新建第二个 PDF 能力；记录 quick-start 本地 adapter、非 PDF exclusions、Browser Mode 和 build 证据。
- **Test expectation:** none -- 文档只投影 U3-U4 已验证行为。
- **Verification:** `file-preview` 记录覆盖三级回退、会话隔离和资源清理，同时不宣称 iframe 事件可证明 PDF 已绘制。

### U9. Register unadmitted candidate experience

- **Goal:** 保存目录批量上传和聚合嵌套编辑器的可复用错误模式，同时保持“本地未实现、来源证据不完整”的真实状态。
- **Requirements:** R1-R4, R17-R20; KTD6.
- **Dependencies:** None.
- **Files:** `docs/ai/shared-capability-sync.md`, `docs/ai/legacy-page-migration-error-patterns.md`.
- **Approach:** 在当前状态表之外新增候选段，记录 `local consumer = none`、适用条件、通用合同、exclusions、证据等级和晋升门槛。目录 unknown 禁重放和聚合 POST unknown 禁重放按真实证据分别标为 implementation-untested 或 plan-only；新增错误模式编号避开当前 WIP 已占用编号。
- **Test expectation:** none -- 候选记录不改变运行时或组件目录。
- **Verification:** 两项候选不携带当前能力状态，不进入组件目录，也没有来源已完整验证或本地 verified 表述。

### U6. Define downstream adoption and audit governance

- **Goal:** 让新建项目记录来源 revision，并为既有项目提供可复现、只读、changed-only 的审计合同。
- **Requirements:** R21-R26; KTD7-KTD8.
- **Dependencies:** U5, U8-U9.
- **Files:** `docs/ai/downstream-capability-audit.md`, `docs/ai/shared-capability-sync.md`, `docs/ai/scaffold-instantiation-checklist.md`, `docs/ai/README.md`.
- **Approach:** 新增审计文档，规定 project identity、old/new quick-start refs、target refs、dirty overlap、capability ID、consumer、adapter/exclusions、evidence level、result 和 risk 字段。实例化清单要求新项目记录来源 revision；ledger 只链接审计合同，不复制完整规则。
- **Test expectation:** none -- 该单元建立治理和记录结构，不改变运行时。
- **Verification:** 新项目路径和既有项目路径清晰分开；旧 baseline 缺失、目标不可访问和 dirty overlap 都有确定降级规则。

### U7. Freeze the new quick-start baseline and audit existing derivatives

- **Goal:** 在不可变 quick-start revision 上产出既有衍生项目的增量采用矩阵，不修改任何目标仓。
- **Requirements:** R21-R27; KTD7-KTD8.
- **Dependencies:** U1-U6, U8-U9，以及用户授权形成 quick-start 本地提交。
- **Files:** `docs/ai/downstream-capability-audit.md`, `docs/ai/shared-capability-sync.md`.
- **Approach:** 先核对基线 dirty patch 指纹与 old→new quick-start 纯净差量，再验证历史审计集合及当前可访问性。当前已知候选为 `gmxgy-admin-new`、`fzzx-admin`、`shoppp/apps/admin`、`sentry-lite/web`；历史 `oooooa/apps/pc` 若仍不可访问则记录 `需单独计划：目标不可访问`。每仓只读冻结 branch、HEAD、dirty state、scope、派生证据和已采用 quick-start revision，再对 old→new quick-start 增量逐能力分类。
- **Test expectation:** none -- 只读跨仓审计和 quick-start 文档记录不改变运行时。
- **Verification:** 每个目标和能力都有可复现 refs、证据路径与四类结果之一；无法建立分母的行明确为 `需单独计划`，目标仓文件保持不变。

---

## Verification Contract

### Level

阶段 1 选择 L3：变更触及两个共享组件、Standard recipe、静态审计和真实浏览器 API，但当前 quick-start reverse-consumer 闭包可由 import/reference 搜索界定。U5-U7 的文档与只读审计采用 L0。若 consumer/suite 无法界定、依赖或构建链改变，或需要发布收口，升级 L4。

### Required Gates

| Gate | Scope | Done signal |
| --- | --- | --- |
| Baseline and ownership | quick-start HEAD、dirty allowlist、基线 patch 指纹、来源 refs | 所有既有 WIP 有归属，重叠文件有逐 hunk 合并记录，old→new revision 只包含本计划增量 |
| Consumer closure | `ListRowActions`、Standard/Modal recipe、FilePreview、UploadFormItem 引用 | 每个生产 consumer 映射到测试 suite；无法界定则升级 L4 |
| Row unit/component | resolver、ListRowActions、recipe、模板页、audit tests | 阈值、组合、分行、兼容、density 和 strict failure 全部通过 |
| Row Browser Mode | `list-row-actions.browser.test.tsx` | 虚拟滚动、fixed-right、混合单双行、快速滚动及 light/dark 通过 |
| Static width QA | `bun run qa:table-widths -- --strict` | 计划内标准消费点的 key、宽度、组合、280px 上限和 `scroll.x` 合规 |
| PDF unit/component | fallback reducer、FilePreview、PDF load error、UploadFormItem tests | 三级回退、A→B→A、同源重开、迟到事件、cleanup 和非 PDF 回归通过 |
| PDF Browser Mode | FilePreview 与 UploadFormItem browser suites | iframe 初始化顺序、受控会话、StrictMode、abort/revoke 和入口集成通过 |
| Build/type gate | `bun run build:test` | lazy PDF chunk、worker 和 TypeScript 构建通过；不再重复单跑 typecheck |
| Docs consistency | U5-U7 目标文档 | diff、格式、交叉引用、状态、来源和 exclusions 一致，无 WIP 覆盖 |
| Downstream read-only audit | 已冻结衍生项目清单 | 每仓 refs 和结果可复现，所有目标仓 `git status` 与审计前一致 |

不默认运行全量 `bun run test`、全量 Browser Mode、Playwright E2E 或 production build。只有 L4 升级条件触发时才执行对应全量门禁，且 build 已包含 `tsc -b` 时不得重复 typecheck。

---

## Definition of Done

### Stage 1 Checkpoint

- U1-U6、U8-U9 完成，操作列、PDF、规则、候选合同和审计机制分别满足 R1-R27 中适用的要求。
- 操作列在 280px 合同内稳定选择单行或连续双行，标准模板、recipe、审计和浏览器行为一致。
- PDF 完成三级回退、source/session 隔离和资源清理，旧事件不能污染当前预览，非 PDF 行为保持不变。
- 目录批量上传和聚合嵌套编辑器只进入独立候选段，没有能力状态、空组件、伪消费者或本地 verified 表述。
- quick-start 当前未提交文档和其他用户改动全部保留，交付说明能区分既有 WIP 与本计划变化。
- 下游审计合同和新项目 revision 记录机制已落地，L3/L0 阶段 1 门禁各执行一次并通过。
- 未获得本地提交授权时，执行在此检查点停止并报告等待授权；不得把阶段 1 检查点称为总计划完成。

### Overall Completion

- 用户已授权形成 quick-start 本地提交，新 SHA 可解析，且基线 patch 指纹与 old→new 差量证明 revision 不包含既有 WIP。
- U7 已在冻结 revision 上完成既有衍生项目矩阵，每一行都满足 R21-R27 的证据和结果合同。
- 所有实验代码、临时测试钩子和废弃路径已清理，没有修改、提交、推送或创建任何衍生仓代码/PR。
- 所选 L3/L0 门禁各执行一次并通过，或既有失败有可复现隔离证据；未触发的 L4 门禁不为“更保险”而扩大执行。
