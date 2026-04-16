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
4. `src/routes/routes.config.ts`
5. `src/infrastructure/auth/permissions.ts`

## 3. Engineering Constraints
- 不使用 Ant Design Pro。
- 路由、菜单、权限都走已有 route contract。
- 新页面先复用 `src/pages/templates/*` 与 `src/shared/template-kit/*`。
- 有异步请求必须处理 `loading / empty / error / partial`。
- 表单模式必须遵守 `add / modify / readonly`（见 `src/routes/form-route-contract.ts`）。
- 所有 API 返回结构必须显式定义 TypeScript 类型。
- 任何新增行为都要补对应测试（最少覆盖 happy path + 1 个失败路径）。

## 4. File Placement Convention
- 新业务页面: `src/pages/templates/<domain>/`
- 模板化复用逻辑: `src/shared/template-kit/`
- 页面 API: `src/pages/templates/<domain>/api.ts`
- 路由配置: `src/routes/routes.config.ts`

## 5. Output Contract for AI
AI 在输出实现方案时，必须包含：
1. 业务归类（对应 business domain / recipe）
2. 将复用的现有文件列表
3. 将新增或修改的文件列表
4. 测试计划（至少 2 条）
5. 风险点（权限、参数、空态、错误态）

## 6. Rejection Rules
如果 AI 方案出现以下任一项，视为不合格并重做：
- 新造一个和 template-kit 重复的控制器
- 忽略权限声明
- 忽略 `mode` 参数校验
- 页面只实现 happy path，没有异常/空态
