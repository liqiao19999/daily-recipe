# 每日食谱 - Android App

> **实时共享版**：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV （支持房间码共享，功能最全）
> **在线预览**：https://liqiao19999.github.io/daily-recipe/ （手机浏览器打开效果最佳）
> **源码仓库**：https://github.com/liqiao19999/daily-recipe

一个用 **Kotlin + Jetpack Compose + Material 3** 开发的每日食谱管理工具。
当前版本 **v0.0.0.03**（已存档；2026-12-17 补充修订按要求保持版本号不变；后续修改仍按规则新增版本号，见下）。

**四主题外观**：网页版内置四套风格，点顶部 🎨 按钮循环切换，或进设置页「外观风格」直接选择，选择会记住（`recipe_theme_v1`），统计图表配色也会跟着主题变化：

- 🌙 **玻璃拟态**（默认）：夜景底 + 大半径柔光斑 + 8% 白玻璃模糊 + 香槟金强调。
- ✏️ **手绘涂鸦风**：奶白纸底、2-3px 虚线墨边、彩色马克笔实心偏移阴影，配胶带/图钉装饰与标题斜切。
- 🤍 **韩式极简**：暖白画布 `#faf9f7`、石板蓝 `#3d4a5c` 文字、藕粉/鼠尾草绿/米沙低饱和粉彩；白色卡片 24px 大圆角、1px 10% 细边、几乎不可见的柔影；只用 300–500 字重、不用全大写与宽字距。
- 🍑 **可爱极简**：暖白 `#fff7ed` 底、粉色 `#f9a8d4` 主色、薰衣草/天蓝/奶油黄点缀；全圆角药丸卡片与按钮、柔粉阴影、圆润加粗字体，hover 1.05 / active 0.95 的带回弹交互。

四套风格功能完全一致。

## 版本管理

v0.0.0.01 已保存为存档版本。**后续每次修改（功能 / 样式 / 修复）都新增一个版本号**：v0.0.0.01 → v0.0.0.02 → v0.0.0.03……，先递增版本号再改代码。

- **版本号唯一来源**：根目录 `VERSION` 文件；`node build-preview.js` 构建时把 `v__VERSION__` 占位符替换成当前版本，并生成 `preview-v<版本>.html`（页面标题、顶栏、页脚、网页标题同步变化）
- **一键递增**：`node bump-version.js`（自动同步 `VERSION`、`app/build.gradle` 的 versionName/versionCode、README 当前版本行、验收脚本里的预览文件名，并在 `CHANGELOG.md` 插入新条目占位）
- **版本记录**：`CHANGELOG.md`（每个版本改了什么、验收结果）
- **历史快照**：`versions/v<版本>/`（自包含单文件 + 核心源码 + 说明）；v0.0.0.01、v0.0.0.02、v0.0.0.03 已存档，另附 zip

## 当前版本功能（v0.0.0.03）

四个标签页：**食谱 / 统计 / 建议 / 设置**。

- **每日食谱录入**：按日期查看/添加/删除菜品，支持调整份数（0.5 份步进）。
  - **三餐分组**：菜品按 🌅早餐 / ☀️午餐 / 🌙晚餐 / 🍎加餐 分组，每组显示热量小计，可一键「移餐次」。
  - **菜品搜索**：添加面板支持按菜名搜索、按分类筛选、按餐次添加。
  - **记一餐可选日期**：添加面板顶部有「记录日期」按钮，默认当前查看日期，点击后复用年/月/日
    三级日历任选一天（选完自动回到添加面板，可继续选餐次与菜品）；确认添加后菜品记入所选日期，
    并自动切换主界面到该日期方便查看。不更换日期则记到当前查看日期。
  - **记一餐排版**：弹层分 5 个区块（记录日期 / 常吃与最近 / 添加到餐次 / 搜索筛选 / 菜品列表），
    四主题统一上下间距：区块间 18px、标题到内容 8px、搜索框→分类→菜系下拉各 10px。
  - **常吃与最近**：记一餐面板顶部列出收藏的常吃菜（⭐）与最近吃过的菜（🕒），点一下即按 1 份记入
    所选日期与餐次；菜品列表每行星标可收藏/取消，菜品明细里也能收藏。
  - **复制本餐**：每个餐次标题右侧「复制」可把整餐复制到任意日期与餐次（默认次日同餐次）；
    目标日期用同一套三级日历选择，来源=目标时会拦截提示，复制按份数并入目标。
  - **自定义菜品**：`+ → ＋新菜` 可录入自己的菜（营养 + 食材），自动纳入统计与汇总。
  - **一键填充示例**：空页面可一键填入一日示例食谱，快速体验。
  - **采购清单勾选**：食材与调料按份数自动汇总，每项可勾选「已备」（进度 x / N，按日期保存，
    刷新不丢，清空当天自动清勾选）；清单底部「✓ 全部勾选配料」一次把全部主料/调料标记已备，
    已勾选时提供「取消全部勾选」，支持一键复制为文本，方便分享/备忘。
  - 内置 **441 道**日常菜品（荤菜 / 素菜 / 主食 / 汤羹 / 其他），覆盖 **19 个菜系与场景**（家常、川、粤、鲁、苏、浙、闽、湘、徽、东北、西北、云贵、日韩、西餐、东南亚、早餐、面食、小吃、凉菜）；「记一餐 → 搜索菜品」可按菜名/食材/标签搜索，也可用菜系筛选下拉（20 项：全部 + 19 类）与分类按钮筛选。
  - 菜品列表带热量与标签，收藏 ⭐ / 最近 🕒 会随着收录的新菜一起生效。
- **日期管理**：左右切换日期或点日期弹窗任选，数据按天本地持久化（SharedPreferences）。
  - 日期弹层为**固定尺寸**（`min(88vh, 720px)`，底边贴屏幕底部），切换「年 / 月 / 日」
    三个层级、翻月翻年、选中不同日期都不会改变弹层大小；日历始终按 6 行（42 格）渲染，
    28/29/30/31 天的月份格子大小完全一致；内容超出时只滚动中间的日历区，标题与底部按钮不动。
- **营养统计**：
  - 总热量卡片按你设定的**每日热量目标**显示完成百分比（超出变红）。
  - **三餐热量分布**条形图（附推荐比例参考）。
  - Canvas 绘制三大营养素供能占比环形图、摄入量 vs 推荐量进度条、近 7 天热量趋势柱状图。
- **饮食建议**：依据热量目标、蛋白质、脂肪供能比、蔬菜量、膳食纤维、钠、食物多样性、
  **三餐均衡与早餐占比**等生成规则化建议，附免责声明。
- **设置页**：
  - 自定义每日热量目标（800–6000 kcal）。
  - **数据备份 / 恢复**：设置页导出可下载 `.json` 文件或复制文本（含记录、自定义菜、食材营养、收藏与设置）；
    导入支持「合并导入」（保留现有，只补备份多出的内容；同天同餐同菜取份数较大者，重复导入不翻倍）
    与「覆盖恢复」两种方式，可从文件读取或粘贴文本。
  - 自定义菜品管理（删除）。
  - **菜谱明细管理**：设置 → 食材营养库顶部「🍲 菜谱明细管理」（筛选：全部 / 今日已添加 /
    自定义 / 已改内置，可搜索菜名、菜系、食材），点「编辑」可修改当前已添加菜谱的菜名、分类、
    菜系标签、热量/蛋白/脂肪/碳水/纤维/钠与食材明细；内置菜修改另存本机覆盖（`_dish_overrides`），
    可单道「恢复默认」或「恢复全部内置明细」，保存后食谱、统计与采购清单立即生效，并随备份/共享同步。
  - 清空全部数据（二次确认）。
- **界面**：暖色系主题（番茄橙 + 鼠尾草绿），跟随系统深浅色。

> v0.0.0.03 已存档（历史版本 v0.0.0.01、v0.0.0.02 快照保留在 `versions/`）；后续改动请按「版本管理」先执行 `node bump-version.js` 递增版本号。营养数据为每份估算值，仅供统计参考，不构成医疗建议。

**手机界面预览**：`preview-v0.0.0.03.html`（用浏览器打开，底部切换标签，字体大、可缩放）。

## 一、当前机器状态

检测时间：2026-12-11。经深入排查，本机 **已存在完整的 Android 开发环境**，无需再装 Android Studio：

| 组件 | 路径 | 状态 |
|---|---|---|
| JDK 17 | `E:\AndroidBuild\jdk17`（指向 `02_工具\AndroidDev\jdk17`） | 可用 (openjdk 17.0.2) |
| Android SDK | `E:\Asdk`（platform android-36, build-tools 35/36, platform-tools/adb, cmdline-tools） | 可用 |
| Gradle 8.14.3 | `E:\AGradle\gradle-8.14.3` | 可用 |
| Gradle 依赖缓存 | `.\.gradle-home`（项目内，已从 `E:\AndroidBuild\gh` 复制） | 已缓存此前项目依赖 |

**✅ 已验证构建成功**：2026-12-11 17:14 本机实测 `BUILD SUCCESSFUL in 1m 47s`，
产出 `app\build\outputs\apk\debug\app-debug.apk`（16MB，有效 APK，含 AndroidManifest + dex）。

排查过程中逐个解决的问题（均已固化到配置里）：
1. **Gradle 缓存目录**：从 `E:\AndroidBuild\gh`（会因 `native-platform.dll.lock` 拒绝访问）
   改为项目内 `.gradle-home`。
2. **仓库镜像**：`settings.gradle` 加入阿里云 google/gradle-plugin/central 镜像，
   避开国内直连 `dl.google.com` / `mavenCentral` 卡死。
3. **网络超时**：`gradle.properties` 设 15s 连接/读取超时，源不通时快速跳过而非假死。
4. **Build Tools 版本**：`app/build.gradle` 显式指定 `buildToolsVersion '36.0.0'`
   （AGP 8.6.1 默认找 34.0.0，本机只有 35/36）。
5. **系统目录权限**：`ANDROID_USER_HOME`、`TMP`、`TEMP` 全部重定向到项目内目录，
   绕开 `C:\Users\10026\.android` 和 `AppData\Local\Temp` 的拒绝访问。
6. **Kotlin 守护进程**：设 `kotlin.compiler.execution.strategy=in-process`，
   避免编译器向系统 Temp 写 `.alive` 文件。

**最快用法**：双击 `build.bat`，等它跑完，APK 会在 `app\build\outputs\apk\debug\app-debug.apk`。

## 二、直接编译运行（环境已就绪，无需安装任何东西）

### 方式 A：命令行一键构建（推荐，最快）
双击本项目根目录的 **`build.bat`**。它已配好 JDK / SDK / Gradle 路径，
跑完打印 APK 路径：`app\build\outputs\apk\debug\app-debug.apk`。

### 方式 B：用 Android Studio 打开（可选）
- File → Open → 选择 `E:/AI Work/AndroidApp`
- 首次 Sync 若卡在下载 Gradle 8.7，把 `gradle/wrapper/gradle-wrapper.properties` 的
  `distributionUrl` 改为腾讯镜像：`https://mirrors.cloud.tencent.com/gradle/gradle-8.7-bin.zip`
  （本机直连 GitHub raw 超时，腾讯镜像可用）

### 安装到设备
- **真机**：开启「开发者选项」和「USB 调试」，连上数据线后执行：
  `E:\Asdk\platform-tools\adb.exe install -r app\build\outputs\apk\debug\app-debug.apk`
- **模拟器**：若已创建 AVD，先启动模拟器再执行上面的 adb install

### 环境自检（可选）
双击 `verify-env.bat`，检查 java / adb / wrapper 是否就位。

## 三、项目结构

```
AndroidApp/
├── settings.gradle                  # 仓库与模块配置
├── build.gradle                     # 根构建脚本（AGP/Kotlin 版本）
├── build.bat                        # 一键构建脚本（已配好本机路径）
├── .gradle-home/                    # 项目内 Gradle 缓存（含依赖，勿删）
├── gradle.properties                # Gradle 全局属性
├── gradle/
│   ├── wrapper/
│   │   ├── gradle-wrapper.jar       # 已内置，无需联网生成
│   │   └── gradle-wrapper.properties
├── gradlew / gradlew.bat            # 命令行构建入口
├── verify-env.bat                   # 环境自检脚本
└── app/
    ├── build.gradle                 # app 模块依赖与编译配置
    ├── proguard-rules.pro           # 混淆规则
    └── src/main/
        ├── AndroidManifest.xml      # 应用声明
        ├── java/com/example/myapp/
        │   ├── MainActivity.kt      # 入口 + 底部导航（食谱/统计/建议）
        │   ├── data/                # 数据层
        │   │   ├── Models.kt        # 数据模型 + 版本号
        │   │   ├── RecipeCatalog.kt # 内置 24 道菜谱库
        │   │   └── MealRepository.kt# 本地持久化
        │   ├── ui/                  # 三个功能页
        │   │   ├── DailyRecipeScreen.kt  # 食谱录入 + 食材汇总
        │   │   ├── NutritionScreen.kt    # 营养统计图
        │   │   └── AdviceScreen.kt       # 饮食建议
        │   └── ui/theme/            # 颜色/字体/主题
        └── res/
            ├── values/              # 字符串/颜色/主题
            ├── drawable/            # 矢量图标（含 ic_launcher_foreground 碗+蒸汽+日历）
            ├── mipmap-anydpi-v26/   # 自适应桌面图标
            └── mipmap-{mdpi..xxxhdpi}/  # 各密度 PNG 兜底图标（API24/25）
    ├── app-icon/                # 图标设计源文件与导出脚本
    │   ├── icon-main.svg         # 主版（玻璃拟态）矢量源
    │   ├── icon-doodle.svg       # 涂鸦主题版矢量源
    │   ├── showcase.html/png     # 设计展示页与效果图
    │   └── export-*.sh/js        # 多尺寸导出脚本
```

## 四、技术栈与版本

| 项 | 版本 |
|---|---|
| Kotlin | 2.0.21 |
| Android Gradle Plugin | 8.6.1 |
| Gradle Wrapper | 8.7 |
| compileSdk / targetSdk | 36（本机 SDK 已装 android-36） |
| minSdk | 24（覆盖 Android 5.0+ 绝大多数设备） |
| Compose BOM | 2024.10.00 |
| Material 3 | 是 |
| 语言/UI | Kotlin + Jetpack Compose（声明式 UI） |
| 构建脚本 DSL | Groovy（`.gradle`，兼容性更稳）；业务代码仍为 Kotlin |
| 实际构建用 Gradle | 8.14.3（`E:\AGradle`），Wrapper 8.7 供 IDE 备用 |

## 五、后续扩展约定

- **入口页面**：`app/src/main/java/com/example/myapp/MainActivity.kt` 里的 `AppContent()`。
  后续功能主要在这里替换/扩展；`AppShell()` 已备好 TopAppBar、FAB、Snackbar。
- **导航**：功能变多时，在 app 模块引入 `androidx.navigation:navigation-compose`。
- **主题**：统一在 `ui/theme/` 调整，不要在业务代码里写死颜色。
- **新以致用**：告诉我要做什么功能，我按上述约定往骨架里填代码。

## 六、菜谱库维护

- 内置菜谱共 **441 道**，覆盖家常、川/粤/鲁/苏/浙/闽/湘/徽、东北、西北、云贵、日韩、西餐、东南亚 14 个菜系/风味，以及早餐、面食、小吃、凉菜 4 类场景。
- 内置食材营养库共 **303 种**（每 100g 热量/蛋白质/脂肪/碳水/膳食纤维/钠），覆盖全部 441 道内置菜的食材（含地方调味：沙茶酱、冬阴功酱、韩式辣酱、大酱、鱼露、照烧酱等）。
- 网页原型与 Android App 共用同一份数据：以 `recipe-core.js` 的 `BUILTIN_DISHES` 与
  `INGREDIENT_NUTRITION_LIST` 为唯一数据源。
- 支持导入食材营养：CSV / TSV / JSON（中英文表头均可，也可无表头按默认列顺序），
  同名数据覆盖内置值；设置页可切换「按菜品标称值」或「按食材明细估算」统计口径。
- 食材营养库支持**导出 → 编辑 → 回灌**：营养库「导出数据」生成全量 CSV（10 列：名称/热量/蛋白质/
  脂肪/碳水/膳食纤维/钠/个重/密度/别名），可复制或下载（带 BOM，Excel 打开中文不乱码），
  编辑后粘贴回「按当前文本回灌改动」——只写入真正变化的行，不会把内置项全部固化成自定义。
  CSV 解析支持双引号包裹与 `""` 转义，含逗号/引号的名称可无损往返。
- **菜谱明细管理**（食材营养库顶部菜单进入）：可修改任何已添加菜谱的菜名、分类、菜系标签、
  热量营养与食材用量行。内置菜改动保存在 `_dish_overrides`（不改动 `BUILTIN_DISHES` 原始数据），
  支持单道 / 全部恢复默认；自定义菜改动直接写入 `_custom_dishes`；改动随导出、恢复、合并与云端共享同步。
- **所有删除类操作都需二次确认**：移除菜品、份数减到 0、清空当天、清空全部、删除自定义菜、
  删除自定义食材、恢复内置食材、恢复备份、填充示例（覆盖）——统一 `openConfirm()` 提供警示条 +
  明确的确认/取消按钮，确认按钮文案按动作区分。
- 修改菜谱或食材数据后必须依次运行：
  1. `node test-recipe-core.js` —— 校验数据结构、数量与菜系覆盖
  2. `node sync-kotlin-catalog.js` —— 同步生成 Kotlin 的 `RecipeCatalog.kt` 与 `IngredientNutrition.kt`
  3. `node build-preview.js` —— 重新生成自包含 `preview-v0.0.0.03.html`
  4. `node test-ui-browser.js` —— 浏览器交互验收（需先启动本地服务器与调试浏览器）
  5. `node verify-date-sheet-size.js` —— 日期弹层固定尺寸验收：12 个月来回切、年/月/日
     三级切换、年份跨 27 年翻页、换日期重开、有无记录文案切换，断言弹层宽/高/底边完全不变
     （430×844 与 360×640 两种视口都跑）
  6. `node verify-share-panel.js` —— 共享面板 UI 验收：内置配置免填写、两态切换、
     加入弹层、无效房间码提示、无 JS 运行时错误（跑本地 8733）
  7. `node verify-doodle.js` —— 涂鸦风验收：默认玻璃主题、切换动作、持久化、
     奶白纸底/虚线边框/彩影/2px 圆角/150ms 动效、胶带与斜切、图表配色随主题、
     功能无损、无 JS 异常（31 项）
  8. `node verify-themes.js` —— 韩式极简 / 可爱极简验收：四主题循环切换、设置页四选项、
     画布/文字/卡片/按钮/输入框/胶囊标签的计算样式、韩式 400ms ease-out 与可爱回弹曲线、
     聚焦外环、持久化、主题类互斥、窄屏无溢出、功能无损、无 JS 异常（77 项）
  9. `node verify-add-date.js` —— 「记一餐」日期选择验收：默认当前日期、进入记录日期选择器、
     选择/返回/回到今天、写入所选日期且不影响今天、记到哪天切到哪天、全局日期条不受影响、
     四主题下按钮样式、无 JS 异常（46 项）
  10. `node verify-v003.js` —— 菜谱库扩充验收：441 道菜 / 303 食材 / 19 菜系、无重复 id 与菜名、
     各菜系覆盖数量、日常场景覆盖（早餐/面食/家常/汤羹/凉菜/西餐/日韩/东南亚等关键字菜）、
     全部食材可解析、单份热量区间、浏览器内菜系下拉 20 项筛选与食材库 303 条渲染（30 项）
  11. `node verify-v002.js` —— v0.0.0.02 新功能验收（核心 + 浏览器）：收藏/最近排序与持久化、
     快捷菜一键记一份、复制本餐与日历目标选择/来源保护、采购勾选按日期保存与刷新保持、
     导出含收藏/下载 .json、合并导入保留本机与幂等、四主题新组件样式与无溢出（149 项）
  12. `node verify-two-device-sync.js` —— 双设备实时同步端到端验收（跑线上，见第七节前置）：
     两个独立浏览器分别创建/只读加入房间，断言数据同步、只读方无密钥、无法推送、
     A 端新菜能自动轮询到 B 端、只读链接不含密钥（9 项）
  13. `node verify-v003b.js` —— v0.0.0.03 补充修订验收（核心 + 浏览器）：版本号保持 v0.0.0.03、
     记一餐 5 区块间距与四主题一致性、全部勾选配料与取消全部/持久化、
     菜谱明细管理（入口/筛选/搜索/编辑内置菜覆盖/恢复默认/自定义菜修改/导出恢复合并/四主题无溢出）（89 项）

## 七、实时共享（已内置，开箱即用）

两人以上记同一份食谱时用。后端是 WorkBuddy 自带云数据库（国内节点），配置已内置在页面里，
**无需注册、无需建表、无需填任何 URL 或密钥**。

**在线地址（共享功能只在发布域名下可用，本地/GitHub Pages 打开时建房间会报域名校验失败）**

- https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV
- 打开时必须带完整的 `sharecode` 参数，否则网关会提示「链接不完整」

**使用**

1. 打开上面的在线地址 → 设置 → 「👪 一起记 · 实时共享」→ 点「创建共享房间」，得 6 位房间码
2. 「复制只读链接」发给任何人只能看；「复制编辑邀请」只发给家人，打开即可一起编辑
3. 家人打开邀请链接自动加入；也可点「输入房间码加入」，只读模式可留空密钥

**同步机制**

- 改动后 0.9 秒内写回云端，对方每 5 秒取一次版本号，变了才拉整份数据（省流量）
- 页面切到后台时暂停轮询
- 冲突采用后写覆盖：两人同一秒改同一天时，后提交的生效。家庭场景影响很小

**权限模型**

- `recipe_rooms` 表匿名可读（这就是「公开可看」），但不可写
- 写入只能走 `update_recipe_room()` / `create_recipe_room()` 函数，函数内校验编辑密钥
- 编辑密钥存在 `recipe_room_keys` 表，匿名用户无任何访问权限，不会随查询泄露
- 密钥只存本机，不写进地址栏；编辑邀请链接里才带

**云端表结构**（应用 `wbapp_njG7c3LhTG5osE7GMR29oD`，已建好，无需手动执行）

- `recipe_rooms(code PK, payload jsonb, rev bigint, created_at, updated_at)` —— RLS 开，anon/authenticated 仅 SELECT
- `recipe_room_keys(code PK FK, edit_key UNIQUE)` —— RLS 开，无匿名授权
- 两个 `SECURITY DEFINER` 函数内部校验密钥后才写数据

**`verify-two-device-sync.js` 前置**

1. `node build-preview.js` 后用 WorkBuddy 发布 `web/` 目录（发布地址即上方链接）
2. 启动两个独立调试浏览器（各自 user-data-dir），端口 9331 / 9332
3. `SITE_URL=<完整分享链接> node verify-two-device-sync.js`

  浏览器类验收（第 4、5 步）前置：
  1. 起静态服务器：`node serve.js`（提供 `http://127.0.0.1:8733/`）
  2. 起无头调试浏览器：
     `msedge --headless=new --remote-debugging-port=9223 --user-data-dir=./.edge-test-profile`
     （Edge 路径：`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`）

## 八、App 图标设计

图标核心符号：**盛着食物的碗 + 上升的热量蒸汽 + 「每日」日历角标**，直接呼应「每日食谱」的产品定位。做了两个版本以匹配 App 的深色（玻璃拟态）与浅色手绘主题：

- **主版（玻璃拟态）**：夜蓝渐变底 + 月光蓝碗 + 香槟金描边，碗内三色食材对应蛋白/脂肪/碳水，蒸汽顶端金色光点寓意热量统计。用作默认桌面图标、Android 启动图标和网页 favicon。
- **涂鸦主题版**：奶白纸张 + 墨黑虚线手绘边框 + 胶带/图钉装饰 + 红青黄马克笔食材，呼应 App 内可切换的手绘涂鸦主题。作为设计备选（源文件在 `app-icon/icon-doodle.svg`）。

**落地位置**
- Android 自适应图标：`app/src/main/res/drawable/ic_launcher_foreground.xml`（矢量），背景色 `values/colors.xml` 改为夜蓝 `#0b1322`
- 旧设备兜底（API 24/25）：`app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png` 与 `ic_launcher_round.png`
- 网页：`build-preview.js` 会把 `app-icon/icon-main.svg` 以内联 data URI 注入三份 HTML 的 `<head>` 作为 favicon，保持单文件自包含；改图标只需替换 SVG 后重新 `node build-preview.js`

**设计源文件与再导出**（均在 `app-icon/`）
- `icon-main.svg` / `icon-doodle.svg`：矢量设计源
- `showcase.html` / `showcase.png`：设计展示页与效果图
- 重新导出各尺寸 PNG：先起 Edge 调试端口 9333，再 `node export-cdp.js`（canvas 高质量缩放）

图标资源已通过 `aapt2 compile --dir app/src/main/res` 验证，可正常编译打包。
