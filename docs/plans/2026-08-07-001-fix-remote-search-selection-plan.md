---
title: Remote Search Selection Semantics - Plan
type: fix
date: 2026-08-07
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# Remote Search Selection Semantics - Plan

## Goal Capsule

- **Objective:** 修复 `codex-admin-quick-start` 与 `fzzx-admin` 的 `RemoteSearchSelect`，让非空远程搜索只展示当次结果和当前已选项，同时保证受控值能够恢复已知标签。
- **Authority:** 用户确认的跨仓修复范围、两个仓库的 `AGENTS.md`、现有组件行为与测试高于旧计划中“始终合并默认项”的模糊描述。
- **Execution profile:** 两仓分别增量适配，同一行为合同、各自验证；不整文件覆盖，不修改业务页面。
- **Stop conditions:** 若修复需要改变业务接口、权限、路由、菜单或公开组件配置，停止并重新确认范围。
- **Tail ownership:** 完成代码、测试和本地验证；不自动提交或推送。

## Product Contract

### Summary

两个目标仓库统一收窄远程选择器的默认项语义：空关键词加载可保留全部默认候选，非空搜索只保留远程匹配项和当前已选项，已见选项仅用于标签恢复。

### Problem Frame

两个仓库当前在远程搜索替换候选时仍将全部 `defaultOptions` 放在远程结果之前，并关闭本地过滤。大默认列表会遮住远程匹配项，使用户误以为搜索没有回显；现有测试只验证默认项不会丢失，没有区分已选默认项和无关默认项。

### Requirements

- R1. 非空关键词搜索必须以当次远程结果为候选主体，只补入当前已选项，不得混入其他默认项。
- R2. 空关键词首屏、清空重载与按打开加载继续保留全部默认项和远程首屏结果。
- R3. single、multiple、tags、受控 `value` 和非受控 `defaultValue` 都必须正确跟踪当前选中值。
- R4. 父表单切换受控值时，若对应选项曾出现在默认项或远程结果中，必须立即恢复标签而不是显示原始 ID。
- R5. stale request、防抖、分页、失败重试、StrictMode、外部事件组合、外部 loading 与自定义空态不得回退。

### Scope Boundaries

**Included**

- 两仓 `RemoteSearchSelect` 的候选合并、选中值跟踪、已知标签缓存和组件测试。

**Excluded**

- 业务页面、模板字段配置、接口参数、权限、路由、菜单、上传组件和视觉样式。
- 新增公开的 pinned/default 保留开关；当前没有业务证据需要该能力。

## Planning Contract

### Key Technical Decisions

- KTD1. `defaultOptions` 作为初始化和标签恢复来源，不解释为非空搜索时始终可见的固定候选。
- KTD2. 保持 `filterOption: false`，避免浏览器再次过滤服务端已返回的匹配结果。
- KTD3. 组件生命周期内缓存见过的默认项与远程项；所有替换路径都补入当前选中的已知项，空关键词路径再额外保留全部默认项。
- KTD4. 受控 `value` 更新时立即从已知选项缓存补回标签，不等待下一次搜索或分页请求。
- KTD5. 分别适配两仓本地实现：保留 quick-start 的 state 引用稳定性优化，保留 fzzx 的 retry 清理与更完整错误反馈。

### Sequencing

先在 `codex-admin-quick-start` 用失败测试固定合同并完成修复，再将同一语义适配到 `fzzx-admin`；每仓聚焦验证通过后再运行更宽的质量门禁。

## Implementation Units

### U1. Quick-start remote selection contract

- **Goal:** 修复基础模板仓库的共享组件，阻止缺陷继续传播到新页面和下游项目。
- **Requirements:** R1-R5
- **Dependencies:** None
- **Files:** `src/shared/components/remote-search-select.tsx`, `src/shared/components/remote-search-select.test.tsx`
- **Approach:** 先新增无关默认项被移除、受控默认值立即恢复、历史远程项标签恢复三类测试，再增量加入已知选项缓存、选中值同步和关键词感知的替换策略；所有替换路径保留当前已选的已知项，非空搜索期间 `defaultOptions` 更新只更新缓存并补入当前已选项；保留现有引用复用优化和公开泛型默认值。
- **Patterns to follow:** 现有 request-id 隔离、callback ref、分页追加、retry 与 Testing Library 防抖测试模式。
- **Test scenarios:**
  - 已选默认项与无关默认项同时存在时，非空搜索展示远程匹配项和已选项，不展示无关项。
  - 搜索后父组件将受控值切换到另一个默认项，Select 立即显示对应标签。
  - 历史远程项被后续搜索替换后，再次成为受控值时能够恢复标签。
  - 历史远程项成为当前值后清空搜索，仍显示其标签。
  - 非空搜索期间更新 `defaultOptions`，只保留新默认项中的当前已选项，不展示其他无关默认项。
  - multiple 与 tags 设置多个当前值后执行非空搜索，所有已选已知项和远程匹配项可见，无关默认项不可见。
  - 空关键词、清空、分页、stale request 和失败重试既有测试继续通过。
- **Verification:** 聚焦组件测试、类型检查与定向 ESLint 全部通过，用户原有上传组件改动保持不变。

### U2. fzzx remote selection contract

- **Goal:** 在业务项目中同步相同行为，同时保留其现有可靠性增强。
- **Requirements:** R1-R5
- **Dependencies:** U1
- **Files:** `src/shared/components/remote-search-select.tsx`, `src/shared/components/remote-search-select.test.tsx`
- **Approach:** 复用 U1 的行为合同和测试场景，按 fzzx 当前组件结构适配，包括所有替换路径的已选项保留和非空搜索期间 `defaultOptions` 的仅缓存语义；不覆盖其可聚焦重试、成功后 retry 清理、分页耗尽和错误回调更新逻辑。
- **Patterns to follow:** fzzx 现有远程选择器测试中的 retry、clear、pagination 和 callback identity 用例。
- **Test scenarios:** 与 U1 相同，并额外确认失败页重试、清空后的分页恢复和最新错误回调没有退化。
- **Verification:** 聚焦组件测试、类型检查与定向 ESLint全部通过，现有业务调用点无需修改。

### U3. Cross-repository regression verification

- **Goal:** 证明两个仓库行为一致且没有扩大修改范围。
- **Requirements:** R1-R5
- **Dependencies:** U1, U2
- **Files:** 两仓本次修改文件及本计划。
- **Approach:** 分仓运行聚焦测试、类型检查、Lint、全量测试和测试构建；最终核对 diff，确认未修改业务页面及已有脏文件。
- **Test scenarios:** 两仓所有 RemoteSearchSelect 既有测试与新增回归均通过；全量门禁若受既有问题阻塞，记录具体失败并证明与本次 diff 无关。
- **Verification:** 两仓验证结果分别记录，不以另一仓通过替代本仓证据。

## Verification Contract

| Gate | Target | Command | Pass signal |
|---|---|---|---|
| Focused component | 两仓 | `bun run test -- src/shared/components/remote-search-select.test.tsx` | 新旧远程选择器用例全部通过。 |
| Type safety | 两仓 | `bun run typecheck` | 无 TypeScript 错误。 |
| Lint | 两仓 | `bunx eslint src/shared/components/remote-search-select.tsx src/shared/components/remote-search-select.test.tsx` | 无 ESLint 错误。 |
| Full unit | 两仓 | `bun run test` | 全量测试通过，或明确记录与本次无关的既有阻塞。 |
| Build | 两仓 | `bun run build:test` | 测试环境构建成功。 |
| Scope audit | 两仓 | 以实施前状态为基线并按路径核对 `git diff --name-only` | 除 quick-start 已知的上传组件既有改动外，只出现本计划新增的 RemoteSearchSelect 组件、测试与计划文件；既有上传改动保持原样。 |

## Definition of Done

- [x] 两仓非空搜索不再展示无关默认候选。
- [x] 当前已选项在搜索、清空与默认项更新期间保持标签回显。
- [x] 受控值切换到默认项或历史远程项时立即恢复标签。
- [x] 空关键词、清空、分页、重试、multiple/tags 和 stale request 行为无回退。
- [x] 两仓聚焦测试、类型检查和定向 ESLint 通过。
- [x] 两仓全量测试与测试构建通过。
- [x] 没有遗留实验代码，没有修改业务页面或用户既有上传组件改动。
