# AGENTS Rules

- 文档总入口见 [docs/README.md](docs/README.md)，任务分类见 [AI 开发导航](docs/ai/README.md)；原规则、必读顺序和授权边界继续生效。

- 核心开发规范统一维护在 [docs/ai/development-rules.md](docs/ai/development-rules.md)；先按本文件的授权边界和原任务顺序读取，旧规则名不再作为独立正文。

## 任务入口

- 所有任务先读 [AI 文档导航](docs/ai/README.md)，按任务类型读取 [协作与执行约定](docs/ai/development-rules.md)相关章节；原执行原则、目录限制、参数默认值、计划输出和 BaseData 约束继续生效。
- 业务实现先输出计划；新页面遵守下列 Mandatory Read Order，旧页迁移遵守导航中的原迁移流程。局部修复或纯文档不自动进入整页迁移。
- 先按 [测试标准](docs/testing-standards.md) 选择并说明 L0–L4，只执行该范围要求的检查；遵守原有升级条件和检查去重规则。
- 本仓是模板：示例接口、角色权限与数据不等于衍生项目的业务事实。接口占位和实例化要求见 [API 导航](docs/api/README.md)。

## Mandatory Read Order (before any business implementation)

1. `docs/ai/development-rules.md`
2. `docs/ai/business-map.yaml`
3. `docs/ai/page-recipes.yaml`
4. `docs/ai/component-catalog.yaml`
5. `docs/testing-standards.md`
6. `src/routes/routes.config.ts`
7. `src/infrastructure/auth/permissions.ts`
