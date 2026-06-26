# AI Docs 导航

本目录用于约束 AI 在后台项目中的实现方式，并沉淀迁移规则、检查清单与模板资产。

## 核心规则

- [ai-rules.md](./ai-rules.md)
  - 当前项目的 AI 实现硬约束
- [page-recipes.yaml](./page-recipes.yaml)
  - 页面 recipe 与表单选型基线
- [component-catalog.yaml](./component-catalog.yaml)
  - 可复用组件清单
- [page-guardrail-recipes.md](./page-guardrail-recipes.md)
  - 页面级 guardrail

## 列表 / 表单迁移规则

- [legacy-page-migration-workflow.md](./legacy-page-migration-workflow.md)
  - 从其他后台迁移页面时的执行顺序与取舍规则
- [list-migration-rules.md](./list-migration-rules.md)
- [form-migration-rules.md](./form-migration-rules.md)
- [list-action-guidelines.md](./list-action-guidelines.md)
- [list-column-width-rules.md](./list-column-width-rules.md)
  - 列表操作列固定宽度计算规则
- [legacy-page-migration-error-patterns.md](./legacy-page-migration-error-patterns.md)
  - 迁移高频错误模式与修复方向

## 旧页迁移资产

- [legacy-page-migration-checklist.md](./legacy-page-migration-checklist.md)
  - 详细版迁移检查清单
- [legacy-page-migration-pr-self-check.md](./legacy-page-migration-pr-self-check.md)
  - 可直接贴进 PR 描述的完整自检模板
- [legacy-page-migration-pr-self-check-lite.md](./legacy-page-migration-pr-self-check-lite.md)
  - reviewer 快速扫的 10 条必查版

## 推荐使用顺序

1. 先读 [ai-rules.md](./ai-rules.md)
2. 做旧页迁移时，先看 [legacy-page-migration-workflow.md](./legacy-page-migration-workflow.md)
3. 按页面类型阅读 [list-migration-rules.md](./list-migration-rules.md) 或 [form-migration-rules.md](./form-migration-rules.md)
4. 落地前用 [legacy-page-migration-checklist.md](./legacy-page-migration-checklist.md)
5. 提 PR 前，用 [legacy-page-migration-pr-self-check.md](./legacy-page-migration-pr-self-check.md)
6. reviewer 快速扫，用 [legacy-page-migration-pr-self-check-lite.md](./legacy-page-migration-pr-self-check-lite.md)
