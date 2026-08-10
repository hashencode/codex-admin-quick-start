---
title: 修正上传组件自动展示与默认文件类型 - Plan
type: fix
date: 2026-08-10
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# 修正上传组件自动展示与默认文件类型 - Plan

## Goal Capsule

- **Objective:** 让 `UploadFormItem` 默认仅接受图片，并在自动模式下根据实际回填文件决定卡片或列表展示，同时保留显式模式和文档上传兼容性。
- **Authority:** 用户本轮确认的展示与默认类型规则优先于 2026-07-29 回流计划中仅按 `accept` 推断的旧合同。
- **Execution profile:** 仅修改共享上传组件及其测试；当前仓库没有生产消费点，不引入业务页面或上传 adapter。
- **Stop conditions:** 不改变上传 endpoint、值序列化、压缩、预览、readonly、删除、并发或错误恢复合同。
- **Tail ownership:** 完成组件单测、Browser Mode、类型检查和构建；不提交、推送或发布。

## Product Contract

### Summary

共享上传组件当前默认允许 PDF 与图片，自动模式又只检查 `accept`，因此默认及混合类型场景都会使用列表，即使实际回填的是图片。本次把默认类型收紧为图片，并让实际文件 URL 参与自动展示推断。

### Requirements

- R1. 默认 `accept` 仅包含 JPG、JPEG、PNG。
- R2. 展示优先级保持为显式 `displayMode`、兼容 `listType`、自动推断。
- R3. 自动推断时，实际回填文件中只要有一个可识别图片，整个上传区使用卡片；没有图片时继续按 `accept` 推断。
- R4. 混合或非图片 `accept` 在空值、纯文档值和未知文件值时使用列表；纯图片 `accept` 在空值时使用卡片。
- R5. 外部 `beforeUpload` 未拒绝且处理后的候选文件仍不匹配 `accept` 时，显示明确的格式错误；`UploadFormItem` 自身不新增或清除文件项、不触发 `onChange`，候选文件也不进入压缩或上传请求。
- R6. 显式 PDF、Office 或其他文档支持仍由调用方完整声明，不依赖共享默认值。
- R7. 表单值、预览、删除、readonly、压缩和并发上传行为保持不变。
- R8. 外部业务 `beforeUpload` 的既有拒绝与文件转换语义保持不变；返回 `File` 时其文件名和 MIME 是候选文件元数据，返回无名称 Blob 时沿用原文件名。共享组件对候选文件执行类型校验，并仅对自身的类型拒绝使用 Ant Design 列表忽略语义。

### Acceptance Examples

- AE1. 默认配置且没有值时显示图片卡片触发器，文件输入只声明 JPG、JPEG、PNG。
- AE2. `accept=".pdf,.jpg"` 且值为 PDF 时显示列表；值为带查询参数的 JPG 时整体切换为卡片。
- AE3. 多文件值为 PDF 与 PNG 混合时整体显示卡片，非图片文件仍使用既有统一预览。
- AE4. `displayMode="button"` 或 `listType="text"` 即使回填图片也保持列表；显式卡片即使回填 PDF 也保持卡片。
- AE5. 外部钩子处理后仍不匹配 `accept` 的候选文件会显示格式错误，且 `UploadFormItem` 自身不新增或清除列表/卡片项、不触发 `onChange`、压缩或 `uploadFile`；显式允许的 PDF 可以正常上传。

### Scope Boundaries

- 包含共享组件的默认值、自动展示推断、上传前类型校验和对应测试。
- 不新增生产消费点，不修改文件预览实现，不扩大默认支持的图片格式。
- 不处理无扩展名签名 URL 的 MIME 探测；未知 URL 继续回退到 `accept` 推断。
- 不改变单文件字段对逗号字符串的既有解释。

## Planning Contract

### Key Technical Decisions

- KTD1. 规范化后的受控值是自动展示推断的数据源；通过 memoized URL 列表避免渲染和 effect 重复解析。
- KTD2. 图片识别沿用共享组件现有扩展名集合，并忽略 URL 查询参数和 hash；不发起网络请求探测内容类型。
- KTD3. 实际图片只影响 `auto` 分支，显式 `displayMode` 与 legacy `listType` 保持最高优先级。
- KTD4. 空值或无法识别的 URL 不强行判为图片，继续使用 `accept` 的图片限定判断。
- KTD5. 外部 `beforeUpload` 先按既有合同拒绝或转换文件；共享 `accept` 校验随后作用于候选文件，并发生在图片压缩与 `customRequest` 之前。外部返回 `File` 时保留其 `name/type`，返回无名称 Blob 时沿用原文件名；组件不根据 MIME 自动改写文件名。候选类型不匹配时提示错误并以列表忽略语义结束，保证组件受控文件列表和 `UploadFormItem.onChange` 不变；外部钩子自身的业务副作用由调用方负责。
- KTD6. 2026-07-29 回流计划保留为历史记录；本计划作为其展示合同的纠正性后续，不回写旧计划。

### Sequencing

先以测试刻画新旧优先级和类型校验，再修改推断与校验逻辑，最后运行 Browser Mode 与全量门禁。

## Implementation Units

### U1. 修正 UploadFormItem 自动推断与默认类型

- **Goal:** 在不改变外部 API 的前提下完成默认图片类型、实际值优先的自动展示和 `accept` 强校验。
- **Requirements:** R1-R8；AE1-AE5。
- **Dependencies:** 无。
- **Files:** `src/shared/components/upload-form-item.tsx`、`src/shared/components/upload-form-item.test.tsx`。
- **Approach:** 复用现有值规范化、图片后缀和 `accept` 解析逻辑；只增加完成新合同所需的派生值和匹配判断，不新增共享抽象。
- **Execution note:** 先把现有“混合 accept 必定列表”的断言改成值感知场景，再实现逻辑。
- **Patterns to follow:** 现有 `displayMode/listType` 兼容顺序、受控值同步 ref、上传前压缩链路。
- **Test scenarios:** 默认空值为卡片；混合 accept 的空值、纯 PDF、纯 JPG、PDF+PNG；数组和多文件逗号值；大小写扩展名及查询参数；混合 accept 与纯图片 accept 下的未知或无扩展名 URL；显式 button/card 与 legacy listType；不受限 accept、扩展名、精确 MIME、图片通配 MIME、空 MIME 的文件名回退；候选文件类型拒绝显示错误，且组件自身不新增临时项、不清除既有文件、不触发压缩、`UploadFormItem.onChange` 或 adapter；外部 `beforeUpload` 的既有拒绝语义不变；原始 HEIC 经外部钩子返回名为 `photo.jpg`、MIME 为 JPEG 的 `File` 后可以继续上传；返回 JPEG Blob 但保留 HEIC 原文件名时仍按扩展名合同拒绝；显式 PDF 成功上传。
- **Verification:** 新增场景通过，既有上传、并发、readonly、压缩和预览用例无回退。

### U2. Browser Mode 与仓库门禁回归

- **Goal:** 证明真实 Ant Design Upload DOM 中的卡片/列表切换和文件选择行为与单测一致。
- **Requirements:** R2-R5、R7-R8；AE2-AE5。
- **Dependencies:** U1。
- **Files:** `src/shared/components/upload-form-item.browser.test.tsx`。
- **Approach:** 在现有 Browser Mode 用例中覆盖混合 accept 回填图片、纯文档和显式覆盖，不引入新页面。
- **Test scenarios:** 混合 accept 从空列表回填 JPG 后出现 picture-card；回填 PDF 保持 text list；PDF+PNG 混合值整体显示 picture-card 且非图片仍可统一预览；显式列表不被图片值覆盖；显式 card 回填 PDF 仍是卡片；不支持类型显示错误、不新增列表项且保留已有项，同时不调用上传 adapter；显式允许的 PDF 可以成功上传。
- **Verification:** Browser Mode、类型检查、全量单测和测试构建全部通过。

## Verification Contract

| Gate | Scope | Command | Done signal |
|---|---|---|---|
| Focused component | U1 | `bun run test -- src/shared/components/upload-form-item.test.tsx` | 新旧组件场景全部通过。 |
| Browser Mode | U2 | `bun run test:browser -- src/shared/components/upload-form-item.browser.test.tsx` | 真实 DOM 展示与拒绝行为通过。 |
| Type safety | U1-U2 | `bun run typecheck` | TypeScript 无错误。 |
| Full regression | U1-U2 | `bun run test` | 全量测试无回退。 |
| Build | U1-U2 | `bun run build:test` | 测试环境构建成功。 |

## Definition of Done

- 默认上传类型为 JPG、JPEG、PNG，不再隐式允许 PDF。
- 自动模式对混合 accept 的实际图片回填使用卡片；混合或非图片 accept 下的纯文档和未知值使用列表，其他无图片值继续按 accept 推断。
- 显式 `displayMode/listType` 优先级保持不变。
- 外部钩子处理后仍不匹配 `accept` 的候选文件不会进入压缩或上传 adapter。
- 候选类型拒绝会显示明确错误，且 `UploadFormItem` 自身不新增或清除文件项、不触发 `onChange`。
- 组件、Browser Mode、类型检查、全量测试和构建通过。
- 生产消费点、上传接口、值序列化、预览和 readonly 合同未改变。
