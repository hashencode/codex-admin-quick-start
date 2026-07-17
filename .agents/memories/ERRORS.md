# ERRORS

## Instructions

- 记录错误现象、根因、修复方式，使用简短中文条目。
- 推荐格式：`- YYYY-MM-DD: [错误] 现象 -> 根因 -> 修复`
- 可跨任务复用的排错策略可加 `#promote`。

## Entries
- 2026-04-28（ai-tools）：`bun run -s <script>` 在当前 Bun 版本不可用，会报 `Invalid Argument '-s'`；改用 `bun run <script>` 或 `bun run --silent <script>`。
- 2026-04-30（gmxgy-admin-new迁移分析）：终端无 `python` 命令，脚本统计会直接失败（`command not found: python`）-> 运行环境未提供 python 别名 -> 统一改用 `node - <<'NODE'` 执行临时分析脚本。
- 2026-04-30（auth-route-guard测试）：组件在测试中报 `React is not defined` -> 文件使用 JSX 但未导入 React，且当前测试链路仍依赖旧 JSX 运行时兼容 -> 在组件文件补 `import React from 'react'`（并 `void React`）后恢复。
- 2026-05-06: 在本项目运行单测应使用 `bun run test <files>`（走 rstest/jsdom），直接 `bun test <file>` 会落到 bun 默认环境导致 `window is not defined`。
- 2026-05-24：运行 `bunx eslint` 时若报 `Cannot find package 'eslint-plugin-unused-imports'` -> 当前环境缺少该 ESLint 依赖，无法直接做 lint 校验 -> 先跑定向测试确认功能回归，后续补装依赖后再执行 ESLint。
- 2026-05-26：`bun run dev:development` 启动时报 `Failed to start dev server` / `[HPM] Missing "target" option` -> `rsbuild.config.ts` 无条件读取 `process.env.API_PROXY_TARGET`，但 `.env.development` 未提供该变量 -> 在 `.env.development` 补 `API_PROXY_TARGET`，或在代理配置缺失时显式兜底/跳过代理。 #promote
- 2026-07-17：命令前置写 `VAR=value command "$VAR/path"` 时路径展开为空 -> shell 会在该临时赋值生效前展开同一条命令的参数 -> 改用绝对路径，或先在独立语句/调用中导出变量。
- 2026-07-17: 当前 Rstest 的 TypeScript `Assertion` 类型未自动合并 `@testing-library/jest-dom` matcher；即使 setup 已加载 jest-dom，直接使用 `toHaveTextContent` / `toAppearBefore` 仍会导致 `tsc -b` 失败。测试中继续使用基础断言，除非后续专门补齐类型集成。
- 2026-07-17: 依赖升级到 TypeScript 7.0.2 后，`typescript` 包不再暴露现有表宽审计依赖的 Compiler API 类型/运行时对象，导致 `tsc -b` 大量报错且 `table-width-audit` 用例读取 `ScriptTarget.Latest` 失败；完成升级前应保持兼容的 TypeScript 5.x，或单独迁移审计器到新的 API 方案。
