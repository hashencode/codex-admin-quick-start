# LEARNINGS

## Instructions

- 记录可复用结论，使用简短中文条目。
- 推荐格式：`- YYYY-MM-DD: 结论（场景）`
- 如需候选提升到 `ACTIVE.md`，在行尾加 `#promote`。

## Entries

- 2026-05-07: 列表检索统一采用“筛选项变更不自动请求，仅点击查询触发（重置除外）”，可显著降低误请求与状态抖动。 #promote
- 2026-05-07: 页面实现应先对齐稳定骨架再填业务差异；列表按“筛选区/内容区/反馈区/权限区”，表单按“编辑工作条 + 只读阻断”组织，能降低回归风险。 #promote
- 2026-05-07: 列表与表单都要把状态反馈做全：列表固定 `loading/empty/error`，写操作固定成功/失败明确提示。
- 2026-05-07: 只读模式必须双重阻断（UI 禁用 + 行为层硬阻断），避免绕过前端状态发起越权提交。 #promote
- 2026-05-07: `mode/id` 等关键参数应在页面首层做前置校验，校验失败立即显示错误反馈，不进入后续副作用链路。
- 2026-05-07: 复杂组件不能依赖默认行为；回填、提交、搜索参数、父子联动规则必须显式定义并测试覆盖。
- 2026-05-07: 重置语义应定义为“全状态重置”，除表单字段外还要清理树展开、关键词、选中态等派生状态。 #promote
- 2026-05-07: 初始化加载与条件加载要拆分 effect，并稳定依赖引用，避免重复请求与渲染抖动。 #promote
- 2026-05-07: 枚举值域应单一来源，筛选项/表格展示/提交语义共用同一映射常量，防止多处漂移。
- 2026-05-07: 列表工具栏与操作列采用统一规范（刷新/密度/列设置复用，操作列右侧固定、右对齐、宽度开发期固定）。
- 2026-05-11: 列表页的列设置面板不应在页面内手写 `Checkbox.Group`；统一由 `ListToolbarActions` 渲染，页面仅传 `columnSettingOptions + selectedColumnKeys + onSelectedColumnKeysChange`。 #promote
- 2026-05-11: 列表筛选下拉若存在超过10个字的选项，统一在模板层自动将 `popupMatchSelectWidth` 设为 `300`；不超10字保持默认，若页面显式传入则以页面配置为准。 #promote
- 2026-05-07: 测试最小基线固定为 happy path + 至少一个失败/边界分支（参数错误、无权限、写操作失败）。 #promote
- 2026-05-13: 标准列表页的行操作不能只假设为纯文本按钮；`ListRowActions` 需要支持自定义 `render`，以承载 `Upload`、弹层触发器、审核按钮等非纯链接型操作。 #promote
- 2026-09-16: 标准列表行操作不按宽度预算折叠；按全部可达有序组合与 density 静态选择不超过 `280px` 的单行或稳定连续双行，recipe 让 mode、行预算、列宽和 `scroll.x` 同源，两行仍超限必须审计失败。 #promote
- 2026-09-16: PDF 三级恢复必须绑定 source/session；换源、同源重开和受控关闭都开启新会话，旧 promise/callback 被拒绝，native fetch/Blob URL 对称清理，且 iframe load 不可作为 PDF 已绘制证据。 #promote
- 2026-07-09: 旧页迁移里，删除/编辑/营销设置等核心动作必须把 `visible 条件` 和 `execute key/fallback key` 分开冻结；若把按钮展示直接绑到 `row.id` 或 legacy 可空字段，真实数据只给业务主键或缺字段时按钮会整列消失。 #promote
- 2026-05-13: 列表页单测若存在异步筛选项初始化、副作用请求或 Antd 复杂组件渲染，首屏请求次数不要硬编码为固定值；统一记录 `initialRequestCount` 作为基线，再验证“筛选变更不自动请求、点击查询后才请求”。 #promote
- 2026-05-13: `jsdom + antd + msw` 下的列表/表单慢测试在全量并行时容易触发 5 秒默认超时；涉及树、选择器、只读详情回填、列表首屏加载的用例，应显式放宽 `waitFor` 与测试级 timeout，避免把稳定逻辑误判为回归。 #promote
- 2026-05-13: 模板页必须和业务页共用同一套 recipe 与共享契约；若只迁业务页、不迁模板页，后续新页面会被旧模板重新带回散装实现。 #promote
- 2026-07-01: 一级业务 override / 自定义页应使用 `CustomPageRecipe` 默认读取 route title 渲染内容区主标题，避免“清理双标题”时把自定义页标题彻底删掉；面包屑仍只由 `AppShell` 渲染。 #promote
- 2026-07-01: 浏览器/E2E/API 调试登录凭据统一使用当前运行环境对应 env 文件里的 `E2E_TEST_USERNAME` / `E2E_TEST_PASSWORD`（如生产 API 使用 `.env.production`），模板缺失变量时 fail fast；禁止在 spec/docs/memory 中写真实密码。 #promote
- 2026-07-02: `BasicCrudFormRecipe` readonly 模式不默认渲染“查看模式”提示，只保留禁用与行为硬阻断；业务确需提示时应由页面显式设计。 #promote
- 2026-07-02: 普通单列编辑页应优先回到 `BasicCrudFormRecipe` 默认 compact 内容列，字段控件填满内容列；不要用字段级固定宽度加页面级 `maxWidthClassName` 修补标准表单居中。 #promote
- 2026-07-02: 模板仓库已沉淀通用 `UploadFormItem`；表单上传字段优先复用它，业务接口、headers、返回 URL 解析放在 adapter，上传说明走 `tooltip` 而不是 AntD `Form.Item extra`。
- 2026-07-02: 表单 readonly/disabled 值可读性增强已从 fzzx-admin 同步：只命中真实值节点，input-like 使用 `:not(:placeholder-shown)`，AntD v6 Cascader/TreeSelect/AutoComplete/Mentions 需按真实 DOM 类名覆盖并用真实组件矩阵测试。
- 2026-07-03: 列表新开表单页的返回箭头应参照 `gmxgy-admin-new`：有浏览器历史先 `history.back()`，无更多历史先尝试 `window.close()`，关闭失败再兜底到列表路径。 #promote
- 2026-07-07: 列表操作列里用于打开表单、详情或子页面的跳转按钮默认新开页，使用 `_blank` + `noopener,noreferrer`；只有旧页或产品明确要求当前页跳转时才例外。 #promote
- 2026-07-07: `ListExcelActions` 只适用于标准列表页 Excel 导出、批量导入和导入模板下载；表单字段上传、视频/富文本/OSS/SDK 上传、行内单记录动作或只有静态模板链接的页面不要套用该组件。
- 2026-07-07: `ListExcelActions` 的导出和模板下载 `onClick` 返回 Promise 时，按钮 loading 由组件自动托管；页面只有需要跨组件联动或强制外部状态时才传 `loading`。
- 2026-07-07: 表单选型默认收敛为普通三态表单；除非用户主动要求复杂表单或多步骤表单，否则不得因为模块标题、多 Card、字段数量偏多、远程下拉或上传字段自行升级。 #promote
- 2026-07-08: 列宽工具化优先使用 `bun run qa:table-widths` 做非阻断静态审计；模板仓库只报告缺失列宽、缺失/不足 `scroll.x` 与动态宽度人工复核项，不自动改业务代码，CI 阻断需显式加 `--strict`。
- 2026-07-17: Rsbuild 配置中手动调用 `loadEnv` 时必须传入 `defineConfig` 回调提供的 `envMode`，否则 `--env-mode test/production` 与资源前缀读取的环境文件可能不一致。
- 2026-07-17: `ReactNode` 已传入不代表最终有可见内容（空 Fragment、权限包装组件都可能渲染为空）；依赖“是否可见”决定 Divider 等布局时，应由调用方提供显式可见性信号，并在类型层把节点与信号绑定。 #promote
- 2026-07-28: AntD 的 `scrollToFirstError` 只覆盖 Form 标准 submit 失败流程；页面直接调用 `form.validateFields()` 会绕过该行为。全页面长表单的手动校验必须复用 `validateFieldsWithScroll`，`BasicCrudFormRecipe` 标准提交则无需重复处理。 #promote
- 2026-07-29: AntD `validateFields()` 的拒绝值不保证是 `Error`；手动校验与 API 请求共用 `try/catch` 时必须用 `isFormValidationError` 按 `errorFields` 结构分流，校验失败直接结束提交，避免误报请求失败。 #promote
