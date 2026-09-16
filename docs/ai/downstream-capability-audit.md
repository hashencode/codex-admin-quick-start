# 衍生项目能力采用审计

本文档定义 `codex-admin-quick-start` 新能力如何传播到新建和既有衍生管理后台。审计只形成可复现结论，不授权修改、提交或推送任何衍生仓库。

## 1. 两类项目

### 1.1 新建衍生项目

实例化时记录实际采用的 quick-start 不可变 commit SHA。若该 SHA 已包含目标能力，则不再执行历史 old→new 增量审计；仍需按 `scaffold-instantiation-checklist.md` 完成本项目 adapter、权限、接口和验证。

### 1.2 既有衍生项目

仅审计其已采用的旧 quick-start revision 到待采用新 revision 之间的能力差量。不得以 quick-start 当前工作树、分支名或“最新代码”代替不可变 revision。

## 2. 启动硬门禁

正式审计前必须同时满足：

1. `oldQuickStartRef` 与 `newQuickStartRef` 都能解析为 commit SHA，且 old 是新 revision 的可比较历史边界。
2. new revision 的构建与对应能力验证已经通过。
3. `git diff old..new` 只包含本轮批准的能力差量；若实施前已有 WIP 被带入 new commit，停止审计。
4. 目标仓库身份可验证，并能解析 `targetRef`；来源不明的相似目录不进入矩阵。
5. 记录目标仓审计前 `git status --short`。只有 dirty 文件与目标能力可能修改的文件重叠时，才保存冲突证据并停止该能力结论；不重叠的 WIP 不要求先固化，也不得阻塞其他能力审计。

本轮实施前 quick-start 基线为 `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`。实施开始时已存在的文档 WIP patch SHA-256 为 `3199299f0c52fab30ba5485e592220f092de087b01eb17dc6ded7b31df6022e5`；冻结新 revision 前必须证明这些既有差量没有被本轮 commit 意外吸收。

### 2.1 Dirty overlap 判定

- 先从 capability delta、目标 consumer 闭包和计划中的显式文件清单形成“可能修改路径集合”，再与目标仓 dirty 路径求交集；不得因为仓库整体 dirty 就要求先固化全部 WIP。
- 交集为空时，审计 committed `targetRef`，忽略工作树差量，并在 `dirtyState` 记录“unrelated WIP excluded”；后续实施只暂存和提交能力计划拥有的显式路径。
- 交集非空时，只阻断与交集相关的 capability；同仓其他不重叠能力仍可继续审计。不得读取重叠 WIP 来推断未来消费者或采用状态。
- 非管理后台目录中的产品、API、storefront 或文档 WIP，只要不进入目标 consumer 闭包和可能修改路径集合，就不构成管理后台能力采用的阻塞条件。

## 3. 审计记录字段

每个“目标项目 × capability”至少记录以下字段：

| Field | Required content |
| --- | --- |
| `projectIdentity` | 仓库绝对路径、remote identity（可用时）和项目名称；三者冲突则停止 |
| `oldQuickStartRef` | 该项目上次采用或可信映射的 quick-start commit SHA；未知时填 `unknown`，不得推断 |
| `newQuickStartRef` | 本次审计的 quick-start commit SHA |
| `targetRef` | 审计时目标仓 commit SHA；另记 branch 仅作上下文 |
| `dirtyState` | 审计前后 `git status --short` 摘要、dirty 路径和 overlap 判断 |
| `capabilityId` | `shared-capability-sync.md` 中稳定 ID |
| `deltaEvidence` | old→new 中属于该能力的代码、测试和规则路径 |
| `consumer` | 目标仓真实 import/reference、recipe 或页面消费者；没有则明确 `none` |
| `adapterAndExclusions` | 目标项目必须保留的 endpoint、payload、权限、路由、品牌与领域状态机边界 |
| `evidenceLevel` | `implementation-tested`、`implementation-untested`、`plan-only` 或 `none`；只按目标仓证据填写 |
| `result` | 采用结果枚举，见下节 |
| `riskAndNextStep` | 风险、阻塞、建议验证等级及是否需要独立计划 |

不得用来源仓的测试把目标仓 `evidenceLevel` 提升为 `implementation-tested`。

## 4. 结果枚举

- `already-equivalent`：目标仓已经拥有等价合同和目标侧验证；记录差异后无需修改。
- `adopt-via-separate-plan`：存在消费者且有明确增量价值，需要在目标仓另建实施计划。
- `not-applicable`：无真实消费者，或能力适用条件不成立；保留证据，不创建占位抽象。
- `blocked-dirty-overlap`：目标 dirty 文件与能力落点重叠，无法在不覆盖用户工作时形成可靠结论。
- `blocked-identity-or-ref`：项目身份、old/new quick-start ref 或 target ref 不可验证。
- `candidate-only`：能力仍位于“未准入候选经验”，只记录适用性，不进入采用实施。
- `retired-project`：项目已明确删除或退出维护，不再属于衍生项目清单；保留历史记录，但不进入后续审计、计划或实施。

`already-equivalent` 必须有目标侧实现和验证证据；“看起来类似”不构成等价。`adopt-via-separate-plan` 也不授权在本次审计中修改目标仓。

## 5. Changed-only 审计流程

1. 冻结并记录 old/new quick-start SHA，列出 `git diff --name-status old..new`。
2. 将差量按 capability ID 分组，忽略不属于批准范围的内容；发现混入项立即停止。
3. 对每个目标仓做只读身份、HEAD、status、import/reference 和对应实现/测试搜索。
4. 只比较该 capability 的消费者闭包、adapter 和 exclusions；按 2.1 的路径交集规则排除无关 WIP，不做全仓泛化重构建议。
5. 按字段模板写入矩阵，复核审计前后目标仓 status 完全一致。
6. 需要修改的每个目标仓各自创建计划并重新选择 `L0-L4`；不得批量套用 quick-start 实现。

## 6. 当前能力的审计边界

- `bounded-row-action-layout`：检查目标是否有 `ListRowActions`、标准 list recipe、静态动作宽度组合、table-width audit 和虚拟/fixed-right Browser Mode 消费。业务动作和权限不得复制。
- `file-preview`：检查 PDF.js/native/download 回退、source/session、abort/revoke 和 UploadFormItem adapter。不得把 iframe load 作为绘制成功，也不扩展到 Office、直播或领域播放器。
- `directory-batch-upload-contract` 与 `aggregate-nested-editor-concurrency`：仍为 candidate-only；只有真实业务命中完整适用条件时才建议独立计划，不进入组件目录。

## 7. 完成条件

- 矩阵中每行都包含可解析 refs、目标 consumer 证据、adapter/exclusions、证据等级、结果和下一步。
- 所有目标仓审计前后 `git status --short` 一致。
- 没有修改、提交、推送或创建衍生仓 PR。
- 无法通过硬门禁的目标明确标记 blocked，不生成采用结论。
- 已确认删除的项目标记 `retired-project` 并从未来目标清单移除，不再反复生成 identity/ref blocker。
