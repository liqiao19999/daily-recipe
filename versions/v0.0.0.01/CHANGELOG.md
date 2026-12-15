# 版本记录

> 当前已保存版本：**v0.0.0.01**
> 规则：v0.0.0.01 之后，**每次修改（功能 / 样式 / 修复）都新增一个版本号**（末位 +1：v0.0.0.02、v0.0.0.03……），先改版本号再改代码。

## 版本号怎么加

```bash
node bump-version.js        # 0.0.0.01 → 0.0.0.02
node bump-version.js 0.0.1.00   # 也可以指定目标版本
```

脚本会同步更新 `VERSION`（版本号唯一来源）、`app/build.gradle`（versionName / versionCode）、`README.md`、验收脚本里的预览文件名，并在本文件顶部插入新版本占位条目。随后：

1. 填写本文件新版本条目（改动内容、验收结果）
2. `node build-preview.js` 生成 `preview-v<新版本>.html`、`index.html`、`web/index.html`
3. 跑验收：`node test-recipe-core.js`、`node test-ui-browser.js`、`node verify-*.js`
4. 存档快照到 `versions/v<新版本>/`，提交 Git 并打 tag `v<新版本>`
5. 需要时同步更新线上分享版（`web/` 目录发布）

**版本号出现位置**：`VERSION`（构建时自动注入模板的 `<title>`、顶栏、底部与页面标题）；Android 的 `app/build.gradle`；`preview-v<版本>.html` 文件名；README 当前版本行。模板里写的是 `v__VERSION__` 占位符，不要手写死版本号。

<!-- 新版本写在这里 -->

## v0.0.0.01 · 2026-12-15（已保存 ✅）

第一版正式存档。网页版在线上共享链接与 GitHub Pages 同步，Android 源码（Kotlin + Jetpack Compose）同仓库维护。

**功能**
- 四个标签页（食谱 / 统计 / 建议 / 设置），四页共用全局日期条，可左右切日或点日期弹层任选
- 年 → 月 → 日 三级日历：固定 6 行 42 格，弹层固定尺寸 `min(88vh, 720px)`，翻月/换层/换日期不变形
- 内置 154 道菜谱、13 个菜系标签、172 种食材营养库；食材营养支持导出 → 编辑 → 回灌，统计口径可切换
- 热量推荐：年龄阶段/性别 或 身高体重（Mifflin-St Jeor），给出目标热量与三大营养素建议
- 饮食建议、营养统计（热量完成度、三餐分布、供能占比环形图、近 7 天趋势）
- 自定义菜品、采购清单复制、数据备份导出/恢复、一键示例数据
- 所有删除/覆盖类动作统一二次确认警示
- 实时共享：WorkBuddy 自带云数据库，房间码加入、只读链接、编辑邀请、自动同步（线上域名生效）
- 记一餐可选日期：添加面板顶部「记录日期」复用三级日历，选完回到面板，记入所选日期并自动切到该日
- 四套可切换外观（持久化）：
  - 🌙 玻璃拟态（默认）— 夜景底 + 玻璃模糊 + 香槟金
  - ✏️ 手绘涂鸦风 — 奶白纸底、虚线墨边、彩笔实心影、胶带/图钉
  - 🤍 韩式极简 — 暖白、石板蓝、藕粉/鼠尾草绿/米沙低饱和粉彩、24px 大圆角、细边柔影
  - 🍑 可爱极简 — 暖白底、粉色主色、药丸圆角、柔粉阴影、回弹动效
- App 图标：碗 + 热量蒸汽 + 日历角标；玻璃主版（Android 自适应矢量 + 5 档密度 PNG + 网页 favicon），涂鸦版作设计备选

**验收（均为实际运行通过）**
- `test-recipe-core.js` 349 / 349
- `test-ui-browser.js` 118 / 118
- `verify-date-sheet-size.js` 32 / 32
- `verify-doodle.js` 31 / 31
- `verify-themes.js` 77 / 77
- `verify-glass.js` 26 / 26
- `verify-share-panel.js` 18 / 18
- `verify-add-date.js` 46 / 46

**地址**
- 在线共享版：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV
- GitHub Pages：https://liqiao19999.github.io/daily-recipe/
- 源码仓库：https://github.com/liqiao19999/daily-recipe
- 本地存档：`versions/v0.0.0.01/`（含自包含单文件与核心源码）
