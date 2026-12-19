# 每日食谱 · v0.0.0.06 快照

- 存档日期：2026-12-19
- 版本号：v0.0.0.06（按正常规则从 v0.0.0.05 递增；首次内联二维码库 `vendor/qrcode.js`）
- 主题：本轮主题为「一档 5 项 + 二档 3 项低成本项」——价格成本、文字识餐、健康同步、小组件预览、家庭共享与备份提醒、常买模板、到家入库、营养趋势

## 怎么打开

- 直接双击 `preview-v0.0.0.06.html`（单文件自包含，离线可用；二维码生成库已内联）
- 实时共享（房间码）只在线上域名生效：https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV
- 线上共享版目前仍为 v0.0.0.05，本版尚未重新发布；需要时在发布流程中同步 `web/`

## 本版新增

### 一、最推荐先做

1. **食材单价与成本统计**
   - 管理页新增 `#pricePanel`「💰 食材单价与成本」：食材名 + 单价（g / ml 按「元/500g（ml）」计，其余按「元/个（份）」计），列表显示计价单位与价格，可移除；无效输入（空名 / ≤0）拒绝。
   - 统计页新增 `#costPanel`「💰 今日成本估算」：今日食材成本、单价覆盖进度（n / m 种已填）、最贵菜品 Top3，未填单价时给出引导。
   - 食谱卡片 meta 追加「约 ¥x.xx」；采购清单新增 `#shopCost`「待买估算」；核心 `dishCost / entriesCost / ingredientsCost / pricedIngredientCount`。
2. **文字 / 小票识餐**
   - 食谱页操作条新增「🍽️ 识餐」→ `recognize-sheet`：文本框 + 拍照 / 选小票照片（本机预览）+ 餐次选择 + 识别结果列表 `#recogResult`。
   - 核心 `matchDishesFromText`：长名优先避免重复命中、支持被更长词包住的菜名、解析 `x2` / `×2` / `2份` 份数、过滤金额与「合计 / 优惠 / 配送 / 打包」等噪声并输出未匹配片段。
   - 识别结果可逐项移除、切餐次后一键记入（走 `addDishWithAuto` 自动扣库存）；「🔍 识别照片文字」联网加载 Tesseract.js 做 OCR 回填（失败给出降级提示，可手动输入）。
3. **健康数据同步**
   - 统计页新增 `#healthPanel`「❤️ 健康数据同步」+ `health-sheet`：开关 `_health_enabled`、手动 / 模拟同步步数、活动消耗与体重（`_health_log`）。
   - 开启后 `effectiveCalorieTarget` = 基础热量目标 + 当天活动消耗（统计页目标与进度联动）；同步时填写的体重写入体重记录与趋势图。
4. **桌面小组件与快捷方式**
   - 管理页新增 `#widgetPanel` → `widget-sheet`：三种样式「今日营养 / 待买清单 / 常吃一键记」，选择写入 `_widget_config`；「常吃一键记」在预览里点一下给今天午餐 +1 份并即时刷新。
5. **家庭共享与备份提醒**
   - 分享码弹层新增「🛒 带上待买清单」「🧊 带上冰箱库存」选项；内容 ≤1400 字符时用内联 `qrcode-generator` 生成二维码图片。
   - 导入弹层新增「📷 选择分享二维码图片」（支持 `BarcodeDetector` 的浏览器识别后填入文本框）。
   - `importSharePayload` 合并 `shopping`（进入家人清单 `_family_shopping`，跳过本机库存已覆盖的待买项）与 `pantry`（同名取较大数量）；管理页新增 `#familyListPanel`（按超市分区，复制 / 全部入库 / 清空）。
   - 备份提醒 `_backup_meta` / `_backup_remind`：从未导出或超过 7 天未导出时管理页顶部出现 `#backupBanner`；设置页 `#backupSettings` 显示上次导出时间并可开关提醒；下载 / 复制备份后记录导出时间。

### 二、二档低成本项

6. **常买食材模板与批量补货**：核心 `PANTRY_TEMPLATES` 12 种常买食材（含建议用量与保质天数）；冰箱库存面板「📦 常买一键补齐」→ `template-sheet`，可勾选 / 全选 / 全不选；`restockPantry` 只补缺失或数量为 0 的项，已有且数量 > 0 的不覆盖，自动写入 `expire`。
7. **采购清单到家入库**：勾选已备后采购清单出现「📥 已买入库」→ 二次确认后把已勾选且未覆盖的食材按清单用量加入冰箱库存（按常买模板写保质期）并清除对应勾选；家人清单也支持「全部入库」。
8. **营养趋势图**：统计页 `#trendPanel`「📈 营养趋势」：蛋白质 / 膳食纤维 / 钠 / 热量 × 7 天 / 30 天切换，SVG 折线 + 目标（钠为上限）虚线 + 记录点与平均 / 最高汇总；无记录日期也显示空态面板。

## 数据与兼容

- 新增存储键：`_ing_prices`（单价）、`_health_log` / `_health_enabled`、`_backup_meta` / `_backup_remind`、`_family_shopping`、`_widget_config`；`exportData / importData / mergeData / clearAll` 全部纳入。
- `sharePayload(opts)` 可选附带 `shopping` / `pantry`，不传参数时结构与 v0.0.0.05 一致；`importSharePayload` 返回增加 `shopping` / `pantry` 计数。
- 分享码前缀仍为 `SR1-`；二维码库 `vendor/qrcode.js`（qrcode-generator 1.4.4，MIT）由 `build-preview.js` 在 `/*__QRCODE__*/` 处内联。
- 版本号首次按规则递增（v0.0.0.05 → v0.0.0.06）；`app/build.gradle` versionName/versionCode、旧验收脚本版本断言与预览文件名同步更新。

## 验收结果（2026-12-19，均为实际运行）

| 脚本 | 结果 |
|---|---|
| verify-v006.js（本版新增，535 项） | 535 / 535 |
| test-recipe-core.js | 642 / 642 |
| test-ui-browser.js | 118 / 118 |
| verify-v002.js | 149 / 149 |
| verify-v003.js | 30 / 30 |
| verify-v003b.js | 89 / 89 |
| verify-v004.js | 131 / 131 |
| verify-v005.js | 56 / 56 |
| verify-v005b.js | 444 / 444 |
| verify-v005c.js | 588 / 588 |
| verify-themes.js | 77 / 77 |
| verify-glass.js | 26 / 26 |
| verify-doodle.js | 31 / 31 |
| verify-share-panel.js | 18 / 18 |
| verify-add-date.js | 46 / 46 |
| verify-date-sheet-size.js | 32 / 32 |

`verify-v006.js` 覆盖：版本与静态检查、核心逻辑（成本 / 识餐 / 趋势 / 模板 / 备份间隔 / 健康目标 / 分享清单 / 导出导入合并清空）、8 项功能浏览器端到端，以及 4 个新弹层（识餐含识别结果、同步健康数据、桌面小组件、常买食材）× 3 视口（430×900 / 740 / 667）× 4 主题一屏且无需内部滚动检查，全程无 JS 异常。

## 目录说明

- `preview-v0.0.0.06.html`：本版成品（自包含单文件）
- `source/`：`recipe-core.js`、`preview.template.html`、`build-preview.js`、`bump-version.js`、`serve.js`、`sync-kotlin-catalog.js`、`verify-v006.js`、`VERSION`、`vendor/qrcode.js`
- `app-icon/`：图标源文件
- `README.md` / `CHANGELOG.md`：本版文档

> 线上共享版：https://daily-recipe-12229.app.workbuddy.host/ （当前线上为 v0.0.0.05，本版 v0.0.0.06 尚未重新发布）。
