# 统一表单规范采用记录

本轮在用户确认的五个在用后台统一表单体验。通用规范由底座持有，各项目继续拥有自己的 API、权限、校验、payload、重置、会话和领域状态机。
实施合同来自 `gmxgy-admin-new :: docs/plans/2026-10-14-0025-refactor-admin-form-unification-plan.md`；本文件记录来源、适配边界和目标侧证据，不替代规则或业务合同。

## 1. 来源与底座基线

- 来源 HEAD：`gmxgy-admin-new@d67699abfa8bef071152853aade4bf505986cb83`。
- 回流前底座 HEAD：`bda1b23555eea52f8b998e1c013ab4e0e4cacda7`。
- 来源通用实现：`src/shared/template-kit/recipes/crud-form-drawer-recipe.tsx`、`specs/crud-form-drawer-spec.ts`、`form/use-template-form-controller.ts`；规范为 `docs/ai/ai-rules.md` 第3.1节和 `drawer-form-layout-rules.md`。
- 来源保存/刷新增强测试和60区域回归报告目前含 working-tree 内容，不冒充已提交来源，也不将来源通过数计入目标侧通过数。
- 本次底座批准版本：待底座实现、验证和提交后登记。该版本未产生前，不声称下游完成采用。

## 2. 能力与业务边界

| Capability | Generic contract | Local exclusions | Current evidence |
| --- | --- | --- | --- |
| `form-presentation-contract` | 容器与表单类型分别选型、所有右Drawer720、布局判断、常规footer与结果合同、业务与请求错误分流 | 单页字段尺寸、业务接口/模式/权限、领域安全流程、源项目特定订单/课程布局 | 已确认标准；底座规则适配中 |
| `crud-form-drawer` | 三态字段壳、最新差异关闭策略、同步写锁、上传/附加写保护、实例退出与普通保存结果、每个父内容一次刷新 | dirty/payload基线、业务校验、重置、文案与附加动作由页面提供；凭据结果不用普通成功Modal叠加 | 来源已有recipe和回归；底座实现与本地验证待完成 |
| `form-controller-lifecycle` | readonly行为阻断、迟到详情隔离、初始化与重置接口兼容 | 不增加通用RBAC，不改变目标页面实际读写权限；业务集合仍由页面持有 | 来源详情隔离可复用；底座readonly/重复写补强待验证 |

所有字段、Form外集合、树、上传元数据、动态数组必须继续进入原完整提交和重置合同。
普通创建/编辑、草稿/送审、审核、密码、开户、退款等入口分别冻结自己的可见/可执行条件、校验范围、请求和结果。
业务有结果未知或再认证时保留原operation identity及恢复方式，不能将普通错误提示的“重试”转成盲目重放。

## 3. 五目标基线与适配边界

这里的HEAD只表示2026-10-14开始实施时的目标版本，初始脚手架来源不是最后采用能力版本。
工作区基线和文件SHA保存在来源项目忽略的任务证据目录。下游实施前重取状态；只处理本次拥有的差量。

| Target | Starting HEAD | Adaptation boundary | Existing work | Adoption |
| --- | --- | --- | --- | --- |
| `gmxgy-admin-new` | `d67699abfa8bef071152853aade4bf505986cb83` | 已有大部分Drawer与选型；对照原60区域及新增规范收口缺口 | 记忆治理、规范及表单回归等既有修改保持，按文件/段落交集处理 | 待本地增量验证 |
| `fzzx-admin` | `887447edc6585a4a6ae4c6f5e5e1f20179dc1ee9` | 普通维护迁Drawer，轻量操作保留Modal；教师双提交、旧系统登录/跳转、排考和批量流程保持 | 既有ERRORS.md不纳入能力提交 | 待底座版本与本地适配 |
| `monitoring-admin-for-tcm-hospitals` | `10ad81a07fe6713ca37e4609d66a48f2f0432214` | 医院/专家已有Drawer先统一交互；开户凭据、密码409及本人会话退出保持 | 账号form及测试已有修改，不作首个试点，不覆盖 | 待底座版本与本地适配 |
| `shoppp/apps/admin` | `13a0beba031c945b702820d39a436c8e03a932ea` | 只改Admin；IAM、轻量Modal及工作空间分别整改，locale/version/idempotency/发布状态保留 | 开始时clean；不接管API、storefront和根产品计划 | 待底座版本与本地适配 |
| `sentry-lite/web` | `c22dd0f7e84ecfb3c3fc553b616912d04d7fc0ed` | 只采用真实消费者所需能力；无业务右Drawer不预装recipe；保留reauth/copy-once/operationId及来源重建 | 开始时clean；历史third_party包冻结 | 待底座版本与本地适配 |

`oooooa/apps/pc`继续为retired-project；用户明确本轮不纳入`training-management-admin`。

## 4. 页面与入口合同

逐文件范围以批准计划的Appendix FZ/MH/SP/SL和gmxgy原60区域报告为基线。每文件可能承载多个业务入口，实际迁移前以当前源码、适配层和现有测试拆开记录：

- 主入口容器与合法旧独立入口；mode、资源键、来源query、base path和returnPath。
- 可见条件、disabled条件、执行键和fallback键；readonly附加动作不等于普通保存。
- 校验字段与完整payload分别核对；外部集合、树、上传状态及元数据列入dirty/reset/busy。
- 写结果、关闭、成功反馈、刷新各有唯一owner；当前页reload与跨标签频道不叠加。
- 课程学员picker只回传草稿；班级学员picker确认执行原添加写请求，不能用“选择器”统一成零写。
- 教师草稿/送审、专家开户、Sentry安全恢复和大型工作空间分别保留原合同。

分类、批次与验证证据互相对应，分类数量等于清单总数；待验证保留，不以试点或来源测试替代目标验收。

## 5. 验证与采用

文档基线按L0检查；共享能力按目标真实consumer闭包选择L3测试；底座批准版本按计划执行L4收口。
目标只有完成自己的适用门禁和来源重建，才能登记verified与实际adopted revision。
若旧采用版本无法证明，记录unknown并对该能力做完整目标比较，不伪造old→new增量采用结论。
本轮记录未授权推送或发布；各仓独立保留diff、测试和提交证据。
