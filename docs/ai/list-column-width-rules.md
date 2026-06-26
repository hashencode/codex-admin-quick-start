# List Column Width Rules

适用范围：后台列表页的操作列和关键标识列。

## 1. Core Rule

操作列宽度必须在开发阶段按“同一时刻可见的按钮集合”计算，并写成固定常量。禁止依赖运行时测量撑开列宽。

使用“更多”聚合时，只计算直出的可见动作；折叠菜单中的动作不计入直出宽度。

## 2. Calculation

默认口径：

- 每个中文字符按 `14px`
- 2 字按钮按 `28px`
- 4 字按钮按 `56px`
- 相邻按钮分隔占位按 `13px`
- 额外余量默认 `16px`
- 常规上限默认 `220px`

公式：

```text
sum(buttonTextWidth) + dividerGap * (visibleButtonCount - 1) + 16
```

示例：

- `查看`：`28 + 16 = 44`
- `编辑 + 删除`：`28 * 2 + 13 + 16 = 85`
- `查看 + 编辑 + 更多`：`28 * 3 + 13 * 2 + 16 = 126`
- `查看权限 + 编辑 + 更多`：`56 + 28 + 28 + 13 * 2 + 16 = 154`

## 3. Code Requirements

- 常量命名建议：`ACTION_COLUMN_WIDTH`
- 常量上方写明计算过程
- 注释中的计算结果必须与常量一致
- 互斥动作只计算同一分支可同时出现的一组
- 权限放开时可能同时出现的动作必须纳入计算

## 4. Recipe Helper

recipe 内部会暴露 `resolveActionColumnWidth(baseWidth, maxWidth?)`，用于按表格密度微调基础宽度。

业务页仍需要先给出正确的 `baseWidth`，不要把宽度计算责任推给运行时。
