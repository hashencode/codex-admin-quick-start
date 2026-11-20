# 通用能力回流合同

本文档记录当前脚手架从其他后台项目吸收的通用能力、项目适配和验证证据。它不替代 `docs/ai/development-rules.md`、`docs/ai/page-recipes.yaml` 或实施计划。

## 跨仓资料读取

只有采用、回流或审计某项能力时，才读取它对应的来源仓库；日常开发执行本仓规则，不要求拉齐全部来源和下游项目。

| 仓库地址 | 常见本地位置 | 按任务读取的仓库内路径 |
| --- | --- | --- |
| [gmxgy-admin-new](https://codeup.aliyun.com/64c8abb277915b977f7b95d5/gmxgy-admin-new.git) | `../gmxgy-admin-new` | `docs/ai/shared-capability-sync.md`、`docs/ai/card-layout-adoption.md`，以及能力记录指定的源码、测试和计划 |
| [fzzx-admin](https://codeup.aliyun.com/64c8abb277915b977f7b95d5/fzzx-admin.git) | `../fzzx-admin` | `docs/ai/shared-capability-sync.md`、`docs/ai/card-layout-adoption.md`，以及能力记录指定的源码和测试 |
| [医院监测后台](https://codeup.aliyun.com/64c8abb277915b977f7b95d5/monitoring-admin-for-tcm-hospitals.git) | `../monitoring-admin-for-tcm-hospitals` | `docs/ai/shared-capability-sync.md`、`docs/ai/card-layout-adoption.md` |
| [Shoppp](https://github.com/hashencode/shoppp.git) | `../shoppp` | `apps/admin/docs/ai/shared-capability-sync.md`、`apps/admin/docs/ai/card-layout-adoption.md` |
| [Sentry Lite](https://github.com/hashencode/sentry-lite.git) | `../sentry-lite` | `docs/architecture/card-layout-adoption.md`，以及采用记录指定的来源清单 |

位置均相对本仓根目录。已有 checkout 时，核对仓库地址与所需文件后直接读取；历史采用和验证按条目记录的 commit 用 `git show <commit>:<path>` 读取，不能用当前工作树替代。缺仓库、文件或提交时，只暂停依赖该资料的部分，告知用户用途、仓库地址、目标位置和所需版本，提醒拉取或补齐；不要仅因历史链接存在就要求拉取。`retired-project` 项目不进入当前依赖清单。

## 边界

- 各项目独立保存源码、依赖、测试和发布，不使用跨仓 import、软链接、相邻目录运行时读取或私有共享包。
- 来源仓库只提供设计和错误模式证据；目标仓库必须拥有自己的实现、adapter 和测试。
- endpoint、payload、权限、菜单、品牌、登录会话和单业务域状态机不进入通用合同。
- 目标项目的业务、权限、会话和发布合同继续由本仓持有。本轮用户批准的统一表单规范在五个在用后台强制执行，旧容器/footer偏好不构成豁免；其他能力仍按目标规则和独立采用门禁适配。
- 没有当前消费者或稳定错误模式的能力保持 `project-only`，不提前抽象。

## 状态口径

- `source`：来源项目已验证，当前项目尚未实施。
- `adapting`：当前项目正在按本地合同适配。
- `verified`：当前项目实现及约定验证均完成。
- `project-only`：不适合回流或当前没有足够消费者。

## 来源基线

| Project                                      | Revision                                   | Role                                                               |
| -------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| `gmxgy-admin-new`                            | `1181af7603fea6777f2d7a6f0590c3e693d0371e` | 分页配置、行操作规则、拖拽列配置、403 来源路径及既有回流治理参考。 |
| `fzzx-admin`                                 | `bfd38516a8dba334d2f7c8420cf46651d5e9ff2d` | 表单 recipe、并发上传、app base、Playwright 运行合同参考。         |
| `codex-admin-quick-start` baseline           | `8cdd54fc19d3787ca3e915e5708b2af59d2e9294` | 本次四项回流前的目标项目基线。                                     |
| `gmxgy-admin-new` promotion snapshot         | `1181af7603fea6777f2d7a6f0590c3e693d0371e` | 登录回跳与 API 错误 cause 设计证据。                               |
| `fzzx-admin` promotion snapshot              | `0ae43ea36a4531ff8985edde133c793eae3e318b` | 依赖筛选反馈与单文件稳定替换设计证据。                             |
| `shoppp` promotion snapshot                  | `55b2608c51ada6c00a2cf5e3365fe4b40460fb5e` | flat/nested API error envelope 与 code 校验证据。                  |
| `sentry-lite` promotion snapshot             | `b87893362b17235b86566829ef6a58cbae2dbca2` | return path、Ant App 与日期范围证据。                              |
| `codex-admin-quick-start` promotion baseline | `f5612de10c738a1212e18f53d9759703566aec33` | 本轮批准能力晋升前的目标快照。                                     |
| `gmxgy-admin-new` row/PDF evidence snapshot  | `94e7c0e`                                  | 280px 操作列布局、静态审计和 PDF 会话隔离增量的来源证据。          |
| `fzzx-admin` PDF evidence snapshot           | `5e59b06`                                  | PDF.js → native → download 三级回退的来源证据。                    |
| `codex-admin-quick-start` row/PDF baseline   | `5b732ffd17fac02cd10088ba0a1b5ff456e819a7` | 本轮操作列、PDF 与下游审计治理实施前的目标快照。                   |

Revision 用于复核本轮证据，不表示后续自动同步。新的回流必须重新记录来源 revision。

## 当前清单

2026-10-14统一表单回流与五个在用后台的来源、适配边界和逐页验收口径见 [form-standard-adoption.md](./form-standard-adoption.md)。底座最终运行时来源已独立验证；五个下游按各自消费者和门禁登记，未用来源测试替代下游验证。

| Capability ID                          | Source evidence                                                                                                                                        | Generic contract                                                                                                                               | Local adapters / exclusions                                                                                       | Status         | Local verification                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------- |
| `form-recipes`                         | `fzzx-admin:src/shared/template-kit/recipes/basic-crud-form-recipe.test.tsx`; `fzzx-admin:src/shared/template-kit/recipes/step-form-recipe.test.tsx`   | 多 Card 三态表单和分步表单的宽度、对齐、必填标识与重复提交边界。                                                                               | 页面保留业务校验和步骤状态机；不新增 `AdvancedFormRecipe`。                                                       | `verified`     | BasicCrud/StepForm 聚焦测试、全量测试、typecheck。                                                                |
| `form-error-scroll`                    | `fzzx-admin:src/shared/template-kit/form/form-validation-scroll.test.ts`; `fzzx-admin:src/shared/template-kit/recipes/basic-crud-form-recipe.test.tsx` | 全页面标准 submit 校验失败时平滑滚动并聚焦首个错误字段；手动 `validateFields` 复用同一滚动参数并继续抛出原错误。                               | `BasicCrudFormRecipe` 自动继承；分步模板显式调用 helper；短表单、Modal、登录即时校验不强制接入。                  | `verified`     | 本地 8 条聚焦测试、48 文件/227 用例全量测试、typecheck、定向 ESLint、YAML、差异检查与真实基础表单浏览器验证通过。 |
| `form-save-result-modal`               | `fzzx-admin:src/shared/template-kit/form/form-save-success-modal.test.ts`                                                                              | 关闭按钮留页，确认按钮执行既有离页回调。                                                                                                       | 页面提供文案和回调；删除、发布、审核等非保存行为不纳入。                                                          | `verified`     | 配置纯函数测试与全量测试。                                                                                        |
| `table-width-audit`                    | `gmxgy-admin-new:src/test/table-width-audit.test.ts`                                                                                                   | AST 审计识别操作列 resolver 的密度增量和上限。                                                                                                 | 保留当前项目列宽规则和既有脏文件基线。                                                                            | `verified`     | 表宽审计单测与 `qa:table-widths`。                                                                                |
| `standard-filter-fields`               | `gmxgy-admin-new:src/shared/template-kit/list/template-list-filter-form.test.tsx`                                                                      | 标准 `number` 与 `remote-select` 字段，筛选变化不自动查询。                                                                                    | 查询触发仍由页面 controller 管理；普通字段不使用 `custom`。                                                       | `verified`     | 筛选组件交互测试与全量测试。                                                                                      |
| `standard-list-controls`               | `gmxgy-admin-new:docs/ai/shared-capability-sync.md`; `fzzx-admin:src/shared/template-kit/recipes/standard-list-page-recipe.test.tsx`                   | 搜索设置位于重置/查询前；刷新使用图标加文本；业务动作与列表工具之间仅在业务动作可见时显示分隔线。                                              | 标准 Recipe 自动继承；`toolbarExtra` 由页面声明权限过滤后的显式可见性；弹窗内局部列表排除。                       | `verified`     | 17 个聚焦测试、42 文件/208 用例全量测试、typecheck、定向 ESLint 和真实页面布局验证。                              |
| `standard-pagination-all-data-option`  | `gmxgy-admin-new@f4a412f0cfc62e552eb6acba49fdf1ccad54cf0d`                                                                                             | 标准分页默认保留“所有数据”；调用方可显式关闭，且自定义选项不能重新引入 `99999`。                                                               | 只扩展通用分页 hook；页面查询参数、接口最大页大小和业务筛选状态留在调用方。                                       | `verified`     | 默认、显式关闭和页大小切换测试、recipe consumer 回归及 typecheck 通过。                                           |
| `list-row-danger-confirmation`         | `gmxgy-admin-new@24207028764e9a3ec1616c9be92081d21e90afc7`                                                                                             | 表格行危险操作使用 `ListRowActions.confirm` 或行内 `Popconfirm`；页面级发布和不可撤销批量操作使用 Modal。                                      | 只统一文档所有权；不复制业务动作、权限、确认文案或页面状态机。                                                    | `verified`     | 三份规则文档一致；既有 `ListRowActions` 确认回归及 typecheck 通过。                                               |
| `bounded-row-action-layout`            | `gmxgy-admin-new@94e7c0e`                                                                                                                              | 按全部可达有序动作组合与 density 静态选择不超过 280px 的单行或稳定连续双行；两行仍超限时审计失败。                                             | 标准 recipe 消费完整 layout；页面声明动作 key、内容宽度和组合。不复制业务动作、权限或文案。                       | `verified`     | 纯函数/组件/recipe/模板/审计聚焦测试、虚拟 fixed-right Browser Mode 与 strict width audit 通过。                  |
| `standard-modal-rules`                 | `fzzx-admin:src/shared/template-kit/standard-modal-rules.test.ts`                                                                                      | 标准 Modal 的数值宽度大于等于 `1000px` 时使用 `top: 24px`，窄弹窗保留默认定位。                                                                | 当前暂无业务消费点；`centered`、全屏、显式纵向定位和非数值宽度不自动处理。                                        | `verified`     | 本地阈值边界单测、真实浏览器渲染与 typecheck。                                                                    |
| `modal-list-rules`                     | `fzzx-admin:src/shared/template-kit/list/modal-list-rules.test.ts`                                                                                     | Modal 表格使用 `middle` 标准密度；分页列表左下角展示“共 N 条数据”。                                                                            | 当前暂无业务消费点；模板 recipe 独立持有实现，业务状态机不进入共享层。                                            | `verified`     | helper 与 ModalList recipe 聚焦测试、typecheck。                                                                  |
| `remote-search-select`                 | `gmxgy-admin-new:src/shared/components/remote-search-select.test.tsx`; `fzzx-admin:src/shared/components/remote-search-select.test.tsx`                | stale 隔离、StrictMode、分页耗尽、可聚焦错误重试、string/number 单选、multiple/tags、按打开加载、默认项合并、自定义空态与外部 loading。        | `fetchOptions` 继续由业务 adapter 注入；不复制业务接口。                                                          | `verified`     | 本地 12 条聚焦测试、49 文件/237 用例全量测试、typecheck 与构建通过。                                              |
| `upload-concurrency`                   | `fzzx-admin:src/shared/components/upload-form-item.test.tsx`; `gmxgy-admin-new:src/shared/components/upload-form-item.browser.test.tsx`                | auto/card/button 展示；JPEG/PNG/WebP 默认压缩、GIF 绕过、格式对齐和压缩失败阻断；并发、删除迟到响应和父级 value 回写一致性。                   | 必须注入 `uploadFile`；保留调用方 `beforeUpload`；禁止复制来源项目 endpoint、鉴权和返回码。                       | `verified`     | 本地 16 条组件测试、2 条 Browser Mode、49 文件/237 用例全量测试、typecheck 与构建通过。                           |
| `download-infrastructure`              | `fzzx-admin:src/shared/utils/download.test.ts`                                                                                                         | Blob 文件名、JSON 错误、transport-only fallback、安全 URL 与 window features。                                                                 | 允许相对路径和无凭据 HTTP(S) 静态文件；业务反馈留在调用方。                                                       | `verified`     | 下载工具、URL 边界与 ListExcelActions 测试。                                                                      |
| `file-preview`                         | `fzzx-admin@5e59b06`; `gmxgy-admin-new@94e7c0e`                                                                                                        | MIME/文件名/URL 后缀识别；PDF 按 PDF.js → native iframe → download 恢复，并以 source/session 隔离迟到事件、abort fetch、revoke Blob URL。      | UploadFormItem 作为本地 adapter；不把 iframe load 视为绘制成功；不纳入直播、证书 Canvas、Office 和 HLS 分片合并。 | `verified`     | fallback/FilePreview/UploadFormItem 聚焦测试、Browser Mode 与 `build:test` 通过。                                 |
| `draggable-table-handle`               | `gmxgy-admin-new@52869764b65bdf7ff791af1529668c1147ee2006`                                                                                             | 可排序表格只由独立手柄激活拖拽；调用方可配置拖拽列标题和数值宽度；默认保持无标题、`48px`；关闭拖拽时不渲染手柄；排序回调返回重排后的完整数据。 | 当前脚手架提供通用组件，不绑定保存顺序接口或来源业务列宽；树节点、看板和 CMS 编排不纳入。                         | `verified`     | 默认、配置覆盖、关闭拖拽和手柄交互测试及 typecheck 通过。                                                         |
| `form-permission-denied-source-path`   | `gmxgy-admin-new@ef7156a1db07c633e9e01f658657412f75222452`                                                                                             | 通用表单状态 gate 的 403 跳转可接收完整来源路径，并在未配置时使用当前模板表单的准确默认路径。                                                  | 权限判定继续由调用方提供；不引入来源项目的业务路由、权限键或页面 API。                                            | `verified`     | 默认来源、带 query 的调用方覆盖、错误状态优先级、recipe 回归及 typecheck 通过。                                   |
| `app-base-navigation`                  | `fzzx-admin:src/shared/utils/app-base.test.ts`                                                                                                         | 可选 basename、资源前缀、内部链接、新窗口和关窗回退一致。                                                                                      | 只使用 `PUBLIC_APP_BASE`；不复制 `/xxz/` 业务资源后缀。                                                           | `verified`     | 纯函数、导航、默认/子路径构建和 smoke。                                                                           |
| `operational-e2e`                      | `fzzx-admin:playwright.config.ts`                                                                                                                      | env mode、受管服务、模板排除、失败产物和无凭据 smoke。                                                                                         | 路由和选择器按当前项目；真实后端旅程与角色账号延期。                                                              | `verified`     | discovery、非法 env mode、根路径 smoke、子路径 smoke。                                                            |
| `internal-login-return-path`           | Approval `B-Q-02`, `SL-QS-08`; `gmxgy-admin-new@1181af7603fea6777f2d7a6f0590c3e693d0371e`; `sentry-lite@b87893362b17235b86566829ef6a58cbae2dbca2`      | 登录前完整保留站内 pathname/search/hash；登录后只接受同源根相对路径并兼容应用 basename。                                                       | 不复制来源项目登录协议、session 或业务路由；拒绝 scheme、外域、`//` 与反斜杠。                                    | `verified`     | validator、守卫、登录页及恶意外链 Browser 回归通过；最终 53 文件/300 项、Browser 6 文件/15 项和 build:test 通过。 |
| `dependent-filter-feedback`            | Approval `B-QG-11`; `fzzx-admin@0ae43ea36a4531ff8985edde133c793eae3e318b`                                                                              | 依赖选项请求展示加载和失败状态，提供可聚焦重试，并通过 AbortSignal 隔离 stale 结果。                                                           | 重试不提交筛选表单；optionsLoader 和业务错误处理仍由调用方注入。                                                  | `verified`     | 同步抛错、忽略 signal 的迟到结果和 retry 回归通过；最终 53 文件/300 项、Browser 6 文件/15 项和 build:test 通过。  |
| `upload-stable-replacement`            | Approval `B-QG-15`; `fzzx-admin@0ae43ea36a4531ff8985edde133c793eae3e318b`                                                                              | 单文件替换开始即清空旧 URL，失败恢复最近稳定文件；连续替换、删除和多文件并发不复活 stale 项。                                                  | 保留 quick-start 的压缩、卸载保护、FilePreview 与受控值权威规则。                                                 | `verified`     | 受控连续替换、失败恢复和 Browser 回归通过；最终 53 文件/300 项、Browser 6 文件/15 项和 build:test 通过。          |
| `api-error-envelope`                   | Approval `B-Q-17`, `SHOP-QS-09`; `gmxgy-admin-new@1181af7603fea6777f2d7a6f0590c3e693d0371e`; `shoppp@55b2608c51ada6c00a2cf5e3365fe4b40460fb5e`         | 同时解析 flat/nested error envelope，仅接受已知 code，保留 status/details/原始 cause，重复归一化保持对象不变。                                 | 不引入 shoppp contracts 或来源认证处理；未知 code 统一降级 UNKNOWN_ERROR。                                        | `verified`     | flat/nested/mixed envelope、cause 与下载 fallback 回归通过；最终 53 文件/300 项和 build:test 通过。               |
| `antd-app-feedback-context`            | Approval `SL-QS-07`; `sentry-lite@b87893362b17235b86566829ef6a58cbae2dbca2`                                                                            | 根 ConfigProvider 内提供唯一 Ant App 上下文；生产可达反馈通过 App.useApp 获取实例，偏好提示在 provider 状态更新后发出。                        | 不复制 Sentry 的 i18n、auth provider 或品牌 token；测试通过共享 App wrapper 建立上下文。                          | `verified`     | 真实 AppRouter 反馈、portal/theme 和偏好单次提示通过；最终 Browser 6 文件/15 项及 build:test 通过。               |
| `date-time-range-normalization`        | Approval `SL-QS-09`; `sentry-lite@b87893362b17235b86566829ef6a58cbae2dbca2`                                                                            | 拒绝缺端、非法、同分钟和超限范围；反向范围自动归一化为分钟级 ISO，支持配置最大跨度。                                                           | 页面继续使用 Dayjs UI 值，在 adapter 边界转换为 Date；不引入 Sentry 查询参数或 90 天产品值。                      | `verified`     | UTC、上海、洛杉矶 DST gap/fold 和 BasicForm payload 回归通过；最终 53 文件/300 项和 build:test 通过。             |
| `legacy-migration-contract-safeguards` | `gmxgy-admin-new@2e2c5dcd91e1154312c16bb7e4999bdc7341c493`                                                                                             | 旧行为证据分级；字段/动作状态能力矩阵；排序 identity、基数、提交与 reload 合同；共享拖拽层不生成业务顺序。                                     | 不复制课程、审核、权限 key、endpoint、payload 或页面级状态机；各消费页按自己的旧合同适配。                        | `verified`     | `L0`：迁移 workflow、checklist、错误模式、表单规则、PR 自检与测试标准交叉引用及 diff 检查。                       |
| `standalone-file-action-buttons`       | `gmxgy-admin-new:src/shared/components/export-button.tsx`; `fzzx-admin:src/shared/components/download-button.tsx`                                      | 独立导出/下载按钮的 pending 与反馈。                                                                                                           | 当前只有 `ListExcelActions` 一个明确消费者，未满足晋升条件。                                                      | `project-only` | 等出现至少两个额外稳定消费者后再评估。                                                                            |
| `upload-presentation`                 | `monitoring-admin-for-tcm-hospitals@342d614c377751ec3012da114856bd943ea7cdc8` | 内部 Upload/Dragger 展示及触发器，统一列表、约束和字段反馈。 | 仅由 UploadFormItem / FilePicker 消费；不接管值、请求、压缩、预览或品牌。 | `verified` | 宿主最终 64 项 unit、19 项 Browser 及 build:test 通过。 |
| `file-picker`                         | 同上固定来源；自定义 children 为 U2 增量 | 原始 File[] 本地整批选择；互斥 nativeUploadProps 完整透传；undefined/default 与 null/hidden 触发语义。 | 不注入原生 fileList/defaultFileList/maxCount，不重放事件；目录/SDK 业务状态机留在宿主。 | `verified` | 自定义触发 4 项语义 RED；宿主最终 64 项 unit、19 项 Browser 及 build:test 通过。 |

## 2026-10-23 上传展示与文件选择回流（U2）

- 固定来源：`monitoring-admin-for-tcm-hospitals@342d614c377751ec3012da114856bd943ea7cdc8`，仅通过 `git show <SHA>:<path>` 读取上传能力；目标基线为 `1073b27c2c775dcb5074ad33d95f29b6300bb4d6`。
- 新能力 ID：`upload-presentation`（内部共享展示与触发器）、`file-picker`（原始 File[] 本地选择和互斥 nativeUploadProps）；当前状态均为 `verified`；不可变采用版本由本节落地提交的 SHA 确定。
- 来源证据：该来源快照的 68 项 unit、19 项 Browser 已由宿主核对，只证明来源能力；不计为 quick-start 本地通过结果。
- 目标适配：保留 `upload-concurrency`、`upload-stable-replacement` 的现有身份与 URL、默认图片压缩、并发、稳定替换、外部值覆盖、卸载隔离和 FilePreview 合同。只移植展示及校验函数，不复制来源后续替换/pending 机制、FilePreview 改动、品牌 token、endpoint、权限或导出下载实现。
- 原生入口：ListExcelActions 只替换选择展示，原 `UploadProps`、动态 `close()`、模板下载条件与 Modal 生命周期仍由原 owner 持有；不注入 fileList/defaultFileList/maxCount 或本地校验，不包装重放事件。directory/multiple 同批回调和相对路径完整透传。
- 触发节点：FilePicker 的 `children === undefined` 使用默认触发器，显式 null 隐藏，自定义节点保留 link/primary/loading/disabled；不新增按钮配置或 locale 系统。业务不得直接消费内部 UploadPresentation。
- 本地消费者闭包：`UploadFormItem → UploadPresentation/UploadTrigger + upload-file-validation`；`ListExcelActions → FilePicker(native) → UploadPresentation/UploadTrigger`。源码 import/reference 搜索未发现这两个入口的页面或 barrel/re-export 消费者，模板不为展示新增示例业务。
- 测试证据：改造前目标 upload-form-item/list-excel-actions 两个 unit suite 46/46 通过；固定源 FilePicker 加入自定义触发/显式 null 测试后，7 项来源本地合同通过、4 项语义 RED（自定义按钮缺失、null 被默认节点替代）。worker focused 自检为 3 个 unit suite/59 项通过，改动 TS/TSX ESLint 通过；宿主同状态验证为 59/59 unit、19/19 Browser、build:test（含类型检查）通过。浏览器测试改为重取 Ant Design 重建后的文件 input，随后通过；未改变运行时。改动范围 ESLint、Prettier 与 diff 检查通过。
- 后续采用：新建项目记录包含本能力的实际不可变 quick-start SHA；既有项目按自己的 adapter、真实消费者与套件验证，不以源相同或来源通过代替目标验收。不可变 newQuickStartRef 为 `99a176da743c725bce96f45070850ac1555eab63`；后续仅文档提交不改变该运行时来源。

## 未准入候选经验（不属于当前清单）

本段只保存未来规划输入，不属于上方“当前清单”，也不进入 component catalog。候选能力均为 `local consumer = none`，当前仓库没有实现或本地运行时验证；来源证据等级不能替代未来消费页的 adapter 和测试。

### `directory-batch-upload-contract`

- **适用条件：** 浏览器目录选择产生一个多文件批次，流程同时包含本地清点、结构/清单解析、远端全量校验、受限并发文件上传和一次业务提交。普通附件字段、单文件替换与不含目录语义的 Excel 导入不适用。
- **候选合同：** 父流程持有原始选择批次；同一 `files` 批次的逐文件回调只能启动一次解析。相对路径是目录内身份的一部分；重新选择时递增 generation/request，使旧解析、校验和上传结果失效。errors、warnings 与 row-level errors 分层，阻断错误不得进入提交。文件上传使用明确并发上限；正式业务请求只发送一次。
- **终态：** `success` 表示响应已确认成功；`partial` 表示响应已确认部分完成，其展示、补偿与重试由具体接口冻结；`unknown` 表示业务请求已开始但结果无法确认，此时禁止自动或手动盲目重放，只能在业务 adapter 提供对账能力时显式只读确认。关闭只清理本地会话，不能宣称撤销已发送请求。
- **来源：** `fzzx-admin` 的 `paper-batch-upload.ts`、`paper-batch-upload-modal.tsx`、对应组件/浏览器测试及论文批量上传计划；当前候选计划见 `gmxgy-admin-new/docs/plans/2026-09-15-1758-docs-directory-batch-upload-contract-plan.md`。
- **证据分级：**
  - `implementation-tested`：relative path 解析、本地结构与分层校验、全量远端校验衔接、受限并发，以及 success/partial 结果展示在来源实现及聚焦/浏览器测试中有证据。
  - `implementation-tested`：一次选择批次的所有权、同批逐文件回调去重、重新选择后的本地重置在来源组件和浏览器/组件测试中有证据。
  - `implementation-untested`：generation/request 对迟到解析或校验结果的隔离已存在于来源实现，但没有把所有迟到时序作为独立来源测试逐一封口。
  - `implementation-untested`：业务请求开始后的 `unknown` 终态与禁止再次提交已存在于来源目录批量上传实现，但目录流程没有直接测试覆盖该分支。
- **Exclusions：** 论文文件名、Excel 列、身份字段、固定大小/数量、课程章节、endpoint、payload、权限、领域状态和值映射均不进入默认合同；敏感标识的脱敏规则由消费页 adapter 决定。
- **晋升触发：** 出现明确本地消费者，并冻结浏览器目录能力、relative path 规则、大小/数量限制、权限、完整远端校验、幂等或对账策略及 partial result 语义后，才可另行评估准入。

### `aggregate-nested-editor-concurrency`

- **适用条件：** 页面同时具有完整聚合对象替换接口、父页未保存 working state、嵌套目标独立保存意图和父子/服务端覆盖风险。普通单 owner `Form.List`、局部 patch、目录批量上传与单一 owner Modal 不适用。
- **候选合同：** 父宿主是聚合 working state 和保存协调的唯一 owner，子编辑器只返回目标草稿与保存意图。最后确认的 server baseline 与 working state 分离；保存前读取最新 baseline，并预检打开时目标相对父 working target 和最新 server target 的删除/业务字段冲突，只在最新 baseline 中替换目标。预检、POST 和对账由同步锁覆盖，父子写操作互斥。
- **成功与对账：** 明确成功后，完整响应只更新 server baseline；working state 只按稳定 ID 合并 canonical target，不整体覆盖父页未保存排序、删除或其他字段。新增目标优先使用响应 ID；信息不足时只读回读，并以 ID 差集或唯一标准化指纹确认，禁止按名称、数组末位或顺序猜测。
- **未知结果：** POST 前的确定失败可以保留输入并重试；POST 已发且结果 unknown 时只允许 GET 对账，禁止盲目重放。无法唯一确认时进入只读同步态。前端预检不能关闭 GET→POST 竞争窗口；严格并发安全仍依赖后端 version、ETag、条件写或目标级接口。
- **来源：** `gmxgy-admin-new` 的 `continue-course-project-form-page.tsx`、`continue-course-project-value.ts` 及对应测试；上游计划为 `docs/plans/2026-09-08-1121-refactor-chapter-drawer-workflow-plan.md`，当前候选计划见 `fzzx-admin/docs/plans/2026-09-15-1758-docs-aggregate-editor-concurrency-contract-plan.md`。
- **证据分级：**
  - `implementation-tested`：server baseline/working state 分离、父宿主协调、只替换目标的整包保存、服务端目标冲突预检、同步保存锁、明确成功后的目标级合并和新增 ID 对账在来源实现及测试中有证据。
  - `implementation-tested`：父页未保存排序、删除和其他字段不被 canonical target 合并整体覆盖，在来源纯函数与页面测试中有证据。
  - `plan-only`：打开快照与父 working target 的双侧冲突预检是候选合同要求；未来消费者仍需按自己的父写入模型验证。
  - `plan-only`：POST timeout/断网后的 unknown 禁止重放仅有上游计划合同；来源实现不能证明该分支，禁止把保存后回读或 `sync-uncertain` 拔高为 POST unknown 保护。
- **Exclusions：** 课程章节字段、论文文件名、Excel 列、身份字段、endpoint、payload、权限、领域状态、指纹字段与 version 策略均不进入默认合同。
- **晋升触发：** 出现满足全部适用条件的本地消费者，冻结稳定身份、冲突字段、对账与 unknown 恢复语义，并由运行时测试覆盖父工作态保留、双侧目标冲突、同步锁、目标级合并及 POST unknown 后不重放；严格并发声明还必须有后端条件写或目标级接口证据。

## 2026-09-16 衍生项目 changed-only 采用审计

### 冻结边界

- `oldQuickStartRef`: `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`。
- `newQuickStartRef`: `2a28631bb5954c5514bc0885d174ab38de8632e5`。
- `git merge-base --is-ancestor old new` 返回成功；`old..new` 仅包含本轮批准的操作列、PDF、模板、审计和配套规则/测试路径。
- 实施前已有的 8 个文档 WIP 未进入新提交；它们仍保留在 quick-start 工作树，原始 patch 指纹为 `3199299f0c52fab30ba5485e592220f092de087b01eb17dc6ded7b31df6022e5`。
- 本节只读取目标仓 committed `HEAD`、身份资料和 status；没有修改、提交或推送目标仓。

### 项目身份、refs 与 dirty gate

| Project identity                                                                                                                              | Target ref                                                            | Adopted quick-start ref                                                                                             | Dirty state / overlap                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/Users/studio/Documents/GitHub/gmxgy-admin-new`; `gmxgy-admin-new`; `https://codeup.aliyun.com/64c8abb277915b977f7b95d5/gmxgy-admin-new.git` | `feat-lunwen@94e7c0eeb506a6fbfaf76be11b9de3bac516b006`                | `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`，由 `docs/ai/shared-capability-sync.md` 和历史增量审计计划确认           | dirty：`.agents/memories/*`、`docs/ai/{ai-rules,component-catalog,legacy-page-migration-checklist,legacy-page-migration-error-patterns,list-action-guidelines,list-migration-rules,shared-capability-sync}.md`、`docs/testing-standards.md`、`src/pages/course/{course-chapter-resource-editor,course-content-orchestration,course-edit-page,course-unclassified-resource-panel,types}*`，另有三份未跟踪计划。规则、目录、测试标准和候选登记与四项能力落点重叠，相关行停止结论。 |
| `/Users/studio/Documents/GitHub/fzzx-admin`; `fzzx-admin`; `https://codeup.aliyun.com/64c8abb277915b977f7b95d5/fzzx-admin.git`                | `feat-lunwen@6ce5c5a66135be2d5d2a2e3e6924458b76bad46f`                | `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`，由 `docs/ai/shared-capability-sync.md` 确认                             | dirty：`docs/ai/legacy-page-migration-error-patterns.md`、`docs/ai/shared-capability-sync.md`，以及未跟踪 `docs/plans/2026-09-15-1758-docs-aggregate-editor-concurrency-contract-plan.md`。均与本轮规则或候选登记落点重叠，四项能力停止结论。                                                                                                                                                                                                                                    |
| `/Users/studio/Documents/GitHub/shoppp/apps/admin`; `shoppp/apps/admin`; `git@github.com:hashencode/shoppp.git`                               | `codex/fix-new-arrival-icon@602f452eb755d94b142ecbb69318f746f8d0d2e2` | `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`，由 `apps/admin/docs/ai/shared-capability-sync.md` 确认                  | dirty 覆盖 `apps/admin/{e2e/catalog.spec.ts,src/pages/catalog/catalog-form-page*,src/pages/settings/launch-settings-page*,src/services/catalog/api.ts,src/shared/i18n/translations.ts}`，以及 `apps/api`、`apps/storefront`、根级 docs、contracts、db、tools 的产品/发布 WIP。操作列、FilePreview 和目录上传落点不重叠；聚合嵌套编辑器可能落入 catalog form/API，故该候选停止结论。                                                                                              |
| `/Users/studio/Documents/GitHub/sentry-lite/web`; `sentry-lite/web`; `git@github.com:hashencode/sentry-lite.git`                              | `codex/admin-dev-port-3004@757cbf8bc0d5ec26d202d2e67c009e593ba94349`  | `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`，由 `third_party/codex-admin-quick-start/5b732ffd.../manifest.json` 确认 | clean；无 overlap。                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/Users/studio/Documents/GitHub/oooooa/apps/pc`                                                                                               | `unknown`                                                             | `unknown`                                                                                                           | 目标路径不存在，身份和 refs 不可验证。                                                                                                                                                                                                                                                                                                                                                                                                                                           |

共同 adapter/exclusions：所有目标继续持有自己的 endpoint、payload、权限、菜单、路由、品牌、国际化和领域状态机；操作列不得复制 quick-start 示例动作，FilePreview 不扩展到 Office、直播或领域播放器；两个候选不得复制论文、课程或商品字段，也不得在缺少幂等/对账证据时宣称严格并发安全。

### 采用矩阵

| Project             | Capability                            | Delta evidence                                                                                          | Committed consumer / target evidence                                                                          | Evidence level                                                 | Result                    | Risk and next step                                                                                                                          |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `gmxgy-admin-new`   | `bounded-row-action-layout`           | quick-start `list-row-actions*`、`resolve-action-column-*`、Standard/Modal recipe、`table-width-audit*` | HEAD 已有 `ListRowActions`、`resolveActionColumnLayout`、大量 Standard/Modal 消费、Browser Mode 和 audit 测试 | `implementation-tested`                                        | `blocked-dirty-overlap`   | 规则、catalog、testing 文档 dirty；清理或提交 WIP 后重审。HEAD 实现已覆盖运行时主合同，但不得把当前工作树文档视为已采用新 audit hardening。 |
| `gmxgy-admin-new`   | `file-preview`                        | quick-start `file-preview*`、`pdf-preview-fallback*`                                                    | HEAD 已有 PDF.js→native→download、source/session、abort/revoke 与 UploadFormItem 消费测试                     | `implementation-tested`                                        | `blocked-dirty-overlap`   | capability catalog、sync 与 testing 文档 dirty；清理后仅复核 Page load/render error、native fetch timeout/credentials 等新硬化差量。        |
| `gmxgy-admin-new`   | `directory-batch-upload-contract`     | quick-start 候选规则，无实现                                                                            | HEAD 未发现目录选择/`webkitRelativePath` 消费者                                                               | `none`                                                         | `blocked-dirty-overlap`   | 候选登记文件和未跟踪计划重叠；清理后预期为 `candidate-only / not-applicable`，本轮不提前抽组件。                                            |
| `gmxgy-admin-new`   | `aggregate-nested-editor-concurrency` | quick-start 候选规则，无实现                                                                            | HEAD 的 `continue-course-project-form-page.tsx`、`continue-course-project-value.ts` 及测试提供来源证据        | `implementation-tested`（POST unknown 禁重放仍为 `plan-only`） | `blocked-dirty-overlap`   | sync/规则文档 dirty；清理后仅登记来源证据，不把候选晋升为共享组件。                                                                         |
| `fzzx-admin`        | `bounded-row-action-layout`           | 同上                                                                                                    | HEAD 已有 bounded resolver、ListRowActions、多个真实列表消费者、Browser Mode 和 audit 测试                    | `implementation-tested`                                        | `blocked-dirty-overlap`   | error-patterns/sync dirty；清理后复核 reachable action 缺失/动态 `contentWidth` 的 strict audit 硬化。                                      |
| `fzzx-admin`        | `file-preview`                        | 同上                                                                                                    | HEAD 已有 PDF.js→native→download 与 UploadFormItem 消费和测试                                                 | `implementation-tested`                                        | `blocked-dirty-overlap`   | sync dirty；清理后只审 Page error、fetch timeout/credentials 等增量。                                                                       |
| `fzzx-admin`        | `directory-batch-upload-contract`     | quick-start 候选规则                                                                                    | HEAD 的 `paper-batch-upload.ts`、modal 和测试是来源实现                                                       | `implementation-tested`（迟到全时序与 unknown 分支仍有缺口）   | `blocked-dirty-overlap`   | 候选登记文件 dirty；清理后保持 `candidate-only`，不得从来源状态推断脚手架准入。                                                             |
| `fzzx-admin`        | `aggregate-nested-editor-concurrency` | quick-start 候选规则                                                                                    | HEAD 无满足完整适用条件的消费者；仅未跟踪计划讨论候选                                                         | `plan-only`                                                    | `blocked-dirty-overlap`   | 未跟踪计划和 sync 正是目标落点；清理后再判 applicability。                                                                                  |
| `shoppp/apps/admin` | `bounded-row-action-layout`           | quick-start bounded runtime、recipe 和 strict audit                                                     | HEAD 有 ListRowActions、catalog/template 消费和旧 `resolveActionColumnWidth`/audit；尚无 bounded 双行合同     | `implementation-tested`                                        | `adopt-via-separate-plan` | 独立计划迁移 resolver/spec/recipe/消费者与 strict audit，保留 i18n、IAM/发布 Modal 和业务动作；建议 L3。                                    |
| `shoppp/apps/admin` | `file-preview`                        | quick-start PDF 三级恢复与 session/resource hardening                                                   | HEAD 有 FilePreview、react-pdf、UploadFormItem adapter 和单元/Browser 测试，但仍是旧单级 PDF 内容路径         | `implementation-tested`                                        | `adopt-via-separate-plan` | 独立计划移植 reducer、native fetch/Blob、timeout/credentials 与 stale-event 测试；不触碰当前 catalog/settings WIP；建议 L3。                |
| `shoppp/apps/admin` | `directory-batch-upload-contract`     | quick-start 候选规则                                                                                    | HEAD 未发现目录批量选择或 `webkitRelativePath` 消费者                                                         | `none`                                                         | `candidate-only`          | 当前不适用；仅在出现真实目录批次业务时重开计划。                                                                                            |
| `shoppp/apps/admin` | `aggregate-nested-editor-concurrency` | quick-start 候选规则                                                                                    | committed catalog form 仅支持单 variant；当前 catalog form/API/schema 正在 dirty WIP                          | `none`                                                         | `blocked-dirty-overlap`   | 不读取 WIP 猜测未来多 variant 编辑器；WIP 固化后再检查完整聚合替换、父 working state 和 nested save 条件。                                  |
| `sentry-lite/web`   | `bounded-row-action-layout`           | quick-start bounded runtime、recipe 和 strict audit                                                     | HEAD 有 ListRowActions、旧 width resolver，6 个真实页面消费者；未发现对应组件/Browser/audit 证据              | `implementation-untested`                                      | `adopt-via-separate-plan` | 独立计划保留 `.js` import、真实 session/IAM 和页面动作，补 bounded resolver 与 fixed/virtual Browser Mode；建议 L3。                        |
| `sentry-lite/web`   | `file-preview`                        | quick-start PDF 三级恢复                                                                                | HEAD 未发现 FilePreview、react-pdf、PDF 上传预览消费者                                                        | `none`                                                         | `not-applicable`          | 不创建占位组件。                                                                                                                            |
| `sentry-lite/web`   | `directory-batch-upload-contract`     | quick-start 候选规则                                                                                    | HEAD 未发现目录批量上传消费者                                                                                 | `none`                                                         | `candidate-only`          | 当前不适用。                                                                                                                                |
| `sentry-lite/web`   | `aggregate-nested-editor-concurrency` | quick-start 候选规则                                                                                    | HEAD 未发现满足完整适用条件的聚合嵌套编辑器                                                                   | `none`                                                         | `candidate-only`          | 当前不适用。                                                                                                                                |
| `oooooa/apps/pc`    | `bounded-row-action-layout`           | quick-start delta 可解析                                                                                | 目标不可访问                                                                                                  | `none`                                                         | `blocked-identity-or-ref` | 恢复可访问路径并验证身份、HEAD、old revision 后另审。                                                                                       |
| `oooooa/apps/pc`    | `file-preview`                        | quick-start delta 可解析                                                                                | 目标不可访问                                                                                                  | `none`                                                         | `blocked-identity-or-ref` | 同上。                                                                                                                                      |
| `oooooa/apps/pc`    | `directory-batch-upload-contract`     | quick-start 候选规则                                                                                    | 目标不可访问                                                                                                  | `none`                                                         | `blocked-identity-or-ref` | 同上。                                                                                                                                      |
| `oooooa/apps/pc`    | `aggregate-nested-editor-concurrency` | quick-start 候选规则                                                                                    | 目标不可访问                                                                                                  | `none`                                                         | `blocked-identity-or-ref` | 同上。                                                                                                                                      |

审计后的四个可访问目标仓 branch、HEAD 与 `git status --short` 必须与上表审计前快照一致；本矩阵本身不授权任何目标仓实施。

## 2026-09-16 用户授权后的下游实施闭环

上节矩阵保留为实施前的 changed-only 快照。用户随后明确授权按“先固化 WIP，再逐仓创建计划和实施”的顺序执行；下表是后续阶段的最终结果，不反向改写原审计证据。

### WIP 固化与边界

- `gmxgy-admin-new` 原重叠 WIP 已先固化到 `835c9a4c24df254637f3e10e82947d38d42bc43e`；`fzzx-admin` 原文档 WIP 已先固化到 `8a2a5ace22bdaaec27a109f2830f5bcef048dd90`。后续能力提交不包含这些既有差量。
- `shoppp` 的既有 WIP 保持在工作树；按能力落点逐项求 dirty 路径交集，不重叠的管理后台能力继续审计和实施，提交只使用显式路径集合。只有当时与 catalog form/API 重叠的聚合嵌套编辑器候选被单项阻断，未读取或提交 WIP 来推断候选能力。
- `sentry-lite` 从 clean `757cbf8bc0d5ec26d202d2e67c009e593ba94349` 开始，保留固定 source + local adaptation patch 的 provenance 模型。
- 全部交付为现有分支的本地提交；没有创建 worktree、推送或 PR。

### 最终采用结果

| Project             | Capability                                                                | Final result                       | Local commit and evidence                                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gmxgy-admin-new`   | `bounded-row-action-layout`                                               | `verified`                         | `68e1adf5478b9c3d87cf21bbcd6420eb5ce6ea93`；保留渐进 warning，部分采用合同缺失宽度时 strict error；38 条聚焦单测、7 条 Browser Mode、`build:test` 通过。strict audit 的失败只来自既有表宽债务，新 action contract 无新增 error。 |
| `gmxgy-admin-new`   | `file-preview`                                                            | `verified`                         | 同一提交；补齐 Page load/render、lazy/render boundary、native credentialed fetch、15 秒 timeout 和资源清理回归。                                                                                                                 |
| `gmxgy-admin-new`   | `directory-batch-upload-contract`                                         | `candidate-only / not-applicable`  | 无本地目录批次消费者，不创建占位组件；`fzzx-admin` 继续作为来源实现证据。                                                                                                                                                        |
| `gmxgy-admin-new`   | `aggregate-nested-editor-concurrency`                                     | `candidate-only / source-evidence` | 继续作为来源实现与计划证据，不在 quick-start 或下游晋升为无消费者共享组件；POST unknown 禁重放仍不拔高为已验证。                                                                                                                 |
| `fzzx-admin`        | `bounded-row-action-layout`                                               | `verified`                         | `6203d672641fcabded34ef4563931a514fc3e949`；39 条聚焦单测、5 条 Browser Mode、strict audit、`build:test` 通过。                                                                                                                  |
| `fzzx-admin`        | `file-preview`                                                            | `verified`                         | 同一提交；补齐与 quick-start 相同的 PDF 反向增量，并保持 UploadFormItem adapter。                                                                                                                                                |
| `fzzx-admin`        | `directory-batch-upload-contract`                                         | `candidate-only / source-evidence` | 论文目录批量上传继续提供来源实现和测试；没有把论文 endpoint、字段、限制或状态复制为通用运行时。                                                                                                                                  |
| `fzzx-admin`        | `aggregate-nested-editor-concurrency`                                     | `candidate-only / not-applicable`  | 无满足完整适用条件的本地消费者，不创建组件。                                                                                                                                                                                     |
| `shoppp/apps/admin` | `bounded-row-action-layout`                                               | `verified`                         | `1d1e33f4`；Standard/Modal recipe、catalog/template 消费者和渐进 strict audit 已适配。10 个聚焦文件 82 条测试、6 条 Chromium Browser Mode、strict audit 和 `build:test` 通过。                                                   |
| `shoppp/apps/admin` | `file-preview`                                                            | `verified`                         | 同一提交；PDF.js → native blob iframe → download、source/session、credential、timeout、abort/revoke 和换源/重开真实浏览器验证通过。                                                                                              |
| `shoppp/apps/admin` | `directory-batch-upload-contract`                                         | `candidate-only / not-applicable`  | 无目录批次消费者。                                                                                                                                                                                                               |
| `shoppp/apps/admin` | `aggregate-nested-editor-concurrency`                                     | `blocked-dirty-overlap`            | catalog form/API 仍有独立 WIP；未将其纳入能力提交，也未从工作树猜测未来适用性。                                                                                                                                                  |
| `sentry-lite/web`   | `bounded-row-action-layout`                                               | `verified`                         | `3984db8`；Accounts 的 420px 操作列收敛为 279px 连续双行，固定 source provenance 可完整重建。5 条聚焦单测、全量 typecheck/build、foundation/fidelity 和真实 management Chromium 流程通过。                                       |
| `sentry-lite/web`   | `file-preview`                                                            | `not-applicable`                   | 无 FilePreview、react-pdf 或 PDF 上传预览消费者。                                                                                                                                                                                |
| `sentry-lite/web`   | `directory-batch-upload-contract` / `aggregate-nested-editor-concurrency` | `candidate-only / not-applicable`  | 均无真实消费者，不创建占位抽象。                                                                                                                                                                                                 |
| `oooooa/apps/pc`    | 本轮全部能力                                                              | `retired-project`                  | 项目已确认删除；历史不可访问记录保留为审计快照，但该项目退出后续下游清单，不再创建计划或重复审计。                                                                                                                               |

### 收口判断

- 本轮有真实消费者且风险收益明确的运行时能力已经在四个可访问目标仓完成；候选合同仍按适用性门禁保留，没有为了“同步”而制造无消费者抽象。
- 下游实现均保留自己的 endpoint、payload、权限、菜单、路由、品牌、国际化、recent-auth 与领域状态机；没有跨仓运行时依赖。
- dirty 状态按 capability 可能修改路径与实际 dirty 路径的交集判断；不重叠 WIP 不要求预先固化，也不延后管理后台能力采用。`oooooa/apps/pc` 已删除并退出未来审计清单。
- quick-start 本身的 8 个既有文档 WIP 在下游提交之后按 L0 单独复核和固化，因此不会污染 `2a28631bb5954c5514bc0885d174ab38de8632e5` 的 old→new 能力差量。

## 回流完成规则

1. 先补能复现当前缺口的测试或审计证据。
2. 实现只复制通用行为，业务合同留在目标项目 adapter。
3. 按 `docs/testing-standards.md` 选择并完成适用的 `L0-L4` 门禁后，才能把本地状态改为 `verified`；运行时能力不得用 `L0` 代替其所需测试、typecheck、构建或 E2E。
4. 计划、测试或外部环境受阻时保持 `adapting`，并记录具体缺口；不得从来源项目状态推断本项目通过。
5. 新建项目与既有衍生项目的采用边界按 [downstream-capability-audit.md](./downstream-capability-audit.md) 执行；没有不可变 old/new quick-start revision 时不得产出正式增量采用结论。

## 2026-10-14 U2 底座本地适配记录（adapting）

本轮从 `999074c7372557141964d2f95b65c63c013d7c76` 的当前 checkout 实施；来源为 `gmxgy-admin-new@d67699abfa8bef071152853aade4bf505986cb83` 的通用 Drawer/spec/controller。来源 WIP 保存/刷新和频道测试只描述行为，实际采用边界与本地证据见 [form-standard-adoption.md](./form-standard-adoption.md) 第6节。

| Capability | 本地结果 | 适配/保留边界 | Adoption |
| --- | --- | --- | --- |
| form-presentation-contract | 权威容器/lifecycle、720布局及现行消费投影对齐；增加可运行 overlay 示例 | 无源业务订单/课程规则，无全局配置引擎；独立/分步示例和 fixture 范围保留 | adapting，待宿主 L4 与不可变版本 |
| crud-form-drawer | 本地三态、dirty/busy/退出与唯一结果刷新通过 focused/browser | fields、完整 payload、dirty/reset 与领域结果由本地页面持有；无通用 Modal 表单 recipe | adapting，待宿主 L4 与不可变版本 |
| form-controller-lifecycle | readonly、同步重复写与迟到详情隔离通过 | 底座 classifier/导航/保存结果/频道保留；其他项目扩展不并入底座 | adapting，待宿主 L4 与不可变版本 |

目标稳定树定向自检为14个unit suites 99条、3个Chromium suites 6条以及 changed-file ESLint；不是全量采用门禁，不从源测试推断目标状态。原未跟踪目录边界计划未修改，未暂存/提交/推送；底座批准 SHA 由宿主完成 L4 后登记。

宿主随后完成底座 L4：全量 60 文件/379 用例、定向 Chromium 3 套件/6 用例、changed-file production ESLint 与 `build:test` 均通过；新增迟到校验提交保护和等价测试类型修正的证据见 [form-standard-adoption.md](./form-standard-adoption.md) 第7节。下一步以能力提交的真实 SHA 进入 U3；目标状态仍独立验收，最终采用版本由 U10 登记。

## 2026-10-14 当前表单来源

本轮三项通用合同（`form-presentation-contract`、`crud-form-drawer`、`form-controller-lifecycle`）在底座的当前状态为 `verified`，批准运行时来源为 `dee59a3c6f3a4ec999c40e392956bab053a48c8c`。第U2节的 `adapting` 是历史阶段记录。最终底座门禁为60文件383项unit、含类型检查的`build:test`和改动ESLint通过；未变的Browser闭包6项沿用本轮证据。后续文档提交不改变该运行时来源身份。

F3基础页返回/存活保护和F4保存前中性取消由真实目标消费者反馈回流，没有新增通用Modal框架或配置机制。具体来源证据、失败归因和本地门禁见 [form-standard-adoption.md](form-standard-adoption.md) §8–11。各下游仍有独立适配、业务验收和提交边界；底座verified不传播为下游verified。

本轮五项目最终实现身份及各自门禁在[统一表单实施矩阵](downstream-capability-audit.md)登记；实际简化与代码复核已完成并处理确认问题。运行时来源固定，文档提交不改源码pin；目标阻塞或混合WIP按各仓证据记录，不由底座verified覆盖。

## 2026-10-15 Card 布局能力

用户已授权本次底座与在用后台的布局采用，范围及保留项见 [实施计划](../plans/2026-10-15-0134-refactor-card-layout-sync-plan.md)。本轮批准的不可变运行时来源为 `4369688c2bf2190043c12ba5a6888c39170969fe`，来源项目的共享列表实现为 `gmxgy-admin-new@94e2d7365bbadcb09fb50165b03d9075f662636e`。后续汇总文档提交不改变此运行时来源。

| Capability ID                 | 通用合同与权威入口                                                                                                                                                                             | 底座验证                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `card-workspace-layout`       | 按直接操作关联归组；查询/选择/内容及编辑/实时预览可共享 Card。仅同一记录或提交按钮不足以合并独立模块。规则见 `development-rules.md` 与 `page-guardrail-recipes.md` 的 Card 分区条款，不在此重复间距细则 | L0 规则与 metadata 核对通过；具体工作区须由目标侧独立验证                                       |
| `standard-list-card-sections` | 本地 `StandardListPageRecipe` 查询、非空业务摘要、结果共 Card；16px 分区、主题横线、省略空区；顶部指标及前后插槽保持外部边界                                                                   | L3：3个 unit suite、24项，1项真实 Browser，含完整类型检查的 `build:test` 及改动代码质量检查通过 |

底座现有 table-query 示例直接继承 recipe，未新增演示路由或业务依赖。权限、动态标题、工具栏、查询/重置、分页、偏好、虚拟滚动及 Drawer 保持原合同。详见 [底座能力与页面证据](card-layout-adoption.md)。

各目标在自己的 recipe 上增量采用，不整文件覆盖：扶助学保留筛选 ref 与分页扩展，医院保留 partial 恢复与表单导航，Shoppp 保留 locale/版本/最近认证与 cursor，Sentry 保留来源重建、会话、operationId 与 copy-once owner。目标门禁、消费页、独立模块与限制分别登记于 [Card 布局实施矩阵](downstream-capability-audit.md#2026-10-15-card-布局实施记录)。底座通过不传播为目标通过，也不表示产品发布或人工视觉批准。


### 2026-10-23 U2/U6 最终复核

底座最终 L3 为 **64 unit、19 Browser、build:test（含类型检查）**通过；ESLint、改动格式与 diff 检查通过。完整复核 run `20261023-181440-16e04f47` 的两项 P2 已修复，并补齐相同元数据 File 重排/精确移除证明。原生按钮列表的文件名允许 flex 收缩，避免真实 fieldset 被长名撑宽；四仓共享 CSS 一致。源码未新增领域 adapter、跨仓依赖或新路由。

初次回流版本 df4670f 的 59/19 是历史门禁；最终运行时来源为 `99a176da743c725bce96f45070850ac1555eab63`，后续文档提交不改变该 pin。下游最终提交、独立门禁与不适用结论见 [采用矩阵](downstream-capability-audit.md#2026-10-23-上传展示同步最终采用矩阵)。

## 2026-10-23 上传基础能力预先采用范围

用户补充确认：所有在用的 quick-start 衍生管理后台，即使暂无上传业务消费者，也先同步已有的通用上传组件和样式。新建项目直接继承已固定的来源；既有项目按本地规范、国际化、构建与来源合同适配。组件验证通过与业务工作流采用分开记录，不新增占位业务页面、演示权限或预设业务上传端点。先前按消费者缺席登记的 Sentry 不适用结论属于历史批次，补充采用结果见 [衍生项目采用矩阵](downstream-capability-audit.md#2026-10-23-上传基础能力补充采用)。

## 2026-11-20 PDF 兼容构建回流

`file-preview` 增量采用同版本 legacy 主线程与 Worker、应用 base 下的中文 CMap 静态资源，以及无新 API/无原生查看器时的实际绘制回归。保留既有 lazy、三级失败恢复、下载和会话资源生命周期；没有版本降级或新增依赖。

本仓基线 `5db82a029d059b8ff2fae919b29ee34a181b4baf`，本地 L3 实现与验证已完成。具体证据、消费者闭包和边界见 [PDF 兼容回流验收](../2026-11-20-pdf-compat-sync-acceptance.md)。医院记录仅为问题与设计来源；本仓测试与构建独立完成。衍生项目采用时锁定包含本增量的 quick-start 提交，并按各自资源前缀和共享能力采用合同适配，不能整文件覆盖本地行为。
