# 协作与执行约定

本文件承接原根 `AGENTS.md` 中的详细条款。原有执行、目录、默认参数、页面及计划约束继续生效；业务实现与迁移规则仍由 [AI 导航](README.md) 指定的原权威链负责。
以下代码路径均相对仓库根目录。文档整理按 [测试标准](../testing-standards.md) 的 L0 检查，不触发页面实现、浏览器、测试或构建。

## Execution Principles

These principles are merged as cross-task behavior guidelines.

### 1. Think Before Coding

- State key assumptions explicitly before implementation.
- If multiple valid interpretations exist, present them instead of picking silently.
- If a simpler approach exists, call it out.

### 2. Simplicity First

- Implement the minimum code needed to solve the requested problem.
- Do not add speculative features, configurability, or abstractions that were not requested.
- Avoid single-use abstractions unless there is clear near-term expansion.
- Keep error handling proportional to realistic failure modes in this project stage.

### 3. Surgical Changes

- Touch only lines directly related to the request.
- Do not refactor or restyle unrelated nearby code without explicit request.
- Match existing local style and conventions.
- Remove only unused code/imports introduced by your own changes.
- If unrelated dead code is found, mention it separately instead of deleting it by default.

### 4. Goal-Driven Execution

- Define concrete, verifiable success criteria for non-trivial tasks.
- For bug fixes, prefer: reproduce first, fix second, verify third.
- For multi-step work, briefly list steps with corresponding verification checks.

### 5. Proportional Verification

- Before running verification, select `L0-L4` from `docs/testing-standards.md` based on the actual change scope and state it in the implementation plan or progress update.
- Default to focused verification. Do not upgrade to repository-wide tests, builds, Browser Mode, E2E, or whole-`src` quality checks without a documented escalation condition.
- Run each required gate once after the relevant code stabilizes. Do not repeat a narrower check after an equivalent broader check, and do not run a standalone typecheck when the selected build command already includes it.
- Unrelated pre-existing failures may be isolated and reported with evidence; do not repeatedly rerun them hoping for a different result.

## Root Folder Creation Rule

When organizing files and modules:

1. Before creating any new top-level folder in the repository root, confirm with the user first.
2. Prefer existing folders and feature-local colocation by default.
3. If a constant/helper is used by only one file and is tightly coupled to that file's domain, keep it in the same file (or colocated domain file).
4. Extract to a standalone shared file only when it is reused by multiple modules or has clear near-term expansion.

## Parameter Defaults Rule

For function/component calls in this project:

1. If an argument value equals the callee's default value, omit that argument.
2. Pass default-valued arguments only when it improves readability in an exceptional context.
3. In code review, treat "explicitly passing defaults everywhere" as noise and prefer concise calls.

---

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

- Follow `docs/ai/ai-rules.md` section 6 for page placement and dependencies: templates are reference examples; business modules belong in their business directories.
- Default to form readonly reuse for detail display; no standalone detail page unless special-case criteria are met.
- Avoid hardcoded styles; keep `light/dark/system` compatibility.
- Any violation of `docs/ai/ai-rules.md` means the plan is invalid and must be regenerated.

## BaseData Defaults (Learned Preferences)

- UI同构优先：列表页先对齐 `/dev/list/table` 骨架与交互，再实现业务差异。
- 最小改动边界：未经明确要求，不修改已有菜单结构和旧页面行为。
- 交互策略：容器先按 `docs/ai/ai-rules.md` 第 3.1 节判断：必须独立访问或持续大工作空间用独立页，轻量单目标一步操作用 Modal，其余普通单对象维护用 720px Drawer；容器与 basic/step/advanced 分开选型。
- 文案策略：仅使用用户语义文案，禁止暴露后端实现细节。
- 接口策略：方法与路径严格以 `docs/api/api.md` 为准，不按模板臆断接口。
- 组件策略：业务字段组件优先由用户明确指定（如 Input/Select），再实现。
- 样式策略：编写样式时优先使用 TailwindCSS，尽量减少手写 `style`。
- 本地联调策略：前端默认同源 `/api`，开发环境通过 dev proxy 转发，避免浏览器 CORS。
- 列表检索策略：筛选项变动默认不立即触发查询，请求仅在点击“查询”后触发（重置除外）。

## API 占位与实例化

上文接口策略仍要求遵守 `docs/api/api.md` 登记的明确契约。当前该文件是无业务模板的空占位，不因为空而判定错误，也不表示任意 endpoint 已获确认。模板演示继续使用已有示例 API；衍生项目开始真实接入前，先按 [API 导航](../api/README.md) 填写自己的契约与来源，不能从演示接口推导业务地址、权限或响应。
