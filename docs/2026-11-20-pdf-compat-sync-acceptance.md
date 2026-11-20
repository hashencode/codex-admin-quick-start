# PDF 兼容构建回流验收

日期：2026-11-20。quick-start 本地实现、L3 定向测试、构建和预览验证通过；尚未推送或部署。

## 来源与边界

设计与真机问题证据来自医院监测后台的 `docs/2026-11-19-tablet-pdf-preview-acceptance.md`。本仓回流前基线为 `5db82a029d059b8ff2fae919b29ee34a181b4baf`，实施前工作树 clean；仅采用通用 PDF 构建选择、CMap 资源与对应回归，不复制医院业务接口或附件窗口。

保留 react-pdf 9.2.1、pdfjs-dist 4.8.69 和锁文件。在 Rsbuild、Browser Mode 精确将包主入口解析到同版本 legacy，保留 Worker 子路径；复制 CMap 到 `static/pdf-cmaps` 并按本地 `PUBLIC_APP_BASE` 访问。现有按需加载、PDF.js → native → download、下载鉴权、source/session 和资源释放边界保持。

直接消费者为 FilePreview；二级消费者为 UploadFormItem。对应套件据源码 import/reference 闭包选定，不用来源测试替代本仓证据。

## 验证结果

| 检查              | 结果                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 先复现兼容失败    | 新回归在原配置报 `Promise.withResolvers is not a function`；仅切换 legacy 后，中文 CID PDF 因缺 CMap 未绘出内容           |
| 定向单元/组件测试 | FilePreview、模块加载失败、视频加载失败、fallback、UploadFormItem、VideoPlayer，6 suites / 69 tests 通过                  |
| Browser Mode      | FilePreview、兼容绘制、UploadFormItem，3 suites / 14 tests 通过                                                           |
| 构建              | `bun run build:test` 通过，包含 `tsc -b`                                                                                  |
| 打包组件预览      | 使用本仓实际 Rsbuild 配置和 FilePreview 源码构建独立验收入口，在 `/pdf-preview/` 子路径运行；Chromium 149 共 8 个场景通过 |
| 小米实体平板      | Pad 8 / Android 16 / 澎湃 OS 3.0 / 自带浏览器 20.2.840330、Chromium 135，中文绘制、关闭重开、六页 PDF 末页通过            |
| 质量检查          | 修改代码 Prettier、ESLint、diff 空白检查通过；代码复核无 actionable findings                                              |

浏览器场景首次导入前移除 `Promise.withResolvers`，原生 PDF 查看能力设为 false；覆盖中文绘制与重开、六页 PDF 滚动至末页、损坏文件保留下载出口，以及 1024×768、768×1024、浅/深色。检查实际内容像素，Worker 和两份所需 CMap 请求 200，无页面异常或资源 4xx/5xx。此类 API 缺失模拟不等同于旧内核实测。

小米未改写浏览器能力：实际 `Promise.withResolvers` 已存在、原生 PDF 查看能力为 false。中文页和重开页均命中 33570 个深色内容像素，末页命中 7344 个，未使用 iframe；人工查看截图确认中文文本清晰。CMap 请求均 200。

代码复核 receipt：`20261120-100428-901baa14`。像素断言验证非空页面，不识别每个汉字字形，中文可读性由实际截图补充人工检查。

## 证据与限制

截图和临时验收入口均位于已忽略的 `.artifacts/screenshots/2026-11-20-pdf-compat-sync/`。验收入口只装配本仓共享组件和合成 PDF，使用本仓真实打包配置；它不是已发布管理页面或真实业务附件联验。没有新增生产路由、测试接口或运行时跨仓依赖。

代表证据：

- [桌面中文 PDF](../.artifacts/screenshots/2026-11-20-pdf-compat-sync/1024-light-chinese.png)
- [竖屏多页末页](../.artifacts/screenshots/2026-11-20-pdf-compat-sync/768-multipage-last.png)
- [损坏 PDF 下载恢复](../.artifacts/screenshots/2026-11-20-pdf-compat-sync/768-invalid.png)
- [小米中文 PDF](../.artifacts/screenshots/2026-11-20-pdf-compat-sync/xiaomi-chinese.png)
- [小米多页末页](../.artifacts/screenshots/2026-11-20-pdf-compat-sync/xiaomi-multipage-last.png)

产品界面字符串没有新增或修改。预览中保留既有“PDF 预览加载失败”和“下载文件”，用于说明异常并提供恢复动作；验收入口按钮和合成材料只存在于忽略目录，不进入产品。

本次不声明全部旧浏览器、全部 PDF 特性或线上发布通过。下游各仓仍须分别适配、测试、构建与预览；本仓通过不传播为下游通过。
