# 模板 API 文档入口

本仓是通用后台模板，当前 `api.md` 与 `todo.md` 是空占位文件，不是缺失业务接口的证据。2026-10-22 仅增加资料导航，原占位文件和演示实现不变。

## 模板现有内容

- [HTTP 客户端](../../src/infrastructure/http/api-client.ts)：共用请求及错误处理能力；不代表消费项目已配置真实后端。
- [列表示例 API](../../src/pages/templates/list/api.ts)、[表单示例 API](../../src/pages/templates/form/api.ts)与 [MSW](../../src/infrastructure/msw)：用于模板演示及受控验证，不导入消费项目作为业务依赖。
- [演示权限](../../src/infrastructure/auth/permissions.ts)、[路由](../../src/routes/routes.config.ts)：示例角色、路径和权限不能作为衍生项目的授权真相。

## 创建或接入业务项目时

1. 按 [实例化检查单](../ai/scaffold-instantiation-checklist.md) 记录采用 revision，核对项目身份、环境和业务边界。
2. 为该项目在 `api.md` 登记明确的接口契约及资料来源；接口较多时按业务拆文档并从该入口链接。记录 method/path、请求/响应、鉴权、分页、关键业务状态和未验证项，不凭模板猜路径。
3. 实现放在该项目 `src/pages/<domain>/` 的 API 与适配层，运行时公共能力按原规则复用。不得复制来源项目的 endpoint、权限键、菜单、品牌或访问凭据。
4. `todo.md` 只记录该项目已识别的接口缺口；没有缺口不补造内容。测试与运行证据由消费项目自行取得，来源通过数不替代本地验收。

接口约束仍按 [协作约定](../ai/development-rules.md) 的原 BaseData 策略和 [页面规则](../ai/development-rules.md) 执行；空占位不授予真实接口调用或业务写入权限。本轮未实例化新项目、未连接后端，也未新增定时任务。
