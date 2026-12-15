# 每日食谱 · v0.0.0.01 快照

- 存档日期：2026-12-15
- 版本号：v0.0.0.01（第一版正式存档）
- 状态：功能完整，线上共享版与 GitHub Pages 已同步

## 怎么打开

- 直接双击 `preview-v0.0.0.01.html`（单文件自包含，离线可用；双击即本地浏览器运行）
- 或在快照目录起本地服务：`npx serve` / `python -m http.server` 后访问 `preview-v0.0.0.01.html`
- 实时共享（房间码）只在线上域名生效：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV

## 本版包含

- 四个标签页：食谱 / 统计 / 建议 / 设置（四页共用全局日期条）
- 年→月→日 三级日历，固定 6 行 42 格、弹层固定尺寸
- 154 道菜谱 / 13 菜系 / 172 食材营养库（导入导出回灌）
- 热量推荐、营养统计、饮食建议、自定义菜、备份恢复、删除二次确认
- 云数据库实时共享（房间码 / 只读链接 / 编辑邀请）
- 四套可切换主题：玻璃拟态（默认）、手绘涂鸦风、韩式极简、可爱极简
- 记一餐可选日期（添加到任意一天）
- App 图标：碗 + 蒸汽 + 日历（玻璃主版 / 涂鸦备选）

## 验收结果（2026-12-15）

| 脚本 | 结果 |
|---|---|
| test-recipe-core.js | 349 / 349 |
| test-ui-browser.js | 118 / 118 |
| verify-date-sheet-size.js | 32 / 32 |
| verify-doodle.js | 31 / 31 |
| verify-themes.js | 77 / 77 |
| verify-glass.js | 26 / 26 |
| verify-share-panel.js | 18 / 18 |
| verify-add-date.js | 46 / 46 |

## 目录说明

- `preview-v0.0.0.01.html`：本版成品（自包含单文件）
- `source/`：核心源码（recipe-core.js、preview.template.html、build-preview.js 等）
- `app-icon/`：图标矢量源文件
- `README.md`、`CHANGELOG.md`：文档与版本记录副本

> 后续版本请从 `versions/v0.0.0.01` 之后递增版本号（`node bump-version.js`），本目录不再修改。
