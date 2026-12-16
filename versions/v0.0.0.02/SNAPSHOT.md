# 每日食谱 · v0.0.0.02 快照

- 存档日期：2026-12-16
- 版本号：v0.0.0.02（v0.0.0.01 之后的功能增强版）

## 怎么打开

- 直接双击 `preview-v0.0.0.02.html`（单文件自包含，离线可用）
- 实时共享（房间码）只在线上域名生效：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV

## 本版在 v0.0.0.01 基础上新增

- 常吃与最近：记一餐顶部快捷区（⭐ 收藏优先 + 🕒 最近吃过，最多 8 个），点一下记 1 份；菜品列表/明细可收藏
- 复制本餐：餐次标题「复制」→ 选目标日期（三级日历 copy 模式）+ 目标餐次，默认次日同餐次，来源=目标会拦截
- 采购清单勾选：逐项标记已备、进度 x / N、按日期保存，刷新不丢，清空当天自动清勾选
- 备份增强：导出可下载 `.json`；恢复支持选文件/粘贴；新增「合并导入」（保留现有、幂等、同菜份数取大）与「覆盖恢复」
- 四主题均适配新组件（玻璃 / 涂鸦 / 韩式极简 / 可爱极简）

## 验收结果（2026-12-16）

| 脚本 | 结果 |
|---|---|
| verify-v002.js（新增，149 项） | 149 / 149 |
| test-recipe-core.js | 349 / 349 |
| test-ui-browser.js | 118 / 118 |
| verify-date-sheet-size.js | 32 / 32 |
| verify-doodle.js | 31 / 31 |
| verify-themes.js | 77 / 77 |
| verify-glass.js | 26 / 26 |
| verify-share-panel.js | 18 / 18 |
| verify-add-date.js | 46 / 46 |

## 目录说明

- `preview-v0.0.0.02.html`：本版成品（自包含单文件）
- `source/`：核心源码与验收脚本（recipe-core.js、preview.template.html、build-preview.js、verify-v002.js 等）
- `app-icon/`：图标矢量源文件
- `README.md`、`CHANGELOG.md`：文档与版本记录副本

> 后续版本请从 `versions/v0.0.0.02` 之后递增版本号（`node bump-version.js`），本目录不再修改。
