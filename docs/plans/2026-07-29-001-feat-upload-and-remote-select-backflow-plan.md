---
title: Upload and Remote Select Capability Backflow - Plan
type: feat
date: 2026-07-29
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# Upload and Remote Select Capability Backflow - Plan

## Goal Capsule

- **Objective:** 将 `gmxgy-admin-new` 已验证的上传展示、默认图片压缩和远程搜索增量能力适配回流到 `codex-admin-quick-start` 与 `fzzx-admin`，并补齐脚手架迁移治理入口。
- **Authority:** 用户本轮确认的取舍、两个目标仓库的 `AGENTS.md`、`docs/ai/ai-rules.md`、现有组件合同和测试优先于来源项目实现。
- **Execution profile:** 在两个目标仓库增量实施；来源仓库只读；保留工作区既有未提交修改。
- **Stop conditions:** 若实现要求复制业务上传 endpoint、认证 header、权限键、菜单、路由或业务状态机，停止该部分并维持现有 adapter。
- **Tail ownership:** 完成代码、测试、文档和本地验证；不提交、不推送、不创建 PR。

## Product Contract

### Summary

本计划回流上传组件 2.0、远程搜索组件的通用增量能力，以及脚手架 AI 文档的任务入口、迁移映射模板和实例化检查清单。两个项目继续拥有各自的上传 adapter、表单值和业务反馈；权限、路由与 API 合同保持不变。

### Requirements

- R1. `UploadFormItem` 支持 `auto/card/button` 展示，图片限定场景默认卡片，混合或非图片场景默认按钮，并保持显式 `displayMode` 与既有 `listType` 兼容。
- R2. JPEG、PNG、WebP 默认在上传前压缩；GIF 绕过压缩；压缩结果的 MIME 与扩展名一致；压缩失败或压缩后仍超限时不调用上传 adapter。
- R3. 上传的并发、替换、删除后迟到响应、父级受控值、卸载后响应和 readonly 预览行为保持正确。
- R4. 两个目标项目的通用上传组件都必须由调用方注入 `uploadFile`；`fzzx-admin` 的 development-center adapter 与业务 endpoint 不变。
- R5. `RemoteSearchSelect` 支持单选、`multiple`、`tags` 类型，支持 `loadOnOpen`、外部 loading、自定义空态、默认选项合并和受控默认选项更新。
- R6. 远程搜索继续保留目标项目已有的过期请求隔离、StrictMode 稳定加载、分页耗尽和可聚焦重试，不用来源实现覆盖这些行为。
- R7. `codex-admin-quick-start` 的 AI 文档明确新页面、旧页迁移、通用能力回流的任务入口与权威顺序，并提供通用迁移映射模板。
- R8. 脚手架提供实例化检查清单，覆盖项目身份、品牌、存储键、环境、路由菜单和示例 API 清理，不增加未经验证的自动改写脚本。
- R9. 所有新增行为至少有 happy path 与 failure/edge 测试，并通过两个目标仓库的类型检查、聚焦测试、全量测试和构建。

### Acceptance Examples

- AE1. `accept="image/*"` 未指定展示模式时显示卡片触发器；`accept=".pdf,image/*"` 默认显示按钮；显式 `displayMode` 可覆盖自动判断。
- AE2. 上传 JPEG 时 adapter 收到压缩后的文件；GIF 原样传入；压缩抛错或压缩后超出限制时 adapter 未被调用且用户收到失败反馈。
- AE3. 两个文件并发上传、替换失败、删除上传中项目、父级重写 value 时，最终文件列表和表单值都以当前用户状态为准。
- AE4. `fzzx-admin` 业务页面获得与 `gmxgy-admin-new` 同类的卡片/按钮展示和图片压缩，但请求仍走当前页面或 development-center wrapper 注入的 adapter。
- AE5. 多选远程下拉返回数组值；首次打开可按需加载；传入的默认选项不会在服务端分页或搜索结果更新时丢失；加载失败仍可键盘聚焦并重试。
- AE6. AI 文档能直接回答“这是新页、旧页迁移还是能力回流，应先读什么”，迁移模板不包含任一业务项目的真实 route、permission 或 endpoint。

### Success Criteria

- 两个目标仓库的 route、permission、菜单和业务 API endpoint 零变更。
- `codex-admin-quick-start` 与 `fzzx-admin` 各自拥有实现和测试，不产生跨仓 import、软链接或运行时依赖。
- 默认图片压缩已在共享上传组件中启用，业务 adapter 只接收最终待提交文件。
- 现有单选、卡片上传、readonly 和 development-center 业务调用保持向后兼容。
- 工作区既有未提交修改完整保留。

### Scope Boundaries

**Included**

- 两个目标仓库的 `UploadFormItem` 展示、图片压缩、状态一致性和对应测试。
- 两个目标仓库的 `RemoteSearchSelect` 增量能力和对应测试。
- `codex-admin-quick-start` 的 AI 文档导航、通用迁移映射模板和实例化检查清单。
- 两个目标仓库的组件目录与通用能力回流记录同步。

**Excluded**

- 权限职责分层或权限矩阵重构。
- 动态录入、拖拽排序或业务表单状态机。
- 旧系统 API adapter、业务上传 endpoint、鉴权 header 和返回码规则。
- PDF 新组件或失败下载降级改造。
- 来源项目的 AppShell、依赖组合、品牌、菜单和路由。

## Planning Contract

### Business Classification and Page Module Split

- **Domain:** shared component infrastructure；不属于新业务域。
- **Recipe:** 无新增页面 recipe；现有 `form-three-mode`、`form-step-standard` 和列表 recipe 保持不变。
- **Filter:** `RemoteSearchSelect` 为筛选区和表单字段提供异步选项，不改变“点击查询才请求列表”的页面规则。
- **Content:** `UploadFormItem` 负责文件触发器、列表和预览展示。
- **Feedback:** 上传压缩/大小/请求失败，以及远程搜索加载/空态/重试。
- **Permission:** 不新增或移动任何权限判断，组件只遵循调用方传入的 `disabled/readonly`。

### Form Type Decision

- 本次不创建新表单页，也不改变 Basic/Step/Advanced 的选型。
- 上传与远程搜索只扩展字段能力；详情仍复用现有 readonly 表单。
- 业务页面的新增、编辑、查看跳转和提交状态机不变。

### Key Technical Decisions

- KTD1. 复制行为合同并在目标项目本地实现，不复制 `gmxgy-admin-new` 的默认上传请求。
- KTD2. 图片压缩是 `UploadFormItem` 的默认前置处理；只处理 JPEG、PNG、WebP，GIF 保持原文件，失败即阻止请求。
- KTD3. 展示模式优先级为显式 `displayMode`、兼容 `listType`、最后按 `accept` 自动推断。
- KTD4. 上传状态继续以同步 ref 和受控 value 为权威，压缩阶段也必须受删除、替换、卸载和父级更新保护。
- KTD5. `RemoteSearchSelect` 在现有可靠性实现上做加法；默认选项与远端选项按 value 合并，外部 loading 与内部 loading 取并集。
- KTD6. 脚手架身份治理采用检查清单而非自动改写脚本，避免未经证据修改品牌、路由或密钥。

### Reuse List

**Target repo: `codex-admin-quick-start`**

- `src/shared/components/upload-form-item.tsx`
- `src/shared/components/upload-form-item.css`
- `src/shared/components/upload-form-item.test.tsx`
- `src/shared/components/upload-form-item.browser.test.tsx`
- `src/shared/components/remote-search-select.tsx`
- `src/shared/components/remote-search-select.test.tsx`
- `docs/ai/README.md`
- `docs/ai/component-catalog.yaml`
- `docs/ai/shared-capability-sync.md`

**Target repo: `fzzx-admin`**

- `src/shared/components/upload-form-item.tsx`
- `src/shared/components/upload-form-item.css`
- `src/shared/components/upload-form-item.test.tsx`
- `src/shared/components/remote-search-select.tsx`
- `src/shared/components/remote-search-select.test.tsx`
- `src/shared/development-center/upload-form-item.tsx`
- `src/shared/development-center/upload-form-item.test.tsx`
- `docs/ai/component-catalog.yaml`
- `docs/ai/shared-capability-sync.md`

### File Change List

**Target repo: `codex-admin-quick-start`**

- Modify: `package.json`, `bun.lock`
- Modify: `src/shared/components/upload-form-item.tsx`
- Modify: `src/shared/components/upload-form-item.css`
- Modify: `src/shared/components/upload-form-item.test.tsx`
- Modify: `src/shared/components/upload-form-item.browser.test.tsx`
- Modify: `src/shared/components/remote-search-select.tsx`
- Modify: `src/shared/components/remote-search-select.test.tsx`
- Modify: `docs/ai/README.md`
- Modify: `docs/ai/component-catalog.yaml`
- Modify: `docs/ai/shared-capability-sync.md`
- Add: `docs/ai/migration-map.template.yaml`
- Add: `docs/ai/scaffold-instantiation-checklist.md`

**Target repo: `fzzx-admin`**

- Modify: `src/shared/components/upload-form-item.tsx`
- Modify: `src/shared/components/upload-form-item.css`
- Modify: `src/shared/components/upload-form-item.test.tsx`
- Add: `src/shared/components/upload-form-item.browser.test.tsx`
- Modify: `src/shared/components/remote-search-select.tsx`
- Modify: `src/shared/components/remote-search-select.test.tsx`
- Modify: `docs/ai/component-catalog.yaml`
- Modify: `docs/ai/shared-capability-sync.md`

### Test Plan

- Happy: 图片压缩后上传、GIF 原样上传、auto/card/button 展示、readonly 预览、多选远程值、按打开加载、默认选项合并。
- Failure/edge: 压缩失败不请求、压缩后超限、并发混合成功失败、删除后迟到响应、受控值覆盖、远程加载失败后可聚焦重试、外部 loading。
- Adapter regression: `fzzx-admin` development-center wrapper 继续调用既有 adapter，不引入来源 endpoint。
- Quality gates: 两仓 typecheck、聚焦单测、Browser Mode、全量单测和构建。

### Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| 权限 | 组件调整意外改变按钮可见性 | 不读取权限上下文，不修改权限文件，仅沿用 `disabled/readonly`。 |
| 参数 | `accept`、大小限制、文件扩展名或 adapter 参数漂移 | 保留既有 prop 默认值；测试 MIME/扩展名、GIF、混合 accept 和最终文件大小。 |
| 状态 | 压缩增加异步阶段后触发竞态 | 复用同步 ref、任务存在性和卸载保护；覆盖并发、替换、删除和父级回写。 |
| 主题 | 新按钮/提示样式破坏 dark/system | 使用 Ant Design 组件、token 和现有语义 class，不硬编码主题颜色。 |
| 兼容 | `multiple/tags` 泛型或默认选项合并破坏单选调用 | 新 props 全部可选，保留单选默认类型并运行现有消费测试与 typecheck。 |
| 工作区 | 与既有未提交表单校验修改重叠 | 不触碰既有脏文件，结束时逐仓核对 status 与 diff。 |

## Implementation Units

### U1. Upload behavior characterization

- **Goal:** 用目标项目测试固定展示、压缩和状态合同。
- **Requirements:** R1-R4
- **Files:** 两仓 `src/shared/components/upload-form-item.test.tsx` 与 browser test。
- **Approach:** 先新增会在当前实现失败的展示、压缩、绕过、失败阻断和 post-compression size 用例；保留现有并发与受控测试。
- **Verification:** 两仓聚焦测试先出现预期失败，失败原因必须指向缺失的新能力。

### U2. UploadFormItem 2.0 implementation

- **Goal:** 在两个目标项目实现同一通用展示与压缩合同。
- **Requirements:** R1-R4
- **Files:** 两仓 upload component、CSS；quick-start package manifest/lock。
- **Approach:** 复用目标项目现有 injected adapter 和并发状态实现，加入 Compressor、格式校正、展示模式与按钮态；不复制来源 endpoint。
- **Verification:** U1 用例、既有上传单测、Browser Mode 与 fzzx development-center adapter 回归通过。

### U3. RemoteSearchSelect incremental contract

- **Goal:** 扩展多值、按打开加载、外部状态和默认选项能力。
- **Requirements:** R5-R6
- **Files:** 两仓 remote component 与 tests。
- **Approach:** 先补特征测试，再在现有 stale request/retry/pagination 实现上增加可选 props 和泛型。
- **Verification:** 两仓聚焦测试通过，现有可聚焦重试与 stale request 用例不回退。

### U4. Scaffold governance assets

- **Goal:** 让 quick-start 明确任务入口、迁移映射和实例化检查。
- **Requirements:** R7-R8
- **Files:** quick-start AI README、新迁移模板、新实例化清单。
- **Approach:** 文档区分新页面、旧页迁移和通用能力回流；模板只描述字段和示例占位符；检查清单提供人工可验证项。
- **Verification:** 链接可达，YAML 可解析，文档中不存在目标业务 endpoint、permission key 或真实 route。

### U5. Catalog sync and full verification

- **Goal:** 让行为、目录、回流状态和验证证据一致。
- **Requirements:** R9
- **Files:** 两仓 component catalog、shared capability sync 及全部本次改动。
- **Approach:** 只有聚焦验证通过后才标记 verified；审查最终 diff，确认权限、路由与业务接口零改动。
- **Verification:** 执行 Verification Contract 全部门禁并对照 Definition of Done。

## Verification Contract

| Gate | Target | Command | Pass signal |
|---|---|---|---|
| Upload unit | 两仓 | `bun run test -- src/shared/components/upload-form-item.test.tsx` | 新旧上传用例全部通过。 |
| Upload browser | 两仓 | `bun run test:browser -- src/shared/components/upload-form-item.browser.test.tsx` | 真实浏览器文件选择与压缩行为通过。 |
| fzzx adapter | `fzzx-admin` | `bun run test -- src/shared/development-center/upload-form-item.test.tsx` | 既有 adapter 注入和业务合同不变。 |
| Remote select | 两仓 | `bun run test -- src/shared/components/remote-search-select.test.tsx` | 单选、多值、按打开加载、空态、重试和竞态用例通过。 |
| Type safety | 两仓 | `bun run typecheck` | 无 TypeScript 错误。 |
| Full unit | 两仓 | `bun run test` | 全量单元/组件测试通过。 |
| Build | 两仓 | `bun run build:test` | 测试环境构建成功。 |
| Docs | quick-start | `bun -e "import { parse } from 'yaml'; for (const file of ['docs/ai/component-catalog.yaml','docs/ai/migration-map.template.yaml']) parse(await Bun.file(file).text())"` | YAML 均可解析。 |
| Boundary audit | 两仓 | `git diff --name-only` 与 `rg` 定向检查 | 无 route、permission、业务 endpoint 或跨仓 import 变更。 |

## Definition of Done

- [ ] 两仓上传组件支持 auto/card/button，默认压缩 JPEG/PNG/WebP，GIF 绕过。
- [ ] 压缩失败和压缩后超限均不调用业务 adapter。
- [ ] 两仓既有上传并发、受控、readonly 和预览行为无回退。
- [ ] `fzzx-admin` 使用同款展示逻辑且继续走本地 adapter。
- [ ] 两仓 RemoteSearchSelect 新增能力与既有重试/竞态合同同时通过。
- [ ] quick-start AI 导航、迁移模板和实例化清单已落地。
- [ ] component catalog 与 shared capability sync 和验证结果一致。
- [ ] 两仓 typecheck、聚焦测试、Browser Mode、全量测试和构建通过。
- [ ] 未修改权限、路由、菜单和业务 endpoint，既有脏文件未被覆盖。

## Handoff

用户已在本轮明确选择“创建开发计划并执行”，计划生成后直接进入 `/ce-work` 执行路径，无需再次确认执行选项。
