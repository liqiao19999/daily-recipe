# 每日食谱 · v0.0.0.07 快照

- 存档日期：2026-12-19
- 版本号：v0.0.0.07（按正常规则从 v0.0.0.06 递增；新增内联离线扫码库 `vendor/jsqr.js`）
- 本轮主题：完善清单 9 项一次落地——单价按单位换算、识餐同义词、OCR 多 CDN 兜底、统一有效热量目标、分享二维码上限与放大、离线扫码、入库单位换算合并、备份提醒扩展、趋势图刻度与无障碍

## 怎么打开

- 直接双击 `preview-v0.0.0.07.html`（单文件自包含，离线可用；二维码生成 `vendor/qrcode.js` 与离线扫码 `vendor/jsqr.js` 均已内联）
- 实时共享（房间码）只在线上域名生效：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV
- 线上共享版已同步为 v0.0.0.07：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV（线上页面 md5 与本地 `preview-v0.0.0.07.html` 一致）

## 本版完善

1. **单价按单位记录与换算**
   - `ingredientUnitOf(name)` 按菜谱库中最常见单位确定计价单位（并列优先 g→ml）；`setIngredientPrice(name, price, unit)` 保存 `unit`。
   - 管理页单价面板输入食材名即提示「将按 元/500g 保存…」；单价 > 10000 拒绝并提示检查单位；保存成功 toast 带计价单位。
   - `ingredientCost`：旧数据（无 `unit`）保持原公式；单价单位与用量单位不同经 `pricePerGram` + `unitToGrams` 换算（30 元/只大虾 → 200g = 300 元）。
2. **识餐同义词与空白容错**：`RECOG_CANON`（西红柿→番茄、马铃薯/洋芋→土豆、卷心菜/圆白菜→包菜、菜花→花菜、地瓜/番薯→红薯、柿子椒→青椒、鸡胸肉→鸡胸、五花肉→五花等）+ `normalizeRecogText` 原文下标映射 + `parseServingAfter` 前导标点空白兼容；「西红柿炒鸡蛋 2份」「红烧 肉 x2」「拔丝地瓜」「手撕圆白菜」正确匹配，同义词菜不进未匹配。
3. **OCR 兜底**：`loadScriptOnce` 20s 超时清理，`loadExternalScript` 三 CDN（jsdelivr / unpkg / bootcdn）依次回退；`runPhotoOcr` 防重入、进度提示、120s 超时，失败提示「识别不可用（超时/加载失败）请重试或手输」，结束恢复按钮状态。
4. **健康同步统一有效目标**：缺口卡 / 饮食建议 / 今天吃什么 / 周期报告统一 `effectiveCalorieTarget`；建议页显示计算式提示。健康填写：步数 / 消耗 ≥0、体重 20–400；可仅体重保存；步数与消耗都填 0 或均空 → 清除当天记录。
5. **分享二维码**：内容 > 500 字符不生成二维码并提示复制分享码；模块 4px + 边距 4，显示尺寸放大（`min-width:148px`、像素化渲染），补 `alt`；待买清单排除本机已备 / 冰箱已有项。
6. **离线扫码**：`vendor/jsqr.js`（jsQR 1.4.0 Apache-2.0）内联；`scanQrFile(file)` 先缩放至最长边 ≤1024 再解码（`inversionAttempts:'attemptBoth'`），失败给出可操作提示；`window.__recipeApp.scanQrFile` 可测。
7. **入库单位换算合并**：`addListToPantry` 同名不同单位先 `convertAmount` 换算合并（大虾 500g + 6 只 → 620g），不可换算或库存不限量则保留原库存并跳过，toast 汇报换算 / 保留项数。
8. **备份提醒**：判定扩展为进食记录 / 自定义菜 / 冰箱库存 / 常吃收藏 / 一周计划 / 菜品改动任一有数据即提醒。
9. **趋势图与无障碍**：纵轴整洁刻度（1/1.5/2/2.5/3/4/5/6/8/10 × 10^k）+ 3 档网格与刻度文字；数据点 `<title>` 日期 + 数值 + 单位；指标 / 范围按钮 `aria-pressed`；选图入口改 `<button>` 触发隐藏 `file`（保留 id，支持重复选同一文件）。

## 核心 API 变化（recipe-core.js）

- 新增：`unitOf / unitToGrams / gramsToUnit / convertAmount / ingredientUnitForName / pricePerGram / normalizeRecogText / recogCanonName / RECOG_CANON / RECOG_SKIP`。
- 兼容升级：`priceUnitLabel / setIngredientPrice / ingredientCost / matchDishesFromText / parseServingAfter`；`normalizePriceList` 保留可选 `unit`。

## 验收结果

- 新增 `verify-v007.js`：**112 / 112**（以下为补充修订一~三后的最终回归）
- 回归：`test-recipe-core` 642、`test-ui-browser` 118、`verify-v002` 149、`verify-v003` 30、`verify-v003b` 89、`verify-v004` 131、`verify-v005` 56、`verify-v005b` 444、`verify-v005c` 588、`verify-v006` 535、`verify-themes` 90、`verify-soft` 79、`verify-memphis` 85、`verify-glass` 26、`verify-add-date` 47、`verify-share-panel` 18、`verify-date-sheet-size` 32，全部通过（0 失败）。

## 快照包含

- `preview-v0.0.0.07.html`：自包含单文件
- `source/`：`VERSION`、`preview.template.html`、`recipe-core.js`、`build-preview.js`、`bump-version.js`、`serve.js`、`sync-kotlin-catalog.js`、`vendor/qrcode.js`、`vendor/jsqr.js`、`verify-v007.js`、`verify-memphis.js`、`verify-soft.js`
- `app-icon/`：`icon-main.svg`、`icon-doodle.svg`
- `README.md`、`CHANGELOG.md`、`SNAPSHOT.md`

## 补充修订（同日，版本号保持 v0.0.0.07）

- **新增第 5 套主题「柔和界面风」**（`soft` / `body.theme-soft`）：雾灰画布 `#f1f5f9`、云白卡片 24px 圆角无描边 + 彩色柔光阴影、靛蓝 `#6366f1` 主按钮（16px 圆角，hover 上浮 4px / 按下内凹 scale 0.96，300ms）、雾灰输入框聚焦转白 + 4px 外环 + 柔光、圆形图标芯片、500ms 卡片过渡。
- **手绘涂鸦风（`doodle`）调整为孟菲斯风（`memphis` / `body.theme-memphis`）**：纸白 `#fdf6e3`、4px 纯黑描边、零圆角、6px 硬偏移阴影、珊瑚/蜜黄/电蓝/泡泡糖/薄荷/葡萄紫撞色、卡片几何装饰 hover 反向位移旋转 + 标题硬切、主按钮 hover 硬切蜜黄、按下位移 6px 阴影归零、150ms 过渡。
- 主题顺序 `glass → soft → memphis → korean → cute`；设置页 5 个按钮（2 列网格末位占满）；旧存储值 `doodle` 自动迁移为 `memphis`；`applyTheme` 清理 `theme-doodle`。
- 新增验收：`verify-soft.js` **79/79**、`verify-memphis.js` **85/85**（替代 `verify-doodle.js`）；`verify-themes.js` **90/90**；`verify-add-date.js` **47/47**；全部旧回归通过。
- 说明：`recipe-core.js` 无改动，`VERSION` / `app/build.gradle` 未变（仍为 0.0.0.07）。

## 补充修订二（同日，版本号保持 v0.0.0.07）

- **全站图标改为内联 SVG（不再使用 emoji）**：模板新增 `ICONS` 图标表（约 50 枚 Lucide 风格 24×24 线性图标）与 `ico(name, cls)` / `mealIco(key)` / `catIco(key)`；图标 `stroke:currentColor` 随主题着色，`--ic-sw` 线宽按主题调整（玻璃 1.9 / 柔和 1.85 / 孟菲斯 2.5 方头 / 韩式 1.55 / 可爱 2.15 圆头）。
- 顶栏主题切换、底部五标签、面板标题、按钮、空状态、餐次与菜品分类、健康步数与消耗、忌口提示、警告确认、收藏星标（实心/空心）、采购勾选框、常买模板勾选、快速常吃/最近图标等全部替换为 SVG；弹层标题与 toast 去掉 emoji；`recipe-core.js` 的 `CATEGORIES` / `MEALS` 移除已无用的 `emoji` 字段。
- **主题选择器**改「主题色卡缩略预览」：`themeSwatch(key)` + `.th-sw-glass/soft/memphis/korean/cute`（各主题画布色 + 强调色圆点/方块）；≤360px 缩至 24×18 色卡与 12px 文字，320px 标签不换行无溢出。
- 静态顶栏/底栏用 `data-ic` 占位，启动时 `hydrateStaticIcons()` 填充 SVG。
- 验收：`test-recipe-core` 642、`test-ui-browser` 118、`verify-v002` 149、`verify-v003` 30、`verify-v003b` 89、`verify-v004` 131、`verify-v005` 56、`verify-v005b` 444、`verify-v005c` 588、`verify-v006` 535、`verify-v007` 112、`verify-themes` 90、`verify-soft` 79、`verify-memphis` 85、`verify-glass` 26、`verify-add-date` 47、`verify-date-sheet-size` 32、`verify-share-panel` 18 全部通过；构建产物 emoji 数为 0；五主题截图与 320/360 窄屏检查通过。
- `verify-v002.js` / `verify-v005c.js` / `verify-v006.js` 的图标相关断言已更新为检查 SVG `data-icon` 与填充；版本号、`VERSION`、`app/build.gradle` 均未变。

## 补充修订三（同日，版本号保持 v0.0.0.07）：安卓端编译修复 + APK 安装包

- 修复 Android 端自 v0.0.0.03 遗留的 Kotlin 编译错误：`MealRepository.kt` 合并重复 companion object；`DailyRecipeScreen.kt` 补 `import androidx.compose.ui.draw.clip`；`sync-kotlin-catalog.js` 按 40 道菜 / 80 种食材分组成多个函数，避免单对象 `<clinit>` 超过 JVM 64KB（`Method too large`）。
- `Models.kt` 的 `APP_VERSION` 改为 `v0.0.0.07`；`bump-version.js` 后续会同步更新它。
- 产出 debug APK：`daily-recipe-v0.0.0.07.apk`（17,028,326 字节；包名 com.example.myapp；versionCode 7 / versionName 0.0.0.07；minSdk 24 / targetSdk 36；v2 签名验签通过）。
- 线上共享版已同步：`https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV` → 标题 `每日食谱 v0.0.0.07 · 玻璃拟态`。
- 本快照 `source/` 同步刷新 `sync-kotlin-catalog.js`、`bump-version.js`、`README.md`、`CHANGELOG.md`；APK 不在快照内（见项目根目录）。
