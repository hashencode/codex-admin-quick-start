# AI Implementation Rules

## 1. Goal
让 AI 在这个项目里稳定地做到三件事：
- 先识别业务属于哪个页面类型
- 再复用已存在模板与组件
- 最后按现有规范交付可测试代码

## 2. Mandatory Inputs (每次生成代码前必须读取)
1. `docs/ai/business-map.yaml`
2. `docs/ai/page-recipes.yaml`
3. `docs/ai/component-catalog.yaml`
4. `docs/testing-standards.md`
5. `src/routes/routes.config.ts`
6. `src/infrastructure/auth/permissions.ts`

## 3. Engineering Constraints
- 不使用 Ant Design Pro。
- 路由、菜单、权限都走已有 route contract。
- 新页面先复用 `src/pages/templates/*` 与 `src/shared/template-kit/*`。
- 页面先按模块拆解（筛选区/内容区/反馈区/权限区），再选组件。
- 有异步请求必须处理 `loading / empty / error / partial`。
- 表单模式必须遵守 `add / modify / readonly`（见 `src/routes/form-route-contract.ts`）。
- 表单类型必须按 `docs/ai/page-recipes.yaml#formTemplateDecisionMatrix` 判别，禁止拍脑袋选型。
- 默认不新建详情页，优先复用表单 `readonly` 模式；独立详情页需满足特例条件。
- 所有 API 返回结构必须显式定义 TypeScript 类型。
- 任何新增行为都要补对应测试（最少覆盖 happy path + 1 个失败路径）。
- 新建任意测试文件前，必须先读取 `docs/testing-standards.md`，并按其中分层、命名和最小覆盖清单执行。
- 尽量少写死样式值（颜色、背景、边框、阴影）；优先使用主题 token、组件变量或语义 class，以适配 `light/dark/system`。

## 4. Design Baseline (Authoritative)
以下规则是本项目 UI/UX 的唯一执行标准。

- 状态反馈必须覆盖 `readonly / loading / empty / error / partial`。
- `readonly` 必须显示“查看模式”状态条，且禁用重置/保存并硬阻断提交。
- `loading` 必须有明确任务文案，不能只放转圈。
- `empty` 必须说明“为什么为空”并提供一个恢复动作。
- `error` 必须提供可执行恢复动作（重试或返回），禁止死路提示。
- `partial` 必须有告警语义和“重载完整数据”动作。
- Query 状态文案必须页面语义化，禁止跨页面复制同一句文案。
- 默认详情展示复用表单 `readonly`；仅当信息结构与编辑结构显著不同时才允许独立详情页。
- 主题必须支持 `light / dark / system`，并使用同一主题上下文。
- 新增样式优先使用 Ant Design token 或语义化 CSS 变量；避免硬编码颜色、背景、边框、阴影。
- 若出现临时硬编码样式，必须在 `TODOS.md` 记录迁移任务。
- 可访问性基线：键盘焦点顺序与视觉顺序一致，状态文案可被屏幕阅读器清晰理解。

## 5. File Placement Convention
- 新业务页面: `src/pages/templates/<domain>/`
- 模板化复用逻辑: `src/shared/template-kit/`
- 页面 API: `src/pages/templates/<domain>/api.ts`
- 路由配置: `src/routes/routes.config.ts`

## 6. Output Contract for AI
AI 在输出实现方案时，必须包含：
1. 业务归类（对应 business domain / recipe）
2. 页面模块划分（至少标出筛选区/内容区/反馈区/权限区中适用项）
3. 表单选型结论（基础/分步/高级）及判别依据
4. 将复用的现有文件列表
5. 将新增或修改的文件列表
6. 测试计划（至少 2 条）
7. 风险点（权限、参数、空态、错误态、主题适配）

## 7. Rejection Rules
如果 AI 方案出现以下任一项，视为不合格并重做：
- 新造一个和 template-kit 重复的控制器
- 忽略权限声明
- 忽略 `mode` 参数校验
- 页面只实现 happy path，没有异常/空态
- 表单类型选择没有给出判别依据
- 出现大量硬编码样式且未考虑深色模式
