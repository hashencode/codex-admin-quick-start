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

既有能力审计批次的 quick-start 基线为 `5b732ffd17fac02cd10088ba0a1b5ff456e819a7`；2026-10-14统一表单实施的起始版本单列于文末。实施开始时已存在的文档 WIP patch SHA-256 为 `3199299f0c52fab30ba5485e592220f092de087b01eb17dc6ded7b31df6022e5`；冻结新 revision 前必须证明这些既有差量没有被本轮 commit 意外吸收。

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

## 2026-10-14 统一表单实施记录

用户已明确授权在五个在用后台实施同一强制表单规范，包含存量整改。此处记录获授权实施的来源及目标证据，不把只读审计意见当作实施授权，也不从来源通过数推导下游通过。批准运行时来源为 `dee59a3c6f3a4ec999c40e392956bab053a48c8c`，回流前底座为 `bda1b23555eea52f8b998e1c013ab4e0e4cacda7`；来源门禁60文件383项unit、build:test、改动lint及未变闭包6项Browser通过。

采用能力为 `form-presentation-contract`、适用的 `crud-form-drawer`、`form-controller-lifecycle` 及基础页生命周期/中性取消。每个目标按完整表单合同及其真实消费者比较；无法证实该能力的旧采用版本时填unknown，不产出伪造的old→new正式增量审计。Sentry实施前checker明确固定 `5b732ffd17fac02cd10088ba0a1b5ff456e819a7` 来源，历史9f2及后续F2包按实际历史保留，不能把存在的源码包推断为当时active来源。

| 目标 | 本轮已提交实现快照 | 采用/保留边界 | 当前目标证据 |
| --- | --- | --- | --- |
| gmxgy-admin-new | `1df3d4b3d9cc76223403dddcc033491db9f978b6` | 多数容器等价；Shared F3/F4、三处手工校验分流及60区域有界补证；old form-source unknown | 22新增动态+38历史有界；1521全套的旧重置等待失败恢复后受影响62通过，build/lint/原Drawer2 Browser通过。新商城WIP排除，逐行未验证限制保留。 |
| fzzx-admin | `93e30b0d3f457ac35c182d4926c317550e661017`（U7、U6/U5闭包与复核修复） | U6试点、U5 14项、U7 19项；双提交/业务状态/原URL/原上传合同保留；old form-source unknown | 最终全仓100文件951项为947通过/4失败；修正后123受影响分段、课程完整32通过，合并952互异unit分段通过；build:test及32归属代码lint通过。U6 Browser5/U5 Browser3/U7 Browser5按实际批次记录；根StrictMode与卸载晚到校验均有实际先失败证据；复核三修复的3套件86项、build/lint通过，最终957互异unit分段覆盖。 |
| monitoring-admin-for-tcm-hospitals | `4ce73d505a28364400993ec2fa5e47235ea6f5cc` | 8领域+1模板；开户凭据/409/本人会话/选项提交条件本地保留；old form-source unknown | 682互异unit、build/lint、16互异Browser分段通过；新增真实动画凭据交付时序先失败后修复，专家21项unit/7项Browser分段通过。账号5文件闭包与原WIP共同未提交，SMS任务改动排除。 |
| shoppp/apps/admin | `2bcb6f99eca07454433f97897e894db4831351a6` | 36消费者；仅Admin，locale/version/最近认证/幂等邀请/发布和媒体子写保留；old form-source unknown | 原773完整unit通过；简化后73复验、新增两项互斥测试完整14通过，最终775互异unit分段覆盖；build、改动lint、9 Browser通过。未接管API/storefront。 |
| sentry-lite/web | `6d259f2d1ddbd73a84cc276ca490ea2a01f1e861` | 13消费者；无普通右Drawer不装recipe；Basic真消费者采用、其他参考条目不冒充运行时；reauth/operationId/copy-once保留；old active source `5b732ffd17fac02cd10088ba0a1b5ff456e819a7` | 最终来源92文件完整重建、752unit及开发候选前置通过。QA123/125加成员用例恢复分段覆盖124/125；既有danger文字对比度3.26<4.5阻断L4，不能登记完整candidate verified。 |

各仓绝对路径、remote identity、起始/当前HEAD、dirty路径/归属及日志SHA在宿主忽略的实施证据目录保存。本文快照是代码采用身份，不宣称工作树外部WIP或人工视觉/真实业务环境已验证。最终互斥分类和实际采用SHA见各仓消费者/采用记录；代码复核收口单独登记。`oooooa/apps/pc`保持retired-project；用户排除training-management-admin，仅保留fzzx原跨系统兼容依赖。

最终实际简化和代码复核已完成，3项确认问题修复、1项候选经独立源码验证拒绝；源运行时身份不变。上述实现快照全部可解析，本轮只保存本地提交。Sentry完整候选、监测混合账号提交及真实业务/人工视觉验收保留各自边界，不能登记五仓无条件verified。
