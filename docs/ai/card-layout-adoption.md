# Card 分区布局同步与采用记录

本轮范围来自 [跨项目计划](../plans/2026-10-15-0134-refactor-card-layout-sync-plan.md)，执行单元 U2。底座起始提交为 `bed1077aebef576bba6d5e3c27eb07926e9e3124`，计划检查点为 `6816561`。既有未跟踪计划未修改或纳入本轮提交。

## 共享能力同步

- 已同步 `ai-rules.md`、`page-guardrail-recipes.md` 的合并条件、独立模块和间距规则，并补充 catalog 与 recipe metadata 的采用说明。
- `StandardListPageRecipe` 查询、可选业务摘要、列表共用一个 Card，分区内边距 16px，分割线使用 `theme.useToken()`。无查询不创建空区；摘要 owner 无内容时返回 `null`。
- 标题、权限动作、工具栏条件分隔、查询/重置、分页、虚拟滚动、错误恢复和前后插槽合同保持。未复制来源项目的业务权限或函数式 `renderAfterContent` 扩展。

验证选用 **L3**：共享 recipe 影响模板示例。证据先行：强化既有手动查询用例，以同一 Card 所属关系覆盖查询、摘要和列表，同时验证顶部指标及尾部反馈独立；原布局在查询区 Card 所属断言处失败，改动后通过。

| 检查             | 命令/范围                                                                         | 结果                                                               |
| ---------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 受影响组件与示例 | `bun run test`，recipe、CRUD 保存刷新回归、table-query-page 三个 suite            | 3 个文件、24 条通过                                                |
| 真实浏览器       | `bun run test:browser src/pages/templates/list/table-query-page.browser.test.tsx` | 1 条通过；实际 CSS 的 16px 内边距、1px 横线及 720px 抽屉可读性通过 |
| 类型与构建       | `bun run build:test`，已包含 `tsc -b`                                             | 通过；不重复执行独立 typecheck                                     |
| 改动文件质量     | 三个 TSX 的 ESLint、Prettier；`git diff --check`                                  | 通过                                                               |

原始日志位于来源工作区 `gmxgy-admin-new/.artifacts/verification/2026-10-15-card-layout-sync/` 的 `starter-*` 文件，不纳入 Git。

## 页面采用

`src/pages/templates/list/table-query-page.tsx` 已直接消费 recipe，随共享能力生效，无需制造额外业务页或重复页面布局代码。示例动态选择标题、批量操作、表格设置和详情抽屉沿用原合同，组件测试及真实浏览器抽屉验证通过。

底座本轮只有标准查询列表示例受影响，按本次图库要求不提供普通查询列表的前后截图。独立表单、详情、指标和图表不因本规则自动合并。

## 2026-10-15 后续同步完整性复核

上文保留首轮采用事实；本节记录后续按五项重新核对的结果。 复核起点: `5a06d645e3d1de45ca87bd41b80fa207a72f5e7e`.

| 核对项 | 本轮结论                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 规范   | `ai-rules.md`、guardrail §2.1/§3.1、recipe/catalog metadata 一致；合并条件、独立模块、16px/空区、主题线和24px场景参考均已具备，相关迁移说明没有双 Card 冲突。 |
| recipe | 真实共享 render 完整；保留角色权限、工具栏条件分隔、动态标题、查询/重置、分页/虚拟滚动及前后插槽。本次不改实现或 spec。                                       |
| 测试   | 补强原无查询用例：undefined/null 摘要均只剩含结果的单一区域，无查询表单；防止空分区回退。                                                                     |
| 示例   | 既有 table-query 直接引用本地 recipe，无业务消费者；已有持久 Browser 覆盖真实 CSS 与720px详情，未新增演示路由。                                               |
| 消费页 | 重新按实际 JSX 与 barrel 查得0业务文件、1模板。ModalListPageRecipe 已在 Modal 自身内容区组织查询/结果，不新增嵌套 Card。                                      |

本次 L1 聚焦共享 recipe：`bun run test src/shared/template-kit/recipes/standard-list-page-recipe.test.tsx --pool.maxWorkers 1`，15项通过；`bun run typecheck`、改动文件 ESLint/Prettier 通过。既有模板 Browser 的内容未变，沿用首轮证据，不重复计数。运行时来源仍为 `4369688c2bf2190043c12ba5a6888c39170969fe`；本次测试补证不更换下游 pin。

跨仓实际 JSX 消费清单、起点/WIP hash及本轮原始日志保存在源仓 `.artifacts/verification/2026-10-15-card-layout-completeness/`。本轮仅补测试与记录，未新增运行时抽象、容器配置、请求或界面文案。
