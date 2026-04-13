# TODOS

## P1 - Scaffold CLI for Admin Template
- What: 提供 `create-admin-page` 与 `create-domain-module` 脚手架命令，自动生成页面骨架、路由契约条目、菜单项和基础测试模板。
- Why: 降低团队新增页面的人肉样板代码成本，进一步压缩初始化和扩展耗时。
- Pros: 一致性更强、上手更快、减少复制粘贴错误。
- Cons: 需要维护代码生成模板，壳层契约变更时需同步升级。
- Context: 当前已接受 Route Contract + Domain Shell，CLI 需在这些结构稳定后实施，避免生成器频繁返工。
- Effort: M (human) / S (CC+gstack)
- Depends on: Route Contract System 与 Domain 目录约定稳定。
