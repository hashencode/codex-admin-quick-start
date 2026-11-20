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

本次不声明全部旧浏览器、全部 PDF 特性或线上发布通过。本仓通过不传播为下游通过；各目标的独立适配与验证结果见下表。

## 四仓同步收口

按用户指定顺序，先在 quick-start 冻结运行时来源 `147b4e8f74d1de8cad39e3540baf31e190934a21`，再将其相对 `5db82a029d059b8ff2fae919b29ee34a181b4baf` 的 PDF 增量同步到三个后台。后续本汇总的文档提交不改变该来源 pin。

| 项目                                                                                      | 本地实现提交                               | 定向 unit/消费者                | Browser Mode | 构建                          | 打包组件预览 / 小米真机               |
| ----------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------- | ------------ | ----------------------------- | ------------------------------------- |
| codex-admin-quick-start                                                                   | `147b4e8f74d1de8cad39e3540baf31e190934a21` | 69 通过                         | 14 通过      | build:test 通过，含 tsc       | 8 场景通过 / 中文、重开、六页末页通过 |
| [fzzx-admin](../../fzzx-admin/docs/2026-11-20-pdf-compat-sync-acceptance.md)              | `a7f682cf47e34aa998cf2fd04e564c2886d64eb5` | 183 通过                        | 16 通过      | build:test 通过，含 tsc       | 8 场景通过 / 中文、重开、六页末页通过 |
| [gmxgy-admin-new](../../gmxgy-admin-new/docs/2026-11-20-pdf-compat-sync-acceptance.md)    | `1ae1e3311c29c3fe9314ea8b8a34180c684fbda2` | 172 通过，1 个既有 WIP 用例超时 | 12 通过      | build:test 通过，含 tsc       | 8 场景通过 / 中文、重开、六页末页通过 |
| [Shoppp Admin](../../shoppp/docs/progress/2026-11-20-admin-pdf-compat-sync-acceptance.md) | `d26153f77f5d233f42d382640dd12b238eebd7cc` | 70 通过，含 i18n                | 10 通过      | Admin build:test 通过，含 tsc | 8 场景通过 / 中文、重开、六页末页通过 |

四仓分别运行本地测试与打包组件预览，不累计重复运行或来源测试数。桌面预览前三仓为 Chromium 149，Shoppp 为其本地 Chromium 151；实体设备均为上文记录的同一台小米 Pad 8 / Chromium 135。API 缺失模拟与真实设备结果分开保存，不以修改 UA 代替旧内核实测。

fzzx 保留 `/xxz/` 静态资源前缀，生产和测试 CMap 路径分别适配；Shoppp 按 monorepo 的 app 内依赖与根目录证据位置适配，保留现有国际化；gmx 保留课程编辑 WIP。四仓没有降低 PDF.js 版本、安装新依赖、引入跨仓运行时读取或修改业务请求/权限/下载合同。

gmx 初轮 171/173，通过原超时隔离复验后，继续教育的视频预览用例通过，最终互异通过数为 172。课程编辑 `adds a chapter and lesson without exposing resource operations on the chapter` 仍在 10 秒上限超时；仅恢复原 HEAD 的 PDF 内容文件、保持同一 Rstest 配置和课程 WIP，仍得到同样超时，随后已恢复 PDF 修复。该项未记为通过，未放宽超时或修改业务代码；扩大消费者门禁仍有这一项未通过。

四仓实际 ce-code-review 均完成且无 actionable findings：quick-start `20261120-100428-901baa14`、fzzx `20261120-102048-7e8c9a31`、gmx `20261120-102900-6ca89d0e`、Shoppp `20261120-105539-2e7f5a56`。复核覆盖归属 PDF 代码与证明测试，不代表全分支既有提交审查。最终汇总按 L0 核对，不重复运行已通过的 L3 门禁。

fzzx 的 3 个论文 WIP 路径、gmx 的 8 个课程 WIP 路径逐项 SHA-256 保持，未纳入本次提交；quick-start、Shoppp 实施前 clean，归属修改已本地提交。各仓截图、日志、临时预览配置和打包产物均在忽略的根 `.artifacts` 内，无新增产品路由或临时业务接口。

已恢复平板原有评审页面，停止四个临时预览服务，移除本次 ADB `61165` forward 和 `9850–9853` reverse；保留另一台手机的既有端口映射。未推送、部署、创建 PR 或 worktree。本次预览是实际共享组件与配置的独立打包入口，未声明已部署业务页面或真实后台附件联验。
