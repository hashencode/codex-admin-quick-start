---
title: Approved Capability Promotion to Quick Start - Plan
type: refactor
date: 2026-09-02
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
execution: code
baseline: f5612de10c738a1212e18f53d9759703566aec33
approval_source: gmxgy-admin-new/docs/plans/2026-09-02-1206-refactor-derived-admin-capability-audit-plan.md
approved_rows:
  - B-Q-02
  - B-QG-11
  - B-QG-15
  - B-Q-17
  - SHOP-QS-09
  - SL-QS-07
  - SL-QS-08
  - SL-QS-09
withdrawn_rows:
  - SL-QS-12
---

# Approved Capability Promotion to Quick Start

## Goal and boundaries

在 `Q=f5612de…` 上吸收已批准的衍生项目通用能力，使 quick-start 成为下一轮可复用基线。只吸收通用合同，不复制 G/F/S/SL 的业务 endpoint、cookie/session、权限键、品牌、i18n 文案、90 天时间窗或 Sentry 安全状态机。

- 业务分类：shared admin infrastructure；不新增业务域、菜单或 API。
- 页面 recipe：沿用 StandardList、Basic/Advanced form 与现有 shell。
- 模块：筛选区、反馈区、认证回跳和 HTTP 错误；不改变表单选型。
- 表单类型：不新增表单；Basic/Advanced 只作为日期范围的现有消费者。
- Reuse：现有 auth guards、TemplateListFilterForm、UploadFormItem、api-client/download、Ant ConfigProvider 与页面 Card。
- Tail：本计划只授权本地实施与验证；commit/push 另行授权，不创建 PR。
- 停止条件：需要真实后端 session/proof、业务错误码、跨 origin 回跳或无法界定静态反馈消费者时停止并复核。

## Implementation units

### Q-U1. 合并站内登录回跳合同（B-Q-02 + SL-QS-08）

- 新增 `src/shared/utils/internal-return-path.ts` 与 `.test.ts`：只接受站内根相对路径，拒绝 `//`、反斜线、scheme/origin，并保留 pathname/search/hash 与 basename 语义。
- 修改 `src/routes/auth-route-guards.tsx`、`src/routes/auth-route-guards.test.tsx`、`src/pages/auth/login-page.tsx`：匿名跳转与登录成功共享 validator；单一所有者消费 `from`，禁止双解码。
- 必测：query/hash round-trip、非法外链、basename、认证/匿名路径、缺失 from 的安全默认入口。

### Q-U2. 完善依赖筛选反馈（B-QG-11）

- 修改 `src/shared/template-kit/list/template-list-filter-form.tsx` 和 `.test.tsx`。
- dependsOn loader 显示 loading；失败展示可聚焦 retry；retry 不提交列表；依赖变化 abort stale，旧失败不得覆盖新成功。
- 保留调用方 loader/onLoadError、现有搜索提交时机和默认宽度。

### Q-U3. 稳定单文件替换状态（B-QG-15）

- 修改 `src/shared/components/upload-form-item.tsx`、`.test.tsx`、`.browser.test.tsx`。
- 替换开始清除旧受控 URL；失败只恢复最后稳定文件；连续替换、删除和多文件 sibling 不得复活过期值。
- 与已有 unmount guard、beforeUpload transformed file 和并发状态机组合验证；不引入 F 的压缩/业务 wrapper。

### Q-U4. 统一 API error envelope 与 cause（B-Q-17 + SHOP-QS-09）

- 修改 `src/infrastructure/http/api-client.ts`、`.test.ts` 和 `src/shared/utils/download.test.ts`。
- 支持现有 flat envelope 与受校验的 nested `{error:{code,message,details}}`；未知 code 降级，保留 status/details/original cause；输入已是 ApiError 时幂等返回。
- `download` 只根据可信 transport cause 启用 fallback；不复制 Shoppp 业务 code 或 G/F 登录清理。

### Q-U5. 建立 Ant App 反馈上下文（SL-QS-07）

- 修改 `src/main.tsx`、`src/routes/router.tsx` 或现有唯一根 provider owner，保证唯一 `ConfigProvider` + `App` 顺序。
- 把生产可达的静态 `message/modal/notification` 消费迁到 `App.useApp()`；已确认入口至少包括 `src/shared/layout/app-shell.tsx`、`src/shared/components/upload-form-item.tsx`、`src/shared/components/file-preview.tsx`、`src/shared/template-kit/list/use-template-list-controller.ts`、模板 list/form 页面与 login。
- 同步对应现有 tests/render helpers；偏好切换先提交 provider state，再在 effect 中单次 announcement。
- 不新增第二套 provider 或全局反馈 singleton。

### Q-U6. 增加日期时间范围归一（SL-QS-09）

- 新增 `src/shared/utils/date-time-range.ts` 与 `.test.ts`。
- 修改 `src/pages/templates/dashboard/analysis-page.tsx`、`src/pages/templates/form/basic-form-page.tsx`、`advanced-form-page.tsx` 及已有相关测试。
- 拒绝不完整/非法/相等范围；正反顺序归一；输出分钟精度 ISO；最大跨度由 consumer 配置；覆盖 UTC、上海、洛杉矶 DST gap/fold。

### Q-U7. 撤回 Card section heading 语义（SL-QS-12）

- 2026-09-02 用户复核后否决该借鉴项：Card 标题不应统一获得 heading 语义。
- 删除 `CardSectionTitle` 及其测试，Analysis 与 AdvancedForm 恢复原生 Card title，避免 Typography heading 改变既有字号、行高与布局。
- `SL-QS-12` 从 `approved_rows` 移入 `withdrawn_rows`，后续下游审计不得传播该能力。

### Q-U8. 来源登记与收口

- 修改 `docs/ai/component-catalog.yaml`、`docs/ai/shared-capability-sync.md`，为八条保留的批准行登记来源 SHA、generic contract、本地排除和验证证据，并移除已撤回能力。
- 反向扫描所有新增 export/consumer，禁止留下未消费的 helper 或 Sentry/Shoppp 产品常量。

## Verification

- 总体选 `L4`：SL-QS-07 触及根 provider 与广泛生产反馈消费者；其余单元先按 L3 focused 执行，最终较广检查只运行一次。
- focused：auth guard/login、filter form、upload jsdom+Browser、api-client+download、date range 及受影响页面 tests。
- Browser/E2E：登录完整回跳与恶意外链拒绝；provider portal/theme；上传替换。
- 最终运行一次 `bun run test` 与 `bun run build:test`；build 已含 typecheck，不再单独运行 `bun run typecheck`。

## Definition of done

- 八条保留的批准行均有行为实现、focused evidence、来源登记和本地排除；B-Q-02/SL-QS-08 只有一套 validator；SL-QS-12 已撤回且无残留实现或目录登记。
- 默认脚手架路由、主题、权限演示和 API base 不变；未引入任何来源项目业务合同。
- 工作树只包含本计划文件和计划内实现；提交与推送仍待用户授权。
