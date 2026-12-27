# 每日食谱 · v0.0.0.08 快照

- 存档日期：2026-12-27
- 版本号：v0.0.0.08（按正常规则从 v0.0.0.07 递增；`VERSION` / `app/build.gradle` versionCode 8 / `Models.kt` APP_VERSION 同步）
- 本轮主题：全端口完善——PWA 安装、夜间深色第六主题、打印 / 导出 PDF、安卓 WebView 壳对齐网页版功能 + release 签名

## 怎么打开

- 直接双击 `preview-v0.0.0.08.html`（单文件自包含，离线可用；二维码/扫码库均已内联）
- 实时共享（房间码）只在线上域名生效：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV
- PWA：线上或本地 `node serve.js` 打开后，在浏览器菜单选择「添加到主屏幕 / 安装应用」即可独立窗口启动、离线可用
- 安卓安装包：项目根目录 `daily-recipe-v0.0.0.08.apk`（11,275,203 字节，release 签名；见项目 `README.md` 与 `CHANGELOG.md`）

## 本版新增

### 1. PWA 安装
- `build-preview.js` 生成 `manifest.webmanifest`：`name`/`short_name` 每日食谱、`display: standalone`、`orientation: portrait`、`start_url`/`scope: './'`、`lang: zh-CN`、`theme_color`/`background_color: #0b1322`、192×192 与 512×512 两个图标。
- 生成 `sw.js`：缓存名 `daily-recipe-v0.0.0.08`；导航请求网络优先、离线回退 `./index.html`；静态资源缓存优先、缺失时网络补缓存；`install` 预缓存 `./`、`index.html`、manifest 与 3 个图标并 `skipWaiting()`；`activate` 清理旧 `daily-recipe-*` 缓存并 `clients.claim()`。
- 图标：`icon-192.png`（来自 `app-icon/android-xxxhdpi-192.png`）、`icon-512.png`（`favicon-512.png`）、`apple-touch-icon.png`（`apple-touch-180.png`），同时写入根目录与 `web/`。
- 模板 head：`<link rel="manifest" href="manifest.webmanifest">`、`application-name`、`mobile-web-app-capable`、`apple-mobile-web-app-capable`、`apple-mobile-web-app-status-bar-style=black-translucent`、`apple-mobile-web-app-title`。
- 页面末尾仅 `http/https` 时注册 `sw.js`（`file://` 单文件跳过），注册失败静默。

### 2. 夜间深色主题（第六套，`night` / `body.theme-night`）
- 画布 `#0a0c10`（`html` `#07090d`）、无光斑（`.ambient`/`.glow` 隐藏）、无模糊（各组件 `backdrop-filter:none`）。
- 实色面板 `#141821` + 1px 描边 `#212838`；顶/底栏 `rgba(12,15,21,0.97)`；弹层 `#12161f`；输入框 `#161b24`；按钮/切换器/箭头 `#1a202c` 描边 `#2a3345`；勿扰标签/胶囊同步深色。
- 文字 `#e6e9f0`、次要 `#8e99ad`、边框 `#212838`；主按钮与强调琥珀 `#e8a94f`（文字 `#0a0c10`）。
- 图表 `--chart-protein:#6ea8fe` / `--chart-fat:#e8a94f` / `--chart-carb:#7dd3a0`，轨道 `#1c2230`，热力图 5 档 `#141821 → #2a3a52 → #3d5676 → #c9853a → #e8a94f`，`--have-color:#3fb98a`。
- SVG 图标线宽 `--ic-sw:1.75`；主题色卡 `.th-sw-night`；设置页按钮 6 个（2 列 3 行），顶栏按钮循环 6 主题；设置页文案更新。

### 3. 打印 / 导出 PDF
- `@media print`：`@page{margin:12mm}`；隐藏 `.ambient/.glow/.night-nav/.bottomnav/.toast/.sheet-backdrop/.sheet/.no-print/.theme-toggle/.nav-arrow/.stepper/.mini-btn/.sheet-close/.glass-btn/.fav-btn/.shop-check/.quick-row/.cal-tabs/.cal-foot/.filter-row/.shop-actions/#printPanel/button.add-date-btn`。
- `.phone` 全宽、`.content` 去内边距、`.page:not(.active)` 隐藏（只打印当前标签页）；全局白底黑字、去阴影/文字阴影/模糊/过渡与动画；面板统一白底 1px `#cfd4dc` 边、8px 圆角、`break-inside:avoid`；日历选中/今天、标签、输入框浅色化。
- 入口：设置页新卡片「打印 / 导出 PDF」（`#printPanel`，按钮 `data-act="print-page"`）；采购清单头部「打印」小按钮；新增 `printer` 图标；`print-page` 调用 `window.print()`。

### 4. 安卓端 WebView 壳 + release 签名
- `MainActivity.kt` 改为 WebView 壳：加载 `file:///android_asset/index.html`；JS / DOM Storage / database / allowFileAccess / allowContentAccess / wide viewport / `WebContentsDebuggingEnabled(true)`；`onShowFileChooser` 用 `ActivityResultContracts.StartActivityForResult` 支持 OCR 选图与扫码图片；http(s) 外部链接交系统浏览器；返回键先 `goBack()` 再退出；`onSaveInstanceState` 保存 WebView 状态。
- `build-preview.js` 自动把同一个 `index.html` 写入 `app/src/main/assets/index.html`（与根/web/preview md5 一致）。
- `app/build.gradle`：`signingConfigs.release`（`app/release.keystore`，别名 `dailyrecipe`，自用测试证书）、release `signingConfig`、`lint { checkReleaseBuilds false; abortOnError false }`（离线无 lint-gradle 31.6.1）；`AndroidManifest.xml` 增加 `INTERNET` 权限。
- 产出 `app/build/outputs/apk/release/app-release.apk` → 根目录 `daily-recipe-v0.0.0.08.apk`（11,275,203 字节；versionCode 8 / versionName 0.0.0.08；minSdk 24 / targetSdk 36；v2 签名校验通过；SHA-256 `0355fe993ef29a38ddcdab42a5fb42fba5460703abce54f253a84d021dcd0daa`）。
- 原 Compose 原生界面文件保留在仓库中仅作参考，不再作为入口。

## 验收结果

- 新增 `verify-v008.js`：**91 / 91**（PWA 静态 + sw 激活 / Cache Storage / 离线命中；夜间主题 25 项样式变量 + 持久化 + 6 按钮 + 窄屏 360/320 无溢出；打印静态 + 拦截 window.print + `Emulation.setEmulatedMedia(print)`；安卓壳与签名静态）
- 更新 `verify-themes.js`：**98 / 98**（六主题循环、设置页 6 选项、夜间深色样式与主题类清理）
- 修复 `verify-v005c.js` 最新日期依赖：**588 / 588**（当「明天」恰为下周一时先清理已写入的明天再验证整周复制）
- 其余全量回归 0 失败：`test-recipe-core` 642、`test-ui-browser` 118、`verify-date-sheet-size` 32、`verify-glass` 26、`verify-share-panel` 18、`verify-add-date` 47、`verify-soft` 79、`verify-memphis` 85、`verify-v002` 149、`verify-v003` 30、`verify-v003b` 89、`verify-v004` 131、`verify-v005` 56、`verify-v005b` 444、`verify-v006` 535、`verify-v007` 112。

## 快照包含

- `preview-v0.0.0.08.html`：自包含单文件
- `source/`：`VERSION`、`preview.template.html`、`recipe-core.js`、`build-preview.js`、`bump-version.js`、`serve.js`、`sync-kotlin-catalog.js`、`vendor/qrcode.js`、`vendor/jsqr.js`、`verify-v008.js`、`verify-themes.js`、`verify-v005c.js`、`verify-v007.js`、`verify-memphis.js`、`verify-soft.js`、`README.md`、`CHANGELOG.md`
- `app-icon/`：图标源文件（含 PWA 图标来源 PNG）
- `README.md`、`CHANGELOG.md`、`SNAPSHOT.md`

## 发布与仓库

- 线上共享版：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV （`web/` 目录已发布同步为 v0.0.0.08，含 PWA 配套文件 manifest/sw/图标）
- GitHub：`liqiao19999/daily-recipe`，tag `v0.0.0.08`
- APK 与 `release.keystore` 按 `.gitignore` 不入 git（APK 在项目根目录，keystore 在 `app/` 下本机保留）
