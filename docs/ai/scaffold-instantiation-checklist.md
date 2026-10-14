# 脚手架实例化检查清单

从 `codex-admin-quick-start` 创建业务项目后，先完成本清单，再开始页面迁移或新业务开发。
本清单只用于核对，不授权自动改写未知业务配置。

## 项目身份

- [ ] 已记录实例化所采用的 `codex-admin-quick-start` 不可变 commit SHA；不能只写分支名、tag 显示名或“最新版”。
- [ ] 若基于已包含目标能力的新 revision 创建，已注明无需补做该能力的历史增量审计；若项目早于目标 revision，后续采用按 `downstream-capability-audit.md` 执行。
- [ ] `package.json` 的 `name` 已改为新项目名称。
- [ ] README、`AGENTS.md`、项目记忆中的项目名称和用途已核对。
- [ ] 页面标题、应用名称、favicon、logo 与品牌资源已替换或明确保留。
- [ ] 不再出现其他业务项目名称、域名或部署路径。

## 浏览器与本地存储

- [ ] token、用户信息、主题、列表偏好等 storage/cookie key 使用新项目命名空间。
- [ ] 旧项目遗留 key 的迁移或清理策略已明确，未在不知情时共享登录态。
- [ ] 本地 mock、测试账号和浏览器状态文件未包含真实凭据。

## 环境与接口

- [ ] development/test/production 环境变量名称、默认值和部署注入方式已确认。
- [ ] 开发环境同源 `/api` 与 dev proxy 指向正确后端。
- [ ] 示例 API、mock endpoint、固定域名和来源项目 header 已删除或明确标注为示例。
- [ ] 上传、下载、鉴权和业务 API 均由当前项目 adapter 提供。

## 路由、菜单与权限

- [ ] `routes.config.ts` 只包含当前项目需要的路由与菜单。
- [ ] `permissions.ts` 的权限键、角色和按钮职责来自当前业务权威，不从脚手架示例推断。
- [ ] 公开入口、登录回跳、basename 和部署子路径已验证。
- [ ] 示例页面是否保留已有明确结论；删除示例不影响共享 recipe 和测试资产。
- [ ] 页面目录及依赖遵守 `ai-rules.md` 第 6 节：业务模块不放在 templates，也不导入示例 API、数据或权限。
- [ ] business-map.yaml 分开记录真实业务与模板参考；业务菜单路径及授权来自当前项目合同。
- [ ] 从旧底座升级时先核对本地规则；仅迁移误放的业务目录和引用，保留 URL、接口、菜单及权限行为，不覆盖业务配置。

## 表单标准

- [ ] 任务入口 AGENTS/ACTIVE 消费 `ai-rules.md` 第 3.1 节，无全局“默认独立页/禁止 Drawer”旧偏好。
- [ ] 容器与结构分别选择：普通 Drawer/已选独立页复用三态，轻量 Modal 仅实际模式；无通用 Modal 表单 recipe。
- [ ] 右 Drawer 固定720、布局消费 `drawer-form-layout-rules.md`；仅验不小于720桌面，必要领域流程保留。
- [ ] `overlay-form-page` 的局部 fixture/API/权限只是演示，不能导入业务模块；独立/分步示例保留合法用途；baseData fixture 的 noDrawerEdit 仅表示该演示采用独立路由，不约束一般业务选型。
- [ ] 业务 reset、完整 payload、dirty/busy/session/结果 owner 按页面合同适配，采用记录只计本地证据。

## 验证

- [ ] `rg` 检查旧项目名、域名、storage key、endpoint 和品牌资源无意外残留。
- [ ] 按 `docs/testing-standards.md` 执行实例化收口门禁；build 已包含 typecheck 时不重复单独 typecheck。
- [ ] 至少人工打开登录入口和一个标准页面，核对标题、品牌、路由、主题和浏览器存储。
- [ ] 检查结果记录在项目计划、初始化 issue 或交付说明中。
- [ ] quick-start revision、能力清单、adapter/exclusions 与本项目验证证据已写入可追溯记录；不得用来源项目测试代替本项目验证。
