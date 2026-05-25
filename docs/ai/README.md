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

- [list-migration-rules.md](./list-migration-rules.md)
- [form-migration-rules.md](./form-migration-rules.md)
- [list-action-guidelines.md](./list-action-guidelines.md)

## 旧页迁移资产

- [legacy-page-migration-checklist.md](./legacy-page-migration-checklist.md)
  - 详细版迁移检查清单
- [legacy-page-migration-pr-self-check.md](./legacy-page-migration-pr-self-check.md)
  - 可直接贴进 PR 描述的完整自检模板
- [legacy-page-migration-pr-self-check-lite.md](./legacy-page-migration-pr-self-check-lite.md)
  - reviewer 快速扫的 10 条必查版

## 推荐使用顺序

1. 先读 [ai-rules.md](./ai-rules.md)
2. 做旧页迁移时，先看 [legacy-page-migration-checklist.md](./legacy-page-migration-checklist.md)
3. 提 PR 前，用 [legacy-page-migration-pr-self-check.md](./legacy-page-migration-pr-self-check.md)
4. reviewer 快速扫，用 [legacy-page-migration-pr-self-check-lite.md](./legacy-page-migration-pr-self-check-lite.md)

