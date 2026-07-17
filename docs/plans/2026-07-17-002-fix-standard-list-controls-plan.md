---
title: Standard List Controls Alignment - Plan
type: fix
date: 2026-07-17
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# Standard List Controls Alignment - Plan

## Goal Capsule

- **Objective:** 将成熟项目已验证的标准列表控制区合同回流到当前脚手架，使标准列表自动获得一致的搜索动作顺序、刷新文案和条件分隔线。
- **Authority:** 用户确认的交互顺序优先，其次遵守 `docs/ai/ai-rules.md`、现有 Recipe 边界和权限合同。
- **Stop conditions:** 若实现需要改变业务动作权限、请求参数、查询触发或菜单路由，则停止扩展并保留这些行为。
- **Execution profile:** 在共享组件与 `StandardListPageRecipe` 内完成最小改动，先补失败测试，再实现并回归。

## Product Contract

### Summary

标准列表筛选区固定为“搜索设置 → 重置 → 查询”，内容工具栏固定为“可见业务动作 → 条件分隔线 → 刷新 → 密度 → 列设置”。刷新按钮显示图标和“刷新”文本，分隔线只在前方存在最终可见业务动作时出现。

### Problem Frame

当前项目已有搜索设置和列表工具组件，但 `StandardListPageRecipe` 仍使用旧的动作顺序，`ListToolbarActions` 的刷新入口只有图标且不支持条件前置分隔线。文档和测试没有声明完整合同，因此能力同步检查未发现这一差异。

### Requirements

- R1. 标准列表筛选动作按“搜索设置 → 重置 → 查询”渲染，且搜索设置按钮不得提交表单。
- R2. 刷新按钮同时显示刷新图标和“刷新”文本，并保持现有 loading 与 reload 行为。
- R3. 标准列表存在最终可见的创建动作或 `toolbarExtra` 时，在业务动作与刷新工具之间显示一个垂直分隔线。
- R4. 没有可见业务动作时不显示工具栏前置分隔线，包括创建动作因权限不可见的情况。
- R5. 弹窗轻量列表继续保持紧凑合同，不强制接入页面级搜索设置、刷新、密度和列设置。
- R6. 查询触发、分页、状态反馈、权限判断、路由和业务 API 行为保持不变。

### Scope Boundaries

- 不修改菜单、路由、权限键或业务页面状态机。
- 不调整行操作内容和操作列宽度。
- 不为复杂页面增加新的无边界 slot；当前仓库没有绕过 Recipe 直接组合整页工具栏的业务页面。

## Planning Contract

### Key Technical Decisions

- KTD1. 复用 `TemplateListFilterForm.extraActionsPlacement`，由 `StandardListPageRecipe` 显式选择 `before-primary-actions`，不改变通用筛选表单的默认值。
- KTD2. 在 `ListToolbarActions` 增加语义化的 `showLeadingDivider`；`StandardListPageSpec` 要求提供 `toolbarExtra` 时同时声明 `toolbarExtraVisible`，页面层先完成权限与可见性判断，Recipe 不尝试推断 ReactNode 的最终渲染结果。
- KTD3. 组件测试负责刷新文案和分隔线开关，Recipe 测试负责跨组件 DOM 顺序与权限隐藏场景，避免只验证孤立渲染。
- KTD4. 将三项规则登记为同一个 `standard-list-controls` 共享能力，防止后续只同步组件主体而漏掉布局合同。

### Project Rule Mapping

- **Business classification:** `list-query` 域，使用 `list-query-standard / StandardListPageRecipe`。
- **Page modules:** filter 调整搜索动作顺序；content 调整工具栏顺序、刷新文案和 Divider；feedback 与 permission 保持既有逻辑，其中 permission 只输出最终可见性信号。
- **Form decision:** 不涉及表单，`basic / step / advanced` 均不适用；不涉及 readonly 详情复用。
- **Reuse list:** `TemplateListFilterForm`、`ListSearchSettingsDropdown`、`ListToolbarActions`、`StandardListPageSpec`、`StandardListPageRecipe`。
- **File change list:** 修改 U1-U3 列出的组件、spec、Recipe、测试与治理文档；不新增顶层目录，不修改路由、菜单或业务 API。
- **Test plan:** 覆盖搜索设置顺序与非提交行为、刷新图标加文本、业务动作/空动作/权限隐藏/空节点集合的 Divider 分支，并执行全量回归。
- **Risk list:** 权限风险通过显式 `toolbarExtraVisible` 约束；参数和请求状态不变；新增样式只使用既有 Divider 语义 class，保持主题兼容。
- **Mandatory applicability:** 使用标准筛选模板；操作列宽和非法路由参数不在本次行为面；权限分支与查询交互纳入测试。

## Implementation Units

### U1. Lock the shared toolbar contract

- **Goal:** 为刷新文案和条件分隔线建立组件级合同。
- **Requirements:** R2, R3, R4
- **Dependencies:** None
- **Files:** `src/shared/components/list-toolbar-actions.tsx`, `src/shared/components/list-toolbar-actions.test.tsx`
- **Approach:** 先更新现有组件测试并观察旧实现失败，再加入最小 prop 和渲染逻辑；保持密度、列设置和拖拽排序不变。
- **Patterns to follow:** `fzzx-admin` 中同名组件的已验证实现。
- **Test scenarios:** 默认刷新按钮包含“刷新”文本且无前置分隔线；开启分隔线时 Divider 位于刷新按钮之前；既有列设置交互继续通过。
- **Verification:** 聚焦组件测试通过，按钮可访问名称仍为“刷新”。

### U2. Align the standard recipe composition

- **Goal:** 让所有标准列表自动继承筛选动作顺序和条件工具栏分隔线。
- **Requirements:** R1, R3, R4, R6
- **Dependencies:** U1
- **Files:** `src/shared/template-kit/specs/standard-list-page-spec.ts`, `src/shared/template-kit/recipes/standard-list-page-recipe.tsx`, `src/shared/template-kit/recipes/standard-list-page-recipe.test.tsx`
- **Approach:** Recipe 显式设置搜索扩展动作位置，并基于已通过权限判断的创建动作和调用方声明的 `toolbarExtraVisible` 计算前置动作存在性；spec 通过联合类型要求 `toolbarExtra` 与可见性信号成对出现。
- **Patterns to follow:** 当前 Recipe 的 `createActionVisible` 权限判断和 fzzx-admin 的同名 Recipe。
- **Test scenarios:** 搜索设置位于重置和查询之前且点击设置不触发查询；可见创建动作位于 Divider 之前且刷新位于其后；只有声明可见的 `toolbarExtra` 时 Divider 位于该动作和刷新之间；`toolbarExtraVisible=false` 时即使节点为空数组、空 Fragment 或权限包装结果也不显示 Divider；无业务动作或创建动作无权限时不产生 Divider。
- **Verification:** Recipe 聚焦测试覆盖真实组合链路，查询交互既有测试保持通过。

### U3. Codify and register the capability

- **Goal:** 把标准列表控制区合同写入长期规则和共享能力清单。
- **Requirements:** R1, R2, R3, R4, R5, R6
- **Dependencies:** U1, U2
- **Files:** `docs/ai/ai-rules.md`, `docs/ai/page-guardrail-recipes.md`, `docs/ai/list-migration-rules.md`, `docs/ai/component-catalog.yaml`, `docs/ai/shared-capability-sync.md`
- **Approach:** 统一使用 `standard-list-controls` 标识，明确标准页自动继承、复杂整页显式适配、弹窗局部列表排除以及权限后置可见性判断。
- **Test expectation:** none — 文档只固化已由 U1/U2 测试证明的合同。
- **Verification:** 文档描述与组件 API、Recipe 行为一致，没有引入业务接口或权限推导规则。

## Verification Contract

| Gate | Scope | Done signal |
|---|---|---|
| 聚焦测试 | U1, U2 | 工具栏与 Recipe 测试全部通过 |
| 全量测试 | U1, U2 | `bun run test` 全绿 |
| 类型检查 | U1, U2 | `bun run typecheck` 无错误 |
| 代码卫生 | U1-U3 | `git diff --check` 无格式问题，差异只包含计划范围 |

## Definition of Done

- R1-R6 均由共享实现、测试或明确排除规则覆盖。
- 标准 Recipe 使用者无需逐页传入重复配置即可获得新合同。
- 权限隐藏后不残留 Divider，查询请求源和状态机保持不变。
- 聚焦测试、全量测试、类型检查与差异检查通过。
- 没有遗留实验代码、重复实现或未使用 import。
