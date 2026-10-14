# ACTIVE

## High Priority Rules

- 严格遵守 `AGENTS.md` 中的 Mandatory Read Order 与计划先行规则。
- 最小改动边界：未经明确要求，不修改已有菜单结构和旧页面行为。
- 交互策略：容器先按 `docs/ai/ai-rules.md` 第 3.1 节判断：必须独立访问或持续大工作空间用独立页，轻量单目标一步操作用 Modal，其余普通单对象维护用 720px Drawer；容器与 basic/step/advanced 分开选型。
- 列表跳转策略：已选择独立页时，列表操作列中用于打开表单、详情或子页面的按钮默认新开页（`_blank` + `noopener,noreferrer`）；除非旧页或产品明确要求当前页跳转。
- 表单选型策略：除非用户主动要求复杂表单或多步骤表单，否则一律按普通基础表单；独立页使用 `BasicCrudFormRecipe`，Drawer 使用 `CrudFormDrawerRecipe`，Modal 仅实现实际模式实现；模块标题、多 Card、字段数量偏多、远程下拉或上传字段都不构成自行升级理由。
- 表单校验反馈策略：手动校验与 API 请求共用 `try/catch` 时，必须用 `isFormValidationError` 按 `errorFields` 结构分流；校验失败不得进入请求错误反馈，全页面长表单必须同时复用首错滚动能力。
- 文案策略：仅使用用户语义文案，禁止暴露后端实现细节。
- 接口策略：方法与路径严格以 `docs/api/api.md` 为准，不按模板臆断接口。
- 列表检索策略：筛选项变动默认不立即触发查询，请求仅在点击“查询”后触发（重置除外）。
- 标准列表控制区策略：筛选动作固定为“搜索设置 → 重置 → 查询”；内容区固定为“可见业务动作 → 条件分隔线 → 刷新 → 密度 → 列设置”，刷新显示图标和文本，权限隐藏业务动作后不得残留分隔线。
- 行操作边界：`ListRowActions` 默认作为统一操作区，且必须允许自定义 `render`，以承载 `Upload`、弹层触发器、审核按钮等非纯文本操作。
- 行操作展示策略：`ListRowActions` 不折叠到“更多”，所有可见动作直出；按全部可达有序组合与 density 静态选择不超过 `280px` 的单行或连续双行，最佳双行仍超限时由审计阻断。
- PDF 预览策略：按 PDF.js → native iframe → download 降级，并以 source/session 隔离迟到事件；native fetch 和 Blob URL 必须对称 abort/revoke，iframe load 不代表已成功绘制。
- 旧页迁移核心动作策略：删除、编辑、营销设置、审核等核心动作必须拆开冻结 `visible 条件 / disabled 条件 / execute key / fallback key`；禁止因为缺少通用 `id` 或 legacy 可空字段缺失就把按钮整体隐藏。
- 按钮权限依据策略：没有后端按钮 ID、`isBtn` 或明确按钮权限契约时，禁止自行按“写操作”或 `*.write` 推导前端按钮隐藏/禁用；若后端按本项目契约明确页内无按钮权限控制（如按钮权限列表为空、无按钮权限字段、或约定的空值语义），前端默认不加页内按钮权限控制。
- 模板目录策略：按 `docs/ai/ai-rules.md` 第 6 节区分参考示例、业务目录和运行时共享依赖。
- 模板同步策略：列表相关共享能力升级时，参考示例与业务消费者同步适配；业务模块保持在业务目录，避免把模板示例当作公共依赖。
- Modal 位置策略：所有标准 Modal 只要数值宽度大于等于 `1000px` 就统一设置 `top: 24px`，不以是否包含列表为前提；`centered`、全屏、显式纵向定位和非数值宽度除外。
- Modal 表格密度策略：Modal 内表格统一使用 `middle` 标准密度，不使用 `small` 紧凑密度；分页列表继续在左下角展示总数据量。
- 标题策略：标准列表页走 `StandardListPageRecipe.pageTitle`，一级业务 override / 自定义页走 `CustomPageRecipe` 默认读取 route title；面包屑只由 `AppShell` 渲染。
- 测试口径：列表页测试若存在异步筛选初始化，不硬编码首屏请求次数，统一记录 `initialRequestCount` 后再校验“筛选变更不自动请求、提交后才请求”。
- 慢测试策略：`jsdom + antd + msw` 下的列表/表单慢用例必须显式放宽 `waitFor` 与测试级 timeout，尤其是树、下拉、只读详情回填和列表首屏加载场景。
- E2E 凭据策略：浏览器/E2E/API 调试登录信息必须按当前运行环境读取对应 env 文件中的 `E2E_TEST_USERNAME` / `E2E_TEST_PASSWORD`（例如生产 API 使用 `.env.production`）；不要在 spec、docs 或 memory 中记录真实账号密码。
- 只读表单策略：`BasicCrudFormRecipe` readonly 模式不默认渲染“查看模式”提示，只负责禁用操作与行为硬阻断。
- 表单宽度策略：普通单列编辑页默认使用 `BasicCrudFormRecipe` compact 内容列，字段控件填满内容列；只有 preset 无法表达的特例才使用 `maxWidthClassName`，并说明原因。

## Promotion Notes

- 仅保留跨任务稳定复用的规则。
- 每小时整理时允许移除过期规则。
