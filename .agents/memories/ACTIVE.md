# ACTIVE

## High Priority Rules

- 严格遵守 `AGENTS.md` 中的 Mandatory Read Order 与计划先行规则。
- 最小改动边界：未经明确要求，不修改已有菜单结构和旧页面行为。
- 交互策略：列表页新增/编辑/查看默认跳转到表单页，不默认使用 Drawer 内联编辑。
- 列表跳转策略：列表操作列中用于打开表单、详情或子页面的按钮默认新开页（`_blank` + `noopener,noreferrer`）；除非旧页或产品明确要求当前页跳转。
- 表单选型策略：除非用户主动要求复杂表单或多步骤表单，否则一律按普通三态表单（`BasicCrudFormRecipe`）实现；模块标题、多 Card、字段数量偏多、远程下拉或上传字段都不构成自行升级理由。
- 文案策略：仅使用用户语义文案，禁止暴露后端实现细节。
- 接口策略：方法与路径严格以 `docs/api/api.md` 为准，不按模板臆断接口。
- 列表检索策略：筛选项变动默认不立即触发查询，请求仅在点击“查询”后触发（重置除外）。
- 行操作边界：`ListRowActions` 默认作为统一操作区，且必须允许自定义 `render`，以承载 `Upload`、弹层触发器、审核按钮等非纯文本操作。
- 行操作展示策略：`ListRowActions` 不再按宽度预算折叠到“更多”，所有可见动作默认直出；操作列宽度按同一行全部可见动作最大组合静态计算。
- 模板同步策略：列表相关共享能力升级时，模板页与业务页必须同步迁移，避免模板落后后把新页面带回散装实现。
- 标题策略：标准列表页走 `StandardListPageRecipe.pageTitle`，一级业务 override / 自定义页走 `CustomPageRecipe` 默认读取 route title；面包屑只由 `AppShell` 渲染。
- 测试口径：列表页测试若存在异步筛选初始化，不硬编码首屏请求次数，统一记录 `initialRequestCount` 后再校验“筛选变更不自动请求、提交后才请求”。
- 慢测试策略：`jsdom + antd + msw` 下的列表/表单慢用例必须显式放宽 `waitFor` 与测试级 timeout，尤其是树、下拉、只读详情回填和列表首屏加载场景。
- E2E 凭据策略：Playwright 登录信息统一读取 `E2E_TEST_USERNAME` / `E2E_TEST_PASSWORD`，不要在 spec、docs 或 memory 中记录真实账号密码。
- 只读表单策略：`BasicCrudFormRecipe` readonly 模式不默认渲染“查看模式”提示，只负责禁用操作与行为硬阻断。
- 表单宽度策略：普通单列编辑页默认使用 `BasicCrudFormRecipe` compact 内容列，字段控件填满内容列；只有 preset 无法表达的特例才使用 `maxWidthClassName`，并说明原因。

## Promotion Notes

- 仅保留跨任务稳定复用的规则。
- 每小时整理时允许移除过期规则。
