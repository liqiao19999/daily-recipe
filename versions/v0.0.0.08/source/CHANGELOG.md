## v0.0.0.04 · 2026-12-17（已保存 ✅）

「最推荐先做」五项一起落地：随机推荐、多日采购清单、冰箱库存、营养目标按项设置、今日时间线与月历热力图。

**新增功能**
- **今天吃什么（随机推荐）**：记一餐「添加到餐次」右侧或空日期页按钮进入；按餐次（早/午/晚/加餐）、
  当天剩余热量、冰箱库存、常吃收藏加权随机挑 3 道菜（午晚餐优先 荤 + 素 + 主食，早餐优先主食/汤羹/早餐标签），
  每道菜附推荐理由（如「冰箱已有 2/3 种主料」）；支持「🔄 换一批」（排除已展示过的菜）、切换餐次、
  单道「＋ 记一份」、 「＋ 全部记入这一餐」，记入后跳到目标日期。
- **按周汇总采购清单**：采购清单标题右侧「📅 按周汇总」→ 汇总当前周（周一–周日）7 天食材用量，
  每项显示总用量与出现天数（×N 天）；可前后翻周 / 回到本周；任意一天勾选过「已备」或冰箱已有的项
  自动标「已备 / 已有」并排除出待买；支持复制「待买清单」。
- **冰箱库存（家里有什么）**：设置页「🧊 冰箱库存 → 管理冰箱库存」录入食材与数量（留空 = 不限量；
  同名累加；移除与清空均二次确认）。采购清单与按周汇总自动把已有食材标「已有」、隐藏勾选框、
  不计入待买，「全部勾选配料」只勾待买项，复制清单跳过已有项；随机推荐优先推荐能用现有食材做的菜。
- **每日营养目标按项设置**：设置页可分别设置热量（kcal）、蛋白质 / 脂肪 / 碳水 / 膳食纤维（g）与
  钠上限（mg），支持「恢复默认营养目标」。统计页进度条改为 6 项（含钠），新增 **🏅 营养目标评分**
  （按 85%–115% 达标区间，钠为上限项，0–100 分 + 优秀/良好/一般/需改善 + 各项状态）；
  饮食建议按新目标判定蛋白/纤维/钠，并在末尾给出「营养目标综合评分」与偏离项。
- **今日进食时间线 + 月历热量热力图**：统计页新增按 07:30 / 12:00 / 15:30 / 18:30 建议时段排列的
  时间线（每餐菜品与热量）；新增整月热力图（5 档着色、今天/选中标记、前后翻月、
  点任意一天直接跳到那天的食谱）；当天无记录时统计页也保留热力图。

**数据与兼容**
- 新增存储键 `_pantry`（冰箱库存）、`_nutrient_targets`（营养目标）；`exportData / importData / mergeData / clearAll`
  全部纳入（旧备份无这两个字段时保留本机值；合并对库存按食材并集、同单位取较大数量；重复合并幂等）；
  实时共享基于 exportData 自动同步新数据。
- `recipe-core.js`：新增 `nutrientScore / heatLevel / normalizeNutrientTargets / normalizePantryList /
  pantryCovers / pantryHas / aggregateIngredientsRange / recommendDishes` 纯函数；`buildAdvice` 支持第 4 个
  参数 `nutrientTargets`（默认值与旧版一致，保持向后兼容）；`APP_VERSION` 同步为 `v0.0.0.04`。

**验收（全部实际运行通过）**
- 新增 `verify-v004.js`：**129 / 129**（核心 68 + 浏览器 61；v0.0.0.05 管理页改版后适配为 131 项全通过）
- 回归：`test-recipe-core` 642 / 642、`test-ui-browser` 118 / 118、`verify-date-sheet-size` 32 / 32、
  `verify-doodle` 31 / 31、`verify-themes` 77 / 77、`verify-glass` 26 / 26、`verify-share-panel` 18 / 18、
  `verify-add-date` 46 / 46、`verify-v002` 149 / 149、`verify-v003` 30 / 30、`verify-v003b` 89 / 89
- 四主题截图检查：统计页（时间线 / 评分 / 热力图）、今天吃什么弹层均正常无溢出。

**改动文件**：`recipe-core.js`、`preview.template.html`、新增 `verify-v004.js`、`verify-v002.js / verify-v003.js / verify-v003b.js`（版本号断言同步）、构建产物（`preview-v0.0.0.04.html`、`index.html`、`web/index.html`）、`README.md`、`CHANGELOG.md`、`VERSION`、`app/build.gradle`。线上共享版（`web/` 发布）需另行发布。

## v0.0.0.05 · 2026-12-17（已保存 ✅）

冰箱库存与菜谱管理从设置页拆出，独立成「管理」页面。

**新增 / 调整**
- **底部「🗂️ 管理」标签（独立页面）**：底部导航由 4 个标签变为 5 个（食谱 / 统计 / 建议 / 管理 / 设置），
  新增 `#page-manage`，标题「冰箱与菜谱管理」；进入管理页时隐藏全局日期条，页面顶部只保留品牌与「+ 记一餐」。
- **冰箱库存（管理页内联）**：由原来的设置页弹层改为管理页内联面板（`#pantryPanel`）：
  标题带数量、空状态提示、食材名/数量/单位/加入表单（加入后自动清空输入框）、列表逐项移除、
  清空库存；移除与清空仍保留二次确认，数量留空 = 不限量，同名食材累加。
- **菜谱管理（管理页）**：`#dishManagePanel` 汇总菜谱总数 / 自定义数量 / 内置已改数量，
  提供「🍲 菜谱明细管理」与「＋ 新建自定义菜品」两个入口卡片，并直接列出全部自定义菜品（可删除，需二次确认）。
  从管理页进入菜谱明细管理后返回按钮显示「返回管理页」；从食材营养库进入仍显示「返回食材营养库」。
- **设置页精简**：移除原「🧊 冰箱库存」与「🍳 自定义菜品」两个面板，改为「🧊 冰箱与菜谱管理」入口面板，
  显示「冰箱库存 N 项 / 菜谱 N 道 / 自定义 N 道」计数与「进入管理页」按钮（点击跳到管理标签并高亮）。
- `renderAll` / `render()` 纳入 `renderManage()`；`body.tab-manage` 控制日期条隐藏；
  `window.__recipeApp` 暴露 `renderManage`；`recipe-core.js` 版本常量同步 `v0.0.0.05`。

**验收（全部实际运行通过）**
- 新增 `verify-v005.js`：**54 / 54**（核心 2 + 浏览器 52）
- 回归：`test-recipe-core` 642 / 642、`test-ui-browser` 118 / 118、`verify-date-sheet-size` 32 / 32、
  `verify-doodle` 31 / 31、`verify-themes` 77 / 77、`verify-glass` 26 / 26、`verify-share-panel` 18 / 18、
  `verify-add-date` 46 / 46、`verify-v002` 149 / 149、`verify-v003` 30 / 30、`verify-v003b` 89 / 89、
  `verify-v004` 131 / 131（冰箱库存段落适配为管理页内联）
- 四主题截图检查：玻璃 / 涂鸦 / 韩式 / 可爱四套主题下管理页两块面板、表单、入口卡片与 5 标签底栏均正常无溢出。

**补充修订（2026-12-17，按要求版本号保持 v0.0.0.05 不变）**
- **所有弹层一屏显示**：`openSheet` 统一输出 `.sheet-head`（固定标题栏）+ `.sheet-body`（内部滚动区）；
  `.sheet` 改为纵向 flex 容器、`max-height:92vh`、`overflow:hidden`，不再整层滚动。
- 各弹层分别限定布局，长列表只在内部滚动、操作按钮始终可见：
  - 记一餐（`add-sheet`）：外框 `min(92vh, 820px)`，日期按钮/快捷区/筛选区高度压缩，分类按钮改为单行横向滚动，
    菜品列表 `pick-list` 占满剩余空间并内部滚动；块间距仍保持 18px / 8px / 10px。
  - 按周汇总（`week-sheet`）：外框 `min(88vh, 720px)`，`week-list` 内部滚动，翻周栏与复制按钮固定。
  - 今天吃什么（`we-sheet`）：`we-list` 内部滚动，餐次与操作按钮固定。
  - 食材营养库（`ing-sheet`）与菜谱明细管理（`dish-sheet`）：外框 `min(88vh, 720px)`，列表内部滚动，导出/导入/返回等按钮固定可见。
  - 食材构成（`detail-sheet`）：食材列表内部滚动，合计与按钮固定。
  - 编辑菜谱明细 / 新建（编辑）自定义菜（`editor-sheet`）：菜名与分类/标签同行、六项营养改为 3 列 2 行网格，
    食材行区域 `dishIngList` / `ingList` 内部滚动，追加多行食材也不顶出屏幕。
  - 热量推荐（`reco-sheet`）：压缩表单、结果卡与按钮间距，常见手机视口一屏完整显示。
- 新增 `verify-v005b.js`：**444 / 444**（版本与骨架静态检查 + 3 个视口 × 全部 20 个弹层 + 追加食材行 + 四主题复检）。
- 回归全部通过：`test-recipe-core` 642/642、`test-ui-browser` 118/118、`verify-date-sheet-size` 32/32、
  `verify-doodle` 31/31、`verify-themes` 77/77、`verify-glass` 26/26、`verify-share-panel` 18/18、
  `verify-add-date` 46/46、`verify-v002` 149/149、`verify-v003` 30/30、`verify-v003b` 89/89、
  `verify-v004` 131/131、`verify-v005` 54/54。
- 四主题截图检查：记一餐、按周汇总、热量推荐、食材营养库、菜谱管理、编辑菜谱明细均完整一屏、无溢出。

**补充修订二（2026-12-17，版本号保持 v0.0.0.05 不变）**
- **两张卡片移入管理页**：设置页不再显示「🥗 食材营养库」与「🧊 冰箱与菜谱管理」两张卡片，
  设置页仅保留外观风格、热量推荐、每日营养目标、数据备份与恢复、一起记·实时共享、危险操作。
  - 管理页顶部新增概览卡片 `#manageSummary`：标题「🧊 冰箱与菜谱管理」，显示冰箱库存 N 项 / 菜谱 N 道 / 自定义 N 道（原「进入管理页」按钮移除）。
  - 管理页底部新增「🥗 食材营养库」卡片 `#ingNutriPanel`：查看 / 编辑食材、导入营养数据、统计口径切换（按菜品标称值 / 按食材明细估算）。
- 验收脚本适配：`verify-v005.js` 更新为 **56 / 56**（设置页无两卡片 + 管理页概览与营养库卡片 + 四主题四块面板）；
  `test-ui-browser.js`、`verify-v003.js`、`verify-v003b.js`、`verify-v005b.js` 改为从管理页进入食材营养库，全部通过。

**改动文件**：`VERSION`、`preview.template.html`、`recipe-core.js`（APP_VERSION）、`verify-v005.js`（新增）、
`verify-v005b.js`（补充修订新增）、
`verify-v004.js` / `verify-v002.js` / `verify-v003.js` / `verify-v003b.js`（版本号与选择器/流程适配）、
`test-ui-browser.js`（自定义菜流程改走管理页）、`app/build.gradle`、构建产物（`preview-v0.0.0.05.html`、
`index.html`、`web/index.html`）、`README.md`、`CHANGELOG.md`。线上共享版（`web/` 发布）需另行发布。

**补充修订三（2026-12-17，版本号保持 v0.0.0.05 不变）**
按建议一次性补齐「最推荐先做 5 项 + 值得做 8 项」共 13 项功能：

*一、最推荐先做*
- **一周菜单规划**：食谱页顶部「🗓️ 一周菜单」或管理页「打开一周菜单」进入 `plan-sheet`：按周（周一–周日，可前后翻周）给每天早/午/晚各餐安排菜品，选菜弹层 `plan-pick-sheet` 支持搜索、分类与忌口过滤；可「🎲 自动排未安排」「✅ 应用到当天」「📅 应用整周」（覆盖已有记录前二次确认）、「🛒 计划采购清单」（按超市分区，可复制待买清单）、「📄 复制上周」「清空本周」。菜单计划独立保存（`_week_plan`），不影响食谱记录。
- **记餐自动扣减冰箱库存（可开关、可撤销）**：记一餐 / 补餐 / 今天吃什么 / 快捷加菜按食材用量扣减已填数量的库存（单位一致才扣，扣到 0 自动移除；不限量不扣）；管理页可切换「记餐自动扣库存：开 / 关」（`_auto_deduct_pantry`），每次扣减写入 `_pantry_undo`，管理页显示「上次扣减：菜名（N 项）」并提供「撤销扣减」；提示条显示「已扣减冰箱 N 项」。
- **今日营养缺口与补餐建议**：食谱页有记录时显示 `#gapPanel`，4 个缺口标签（热量 / 蛋白质 / 膳食纤维 / 钠余量或超量），按缺口给出 3 道补餐建议（优先高蛋白 / 高纤维 / 清淡低热量，应用忌口过滤），点一下即按当前建议餐次记入。
- **体重与目标**：统计页新增 `#weightPanel`：记录体重（20–400kg、按日期覆盖）、目标（减脂 / 维持 / 增肌）与目标体重；显示最新体重、较首次记录变化、多条记录时绘制趋势折线图；「按体重重算推荐热量」与热量推荐弹层自动带入最新体重与目标（存储 `_weight_log` / `_weight_goal`）。
- **菜谱做法步骤**：菜品详情新增「📖 做法步骤」区域与「✍️ 编辑做法」弹层：可填写烹饪时间、难度（简单 / 中等 / 较难）与步骤（每行一步，自动去编号）；保存后详情显示有序步骤与「⏱ 分钟 · 难度」，食谱卡片同步显示时长与难度；随菜谱明细覆盖保存与导出 / 共享同步。

*二、值得做*
- **份量快捷调整**：记一餐弹层新增 0.5 / 1 / 1.5 / 2 份快捷选择（`#servPick`），添加提示显示份数，添加后回到默认 1 份。
- **整日 / 整周复制**：食谱页「📄 复制整天」进入 `copyday-sheet`：把当天全部菜品复制到任选日期（前后翻日），目标已有菜品时二次确认并按同菜合并份数；另提供「复制本周 → 下周」整周复制（同样二次确认合并）。
- **忌口与过敏原过滤**：管理页新增 `#dietPanel`，9 项忌口（海鲜 / 花生坚果 / 乳制品 / 鸡蛋 / 麸质 / 猪肉 / 牛肉 / 辛辣 / 素食）；开启后记一餐列表、菜单选菜、今天吃什么、补餐建议统一过滤（列表上方显示已启用的忌口提示），存储 `_diet_filters`。
- **冰箱临期提醒**：冰箱库存可填保质期（选填），库存行显示临期标签（3 天内 / 已过期）；食谱页顶部出现 `#expirePanel` 临期提醒条（3 天内与已过期食材）。
- **采购清单按超市分区**：当日清单、按周汇总、菜单计划采购清单及对应的复制文本统一按「蔬菜水果 → 肉蛋水产 → 米面粮油 → 豆制品 / 其他 → 调料干货」分区并排序，逛超市按动线走。
- **周报 / 月报**：食谱页「📊 周报 / 月报」或统计页、管理页入口进入 `report-sheet`：周报（可翻周）/ 月报（可翻月）展示记录天数、平均热量与达标天数、平均营养评分与等级、平均蛋白 / 纤维 / 钠与常吃菜品；支持「复制文本」与「🖼️ 保存分享图」（720×1000 PNG canvas）。
- **分享码**：管理页 `#shareCodePanel` 可「生成我的分享码」（包含自定义菜与一周菜单，`SR1-` 前缀 UTF-8 base64 文本）与「导入分享码」；导入前解析校验并二次确认，只合并新增 / 同 id 更新，不删除本机数据。

**数据与兼容**
- 新增存储键 `_week_plan` / `_weight_log` / `_weight_goal` / `_diet_filters` / `_auto_deduct_pantry` / `_pantry_undo`，`_pantry` 项新增可选 `expire`；`exportData / importData / mergeData / clearAll` 全部纳入（合并时周计划按日期餐次并集、体重只补缺日期、忌口取并集）。
- `recipe-core.js` 新增纯函数：`normalizeSteps / normalizeDifficulty / normalizeCookMinutes / difficultyLabel / pantryExpiryInfo / expiringPantry / deductPantry / dishFilterWords / normalizeDietFilters / dishMatchesFilters / filterDishesByFilters / shoppingSection / groupBySupermarket / nutritionGaps / periodReport / encodeShareCode / decodeShareCode` 等；`Repository` 新增周计划、体重目标、忌口、自动扣减与撤销、整日 / 整周复制、分享码导入导出、做法步骤保存等方法。
- 版本号保持 **v0.0.0.05** 不变（`VERSION`、核心 `APP_VERSION`、页面标题均未变）。

**验收（全部实际运行通过）**
- 新增 `verify-v005c.js`：**588 / 588**（版本与静态检查 + 13 项功能浏览器端到端 + 7 个新弹层 × 3 视口 × 4 主题一屏检查 + 无 JS 异常）
- 回归：`test-recipe-core` 642/642、`test-ui-browser` 118/118、`verify-v002` 149/149、`verify-v003` 30/30、`verify-v003b` 89/89、`verify-v004` 131/131、`verify-v005` 56/56、`verify-v005b` 444/444、`verify-themes` 77/77、`verify-glass` 26/26、`verify-doodle` 31/31、`verify-share-panel` 18/18、`verify-add-date` 46/46、`verify-date-sheet-size` 32/32。
- 改动文件：`recipe-core.js`、`preview.template.html`、新增 `verify-v005c.js`、构建产物（`preview-v0.0.0.05.html`、`index.html`、`web/index.html`）、`README.md`、`CHANGELOG.md`、`versions/v0.0.0.05/` 快照与 zip。

## v0.0.0.06 · 2026-12-19（已保存 ✅）

继续落地「一档 5 项 + 二档 3 项低成本项」：食材单价与成本、文字 / 小票识餐、健康数据同步、桌面小组件预览、家庭共享与备份提醒、常买食材一键补齐、采购到家入库、营养趋势图。版本号按规则递增到 **v0.0.0.06**。

**新增功能**
- **食材单价与成本统计**：管理页新增 `#pricePanel`（食材名 + 单价，g/ml 按「元/500g（ml）」计、其余按「元/个（份）」计，可移除）；统计页新增 `#costPanel`（今日食材成本、单价覆盖进度、最贵菜品 Top3）；食谱卡片显示「约 ¥x」、采购清单显示「待买估算」。
- **文字 / 小票识餐**：食谱页操作条「🍽️ 识餐」→ 粘贴菜名 / 外卖订单 / 小票文本，本地匹配菜谱库（支持长名优先、被包住的菜名、`x2` / `2份` 份数、过滤金额与合计等噪声），可移除匹配项、切换餐次后一键记入（走自动扣库存）；另提供拍照 / 选小票照片预览与联网 Tesseract OCR 识别（识别后回填文本框，失败给出降级提示）。
- **健康数据同步**：统计页新增 `#healthPanel` + `health-sheet`：可开关健康同步、同步步数 / 活动消耗 / 体重（网页版手动模拟，安卓端对接 Health Connect）；开启后当天活动消耗计入建议摄入热量（`effectiveCalorieTarget`，统计页目标联动），体重同步写入体重记录与趋势图。
- **桌面小组件预览**：管理页新增 `#widgetPanel` → `widget-sheet`：三种样式「今日营养 / 待买清单 / 常吃一键记」切换并记住偏好；「常吃一键记」可在应用内点一下给今天午餐 +1 份并即时刷新预览。
- **家庭共享与备份提醒**：分享码生成弹层新增「🛒 带上待买清单」「🧊 带上冰箱库存」选项，内容不长时本机生成二维码（`vendor/qrcode.js`，MIT）；导入弹层支持选择二维码图片识别（支持 `BarcodeDetector` 的浏览器）；导入后在管理页显示 `#familyListPanel`（按超市分区，可复制 / 全部入库 / 清空，跳过本机库存已覆盖的待买项）。备份提醒：管理页顶部 `#backupBanner` 在从未导出或超过 7 天未导出时提示；设置页 `#backupSettings` 显示上次导出时间并可开关提醒，导出（下载 / 复制）后记录时间。
- **常买食材一键补齐**：冰箱库存面板新增「📦 常买一键补齐」→ `template-sheet`：12 种常买食材模板（鸡蛋、牛奶、鸡胸肉、五花肉、西红柿、土豆、西兰花、胡萝卜、豆腐、大米、面条、生抽），可勾选 / 全选 / 全不选，一键补齐缺失或数量为 0 的项并写入建议保质期，已有且数量 > 0 的不覆盖。
- **采购清单到家入库**：勾选「已备」后采购清单出现「📥 已买入库」→ 二次确认后把已勾选且未覆盖的食材按清单用量加入冰箱库存（按常买模板写保质期）并清除对应勾选；家人清单同样可「全部入库」。
- **营养趋势图**：统计页新增 `#trendPanel`：蛋白 / 膳食纤维 / 钠 / 热量 4 指标 × 7 天 / 30 天切换，SVG 折线 + 目标（钠为上限）虚线 + 记录点与平均 / 最高汇总；无记录日期也显示趋势空态。

**数据与兼容**
- 新增存储键 `_ing_prices`、`_health_log`、`_health_enabled`、`_backup_meta`、`_backup_remind`、`_family_shopping`、`_widget_config`；`exportData / importData / mergeData / clearAll` 全部纳入。
- `sharePayload(opts)` 可选附带 `shopping`（待买清单）/ `pantry`（冰箱库存），不传参数保持原结构；`importSharePayload` 返回新增 `shopping` / `pantry` 合并数，导入待买清单时跳过本机库存已覆盖的食材。
- `recipe-core.js` 新增纯函数：`priceUnitLabel / priceBasis / normalizePriceList / findIngredientPrice / ingredientCost / dishCost / entriesCost / ingredientsCost / pricedIngredientCount / matchDishesFromText / parseServingAfter / nutritionTrend / PANTRY_TEMPLATES / restockPantryTemplates / findPantryTemplate / backupDaysSince / normalizeShoppingItems / normalizeHealthLog`；`Repository` 新增价格、健康、备份元数据 / 提醒、家人清单、小组件配置、`restockPantry`、`effectiveCalorieTarget` 等方法。
- `build-preview.js` 新增 `/*__QRCODE__*/` 注入占位；`serve.js` 与全部旧验收脚本的预览文件名同步为 `preview-v0.0.0.06.html`；旧验收脚本的版本断言更新为 0.0.0.06。
- 首次以正常规则递增版本号（v0.0.0.05 → v0.0.0.06）；`app/build.gradle` 的 versionName / versionCode 已同步。

**验收（全部实际运行通过）**
- 新增 `verify-v006.js`：**535 / 535**（版本与静态检查 + 新核心逻辑 + 8 项功能浏览器端到端 + 4 个新弹层 × 3 视口 × 4 主题一屏 / 无需内部滚动检查 + 无 JS 异常）
- 回归：`test-recipe-core` 642/642、`test-ui-browser` 118/118、`verify-v002` 149/149、`verify-v003` 30/30、`verify-v003b` 89/89、`verify-v004` 131/131、`verify-v005` 56/56、`verify-v005b` 444/444、`verify-v005c` 588/588、`verify-themes` 77/77、`verify-glass` 26/26、`verify-doodle` 31/31、`verify-share-panel` 18/18、`verify-add-date` 46/46、`verify-date-sheet-size` 32/32。
- 改动文件：`recipe-core.js`、`preview.template.html`、`build-preview.js`、`serve.js`、`vendor/qrcode.js`、新增 `verify-v006.js`、旧验收脚本（版本断言 / 预览文件名）、构建产物（`preview-v0.0.0.06.html`、`index.html`、`web/index.html`）、`VERSION`、`app/build.gradle`、`README.md`、`CHANGELOG.md`、`versions/v0.0.0.06/` 快照与 zip。

## v0.0.0.07 · 2026-12-19（已保存 ✅）

完善清单 9 项一次落地：单价按单位记录与换算、识餐同义词与空白容错、OCR 多 CDN 兜底与超时重试、健康同步统一有效热量目标 / 填 0 清除 / 仅体重、分享二维码 500 字符上限与放大显示、待买清单排除已备、jsQR 离线扫码、家人清单入库按单位换算合并、备份提醒扩展数据判定、趋势图 3 档刻度与数据点提示、选图入口无障碍按钮化。版本号按规则递增到 **v0.0.0.07**。

**完善与修复**
- **单价按单位记录与换算**：`ingredientUnitOf(name)` 按菜谱库中最常见单位确定计价单位（并列优先 g→ml）；单价保存时同时记录 `unit`；`pricePanelHtml` 输入食材名后即时提示「将按 元/500g 保存…」；单价 > 10000 拒绝并提示检查单位；`ingredientCost` 对旧数据（无 `unit`）保持原公式，单价单位与用量单位不同时经 `pricePerGram` + `unitToGrams` 换算（大虾 30 元/只 → 200g = 300 元；蛋清 1 元/个 → 100g ≈ 3.03 元）。
- **识餐同义词与空白容错**：新增 `RECOG_CANON` 同义词归一（西红柿→番茄、马铃薯/洋芋→土豆、卷心菜/圆白菜→包菜、菜花→花菜、地瓜/番薯→红薯、柿子椒→青椒、鸡胸肉→鸡胸、五花肉→五花、鸡蛋→蛋等）、`normalizeRecogText`（去空白/标点并保留原文下标映射）、`parseServingAfter` 兼容前导标点空白；「西红柿炒鸡蛋 2份」「番茄炒鸡蛋x2」「红烧 肉 x2」「拔丝地瓜」「手撕圆白菜」均能正确匹配，同义词菜名不再进「未匹配」。
- **OCR 兜底**：`loadExternalScript()` 多 CDN 依次回退（jsdelivr / unpkg / bootcdn），单源 20s 超时并清理失败标签；`runPhotoOcr()` 防重入、显示初始化 / 下载语言包 / 识别进度百分比、120s 超时，失败提示「识别不可用（超时/加载失败）请重试或手输」，结束后按是否有照片恢复按钮。
- **有效热量目标统一**：缺口卡、饮食建议、今天吃什么、周期报告统一使用 `repo.effectiveCalorieTarget(date)`（开启健康同步时 = 基础目标 + 活动消耗）；建议页开启同步时显示「已开启健康同步：热量目标 = 基础 X + 活动消耗 Y = Z kcal」；周期报告按各天有效目标平均值计算。
- **健康数据填写**：步数 / 活动消耗须为 ≥0 数字，体重 20–400；允许只填体重单独保存；步数与活动消耗都填 0（或均清空后保存）→ 校验通过后删除当天记录并提示「已清除 X 的健康数据」；三项都空提示至少填写一项。
- **分享二维码修正**：`renderShareCodeGen()` 内容超过 500 字符不生成二维码，改为提示「分享内容较长（N 字符）…请直接复制上方分享码发给家人」；二维码模块 4px + 边距 4，`.qr-img img` 不再写死 96px（`min-width:148px` + `image-rendering:pixelated`），加 `alt="分享二维码"`；生成带待买清单时排除本机当天已勾选「已备」或冰箱已有的项。
- **离线扫码**：新增 `vendor/jsqr.js`（jsQR 1.4.0，Apache-2.0，构建时内联）作 `BarcodeDetector` 不可用时的兜底；`scanQrFile(file)` 先将图片缩放到最长边 ≤1024 再 `jsQR(..., {inversionAttempts:'attemptBoth'})`，识别成功回填分享码并提示，失败给出可操作的失败提示；`window.__recipeApp.scanQrFile` 可测。
- **家人清单 / 采购入库单位换算**：`addListToPantry` 冰箱已有同名食材且单位不同时，用 `convertAmount` 换算到已有单位合并（不会误加）；无法换算（如“牛奶”盒 ↔ ml 异名单位混用）或原库存不限量则保留原库存并跳过，toast 分别提示入库 / 换算合并 / 保留原库存项数。
- **备份提醒数据判定扩展**：除进食记录外，自定义菜品、冰箱库存、常吃收藏、一周计划、菜品改动任一有数据也会出现备份提醒。
- **趋势图刻度与提示**：纵轴改为 1/1.5/2/2.5/3/4/5/6/8/10 × 10^k 整洁刻度 + 3 档横向网格与刻度文字；数据点带 `<title>MM-DD 指标值 单位</title>` 提示；指标 / 范围按钮加 `aria-pressed`；X 轴 7 天显示首尾、30 天显示首中尾日期。
- **无障碍与选图入口**：识餐照片与分享二维码图片选择改为 `<button type="button">` 触发隐藏 `<input type="file">`（保留原 input id，支持重复选择同一文件）；分享二维码补充 `alt`。

**数据与兼容**
- 新增 `vendor/jsqr.js`；`build-preview.js` 新增 `/*__JSQR__*/` 注入占位（紧随 `/*__QRCODE__*/`）。
- `recipe-core.js` 新增 / 改写：`MASS_UNITS / VOLUME_UNITS / COUNT_UNITS`、`unitOf`、`unitToGrams`、`gramsToUnit`、`convertAmount`、`ingredientUnitForName`、`pricePerGram`、`RECOG_CANON`、`RECOG_SKIP`、`normalizeRecogText`、`recogCanonName`；`priceUnitLabel / setIngredientPrice / ingredientCost / matchDishesFromText / parseServingAfter` 兼容升级；旧单价数据（无 `unit`）仍按原逻辑计费。
- 旧验收脚本（v002 / v003 / v003b / v004 / v005 / v005b / v005c / v006 及 themes 等）版本断言与预览文件名同步为 `0.0.0.07`；`serve.js`、`test-ui-browser.js` 预览文件名同步。

**验收（全部实际运行通过）**
- 新增 `verify-v007.js`：**112 / 112**（版本与静态检查 + 单位换算 / 成本 / 识餐同义词核心 + 单价提示 / OCR mock / 健康目标 / 二维码 / jsQR 离线扫码 / 入库换算 / 趋势图浏览器端到端 + 小屏 360×640 / 320×568 五标签页与 6 个新弹层检查 + 无 JS 异常）
- 回归：`test-recipe-core` 642/642、`test-ui-browser` 118/118、`verify-v002` 149/149、`verify-v003` 30/30、`verify-v003b` 89/89、`verify-v004` 131/131、`verify-v005` 56/56、`verify-v005b` 444/444、`verify-v005c` 588/588、`verify-v006` 535/535、`verify-themes` 77/77、`verify-glass` 26/26、`verify-doodle` 31/31、`verify-share-panel` 18/18、`verify-add-date` 46/46、`verify-date-sheet-size` 32/32。
- 改动文件：`recipe-core.js`、`preview.template.html`、`build-preview.js`、`serve.js`、`vendor/jsqr.js`、新增 `verify-v007.js`、旧验收脚本（版本断言 / 预览文件名）、构建产物（`preview-v0.0.0.07.html`、`index.html`、`web/index.html`）、`VERSION`、`app/build.gradle`、`README.md`、`CHANGELOG.md`、`versions/v0.0.0.07/` 快照与 zip。线上共享版仍为 v0.0.0.05，需另行发布 `web/`。

**补充修订（同日，版本号保持 v0.0.0.07）：新增柔和界面风 + 手绘涂鸦风调整为孟菲斯风**
- **新增第 5 套主题「柔和界面风」**（`soft` / `body.theme-soft`）：雾灰画布 `#f1f5f9`、云白卡片 `#ffffff` 24px 圆角无描边 + 石板灰/靛蓝柔光阴影（hover 上浮 6px 并转靛蓝 20% 阴影，500ms）；主按钮靛蓝 `#6366f1` 16px 圆角、16px/500 字重、静态阴影 `0 10px 24px` 靛蓝 25%，hover 上浮 4px 阴影扩至 `0 18px 32px` 35%，按下 `scale(0.96)` + 内凹阴影（300ms ease-in-out）；次级按钮 16px 圆角白底靠柔光阴影区分；主题切换按钮为靛蓝 10% 底的全圆角图标芯片；输入框雾灰底 16px 圆角（左右内边距 20px），聚焦转白 + 4px 靛蓝 20% 外环 + `0 10px 26px` 14% 柔光；标题 600 字重、标签 12px 全大写 0.02em 字距；图表强调色靛蓝/粉/薄荷绿；弹层 24px 顶部圆角白底 + 向上靛蓝柔光阴影；全程无纯黑、无硬描边。
- **手绘涂鸦风（`doodle`）调整为孟菲斯风（`memphis`）**：纸白 `#fdf6e3` 底、暖白卡片 `#fffdf6`、4px 纯黑描边、零圆角、6px 硬偏移阴影（hover 10px）；珊瑚 `#ff6b6b` / 蜜黄 `#feca57` / 电蓝 `#48dbfb` / 泡泡糖 `#ff9ff3` / 薄荷 `#1dd1a1` / 葡萄紫 `#5f27cd` 撞色；卡片带圆形 + 三角几何装饰（3px 黑描边），hover 时圆与三角朝不同方向位移旋转、标题硬切珊瑚色（Pop Swap）；主按钮珊瑚填充白字 4px 黑边 6px 硬阴影，hover 硬切蜜黄黑字 + 10px 阴影，按下 `translate(6px,6px)` 阴影归零（150ms）；输入框白底 4px 黑边零圆角，聚焦描边硬切电蓝 + 4px 蜜黄硬阴影；胶囊标签 3px 黑边零圆角；日历选中电蓝底 + 3px 硬阴影；胶囊/统计块/步骤条/弹层同步改为零圆角硬边体系；页面底色 `#fdf6e3`。
- **主题系统**：`THEME_ORDER = ['glass','soft','memphis','korean','cute']`（顶栏 🎨 按此循环），设置页「外观风格」改为 5 个按钮（2 列网格，奇数末位占满整行）；`normTheme` 将旧版本存过的 `doodle` 自动迁移为 `memphis`；`applyTheme` 同步维护 `theme-soft / theme-memphis / theme-korean / theme-cute` 并清除 `theme-doodle`；主题色 meta 同步（soft `#f1f5f9`、memphis `#fdf6e3`）；旧涂鸦 CSS 与散落组件适配（`lib-entry`、`add-date-btn`、`quick-chip` / `fav-btn` / `shop-check`、热力图、桌面小组件预览）全部重写为柔和 / 孟菲斯两套。
- **验收**：新增 `verify-soft.js` **79 / 79**、`verify-memphis.js` **85 / 85**（替代原 `verify-doodle.js`，旧值 `doodle` → `memphis` 迁移纳入验收）；`verify-themes.js` 更新为五主题循环 + 五选项 **90 / 90**；`verify-add-date.js` 五主题按钮样式 **47 / 47**；其余脚本主题列表 `doodle` → `memphis` 后全量回归通过：`test-recipe-core` 642、`test-ui-browser` 118、`verify-date-sheet-size` 32、`verify-glass` 26、`verify-share-panel` 18、`verify-v002` 149、`verify-v003` 30、`verify-v003b` 89、`verify-v004` 131、`verify-v005` 56、`verify-v005b` 444、`verify-v005c` 588、`verify-v006` 535、`verify-v007` 112。
- 改动文件：`preview.template.html`、构建产物（`preview-v0.0.0.07.html`、`index.html`、`web/index.html`）、`verify-memphis.js`（新）、`verify-soft.js`（新）、删除 `verify-doodle.js`、`verify-themes.js`、`verify-add-date.js`、`verify-v002/3b/4/5/5b/5c/6.js`（主题键）、`README.md`、`CHANGELOG.md`、`versions/v0.0.0.07/` 快照与 zip；`recipe-core.js` 未改动，版本号保持 v0.0.0.07。

**补充修订二（同日，版本号保持 v0.0.0.07）：全站图标改用内联 SVG（不再使用 emoji），主题按钮改主题色卡缩略预览**
- **图标系统**：模板内新增 `ICONS`（约 50 枚 24×24 Lucide 风格线性图标：`palette / utensils / chart / bulb / folder / settings / target / soup / book / pen / coins / trend / heart / footprints / flame / users / clipboard / inbox / cart / zap / salad / camera / scan / caldays / calendar / file / dice / trash / check / scale / clock / alarm / timer / star / alert / checkcircle / ban / package / snowflake / link / phone / refresh / download / image / save / award / sunrise / sun / moon / apple / meat / leaf / bowl / arrowur` 等）与辅助函数 `ico(name, cls)`（输出 `<svg class="icn" data-icon="…" viewBox="0 0 24 24" aria-hidden="true">`）、`mealIco(key)`、`catIco(key)`；图标以 `stroke:currentColor` 随主题着色，`--ic-sw` 线宽按主题调整（玻璃 1.9 / 柔和 1.85 / 孟菲斯 2.5 方头 / 韩式 1.55 / 可爱 2.15 圆头）。
- **UI 替换**：顶栏主题切换、底部五标签、所有面板标题、按钮（复制 / 入库 / 筛选 / 识别 / 扫码 / 备份 / 报告 / 计划等）、空状态图标、餐次（早/午/晚/加餐）与菜品分类（荤/素/主食/汤羹/其他）、健康步数与消耗、忌口提示、警告确认、收藏星标（实心 / 空心，含就地切换）、采购勾选框、常买模板勾选、快速常吃/最近图标等全部由 emoji 改为 SVG；`<select>` 选项不放 SVG 只保留文字；弹层标题中 emoji 同步移除；toast 文案去掉 emoji。`recipe-core.js` 的 `CATEGORIES` / `MEALS` 移除已无用的 `emoji` 字段。
- **主题选择器**：五套主题按钮由 emoji 改为「主题色卡缩略预览」`themeSwatch(key)`（`.th-sw-glass / soft / memphis / korean / cute` 用各自画布色 + 强调色圆点/方块示意，孟菲斯为黑边零圆角撞色块）；按钮改 `inline-flex` 居中，≤360px 窄屏缩至 24×18 色卡与 12px 文字，320px 下标签不换行、无溢出。
- **静态图标水合**：顶栏与底栏静态占位改 `data-ic=\"…\"`，启动时 `hydrateStaticIcons()` 填充 SVG，避免在 HTML 中重复路径。
- **验收**：全量回归通过（0 失败）——`test-recipe-core` 642、`test-ui-browser` 118、`verify-v002` 149（星标 / 快捷区图标断言改为检查 SVG `data-icon` 与填充）、`verify-v003` 30、`verify-v003b` 89、`verify-v004` 131、`verify-v005` 56、`verify-v005b` 444、`verify-v005c` 588（缺口卡标题 + 烹饪计时 SVG 断言）、`verify-v006` 535（健康步数 / 消耗 SVG 断言）、`verify-v007` 112、`verify-themes` 90、`verify-soft` 79、`verify-memphis` 85、`verify-glass` 26、`verify-add-date` 47、`verify-date-sheet-size` 32、`verify-share-panel` 18；360×640 与 320×568 下五主题按钮与文档无横向溢出；五主题截图目视检查通过；构建产物含 emoji 数为 0。
- 改动文件：`preview.template.html`、`recipe-core.js`（移除 `emoji` 字段）、构建产物（`preview-v0.0.0.07.html`、`index.html`、`web/index.html`）、`verify-v002.js`、`verify-v005c.js`、`verify-v006.js`、`README.md`、`CHANGELOG.md`、`versions/v0.0.0.07/` 快照与 zip；版本号保持 v0.0.0.07。

**补充修订三（同日，版本号保持 v0.0.0.07）：修复安卓端编译错误并产出 APK 安装包；线上共享版同步更新**
- **修复 Android 端 Kotlin 编译错误（自 v0.0.0.03 起遗留）**：`MealRepository.kt` 合并重复的两个 companion object（公开 `today()` / `format()`）；`DailyRecipeScreen.kt` 补 `import androidx.compose.ui.draw.clip`；`sync-kotlin-catalog.js` 把 441 道菜按每 40 道拆成 `group1()…group12()`、303 种食材按每 80 种拆成 `nutGroup1()…nutGroup4()`，`dishes` / `all` 由各组拼接，解决单对象 `<clinit>` 超过 JVM 64KB 导致的 `Method too large` 编译失败（重跑脚本已同步当前核心库）。
- **版本显示**：`Models.kt` 的 `APP_VERSION` 更新为 `v0.0.0.07`，与 `VERSION` / `app/build.gradle`（versionName 0.0.0.07 / versionCode 7）一致；`bump-version.js` 新增同步更新 `Models.kt` 的 `APP_VERSION`。
- **APK 构建**：`gradle assembleDebug`（Gradle 8.14.3 + JDK 17 + android-36，离线）`BUILD SUCCESSFUL`，产出 `app/build/outputs/apk/debug/app-debug.apk`（17,028,326 字节，APK Signature Scheme v2 验签通过），根目录另存 `daily-recipe-v0.0.0.07.apk`（SHA-256 `1A8555BE…7E448B`）；包名 `com.example.myapp`，versionCode 7 / versionName 0.0.0.07，应用名「每日食谱」，minSdk 24 / targetSdk 36。
- **线上共享版**：`web/` 已发布同步到线上，`https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV` 标题已确认 `每日食谱 v0.0.0.07 · 玻璃拟态`。
- **受限环境构建备注**：命令沙箱下 JVM 仅能在 `build/`、`app/build/`、`.gradle/` 内创建/删除目录，本次将 Gradle 用户目录复制到 `build/gradle-user-home`、Android 用户目录复制到 `build/android-user-home`、临时目录放到 `build/tmp`（均被 `.gitignore` 忽略）；`build.bat` 未改动，普通桌面环境按原方式即可。
- 改动文件：`app/src/main/java/com/example/myapp/data/MealRepository.kt`、`RecipeCatalog.kt`、`IngredientNutrition.kt`、`Models.kt`、`ui/DailyRecipeScreen.kt`、`sync-kotlin-catalog.js`、`bump-version.js`、`README.md`、`CHANGELOG.md`；`daily-recipe-v0.0.0.07.apk` 按 `.gitignore` 不入 git。

## v0.0.0.08 · 2026-12-27（已保存 ✅）

全端口完善：PWA 安装、夜间深色第六主题、打印/导出 PDF、安卓 WebView 壳对齐功能 + release 签名。

**新增功能**
- **PWA 安装**：`build-preview.js` 生成 `manifest.webmanifest`（name/short_name 每日食谱、standalone、start_url `./`、192×192 与 512×512 图标）与 `sw.js`（缓存名 `daily-recipe-v0.0.0.08`，网络优先 + 导航/资源离线回退 + 激活时清理旧版本缓存）；同步复制 `icon-192.png`、`icon-512.png`、`apple-touch-icon.png`（180）到根目录与 `web/`。模板 head 增加 `application-name`、`mobile-web-app-capable`、`apple-mobile-web-app-capable`、`apple-mobile-web-app-status-bar-style`、`apple-mobile-web-app-title`、`<link rel="manifest">`；页面末尾仅在 `http/https` 下注册 service worker（`file://` 单文件自动跳过）。线上与本地 `serve.js` 下可「添加到主屏幕」独立窗口打开并离线使用。
- **夜间深色主题（第六套，`night` / `body.theme-night`）**：纯深灰黑画布 `#0a0c10`（`html` `#07090d`）、无光斑无模糊；实色面板 `#141821` + 1px 描边 `#212838`、hover `#181d28`；文字 `#e6e9f0`、次要 `#8e99ad`、琥珀强调 `#e8a94f`；顶栏/底栏/弹层（`#12161f`）/输入框（`#161b24`）/按钮/切换器/日历/清单/标签/确认框全部实色化；图表配色 `#6ea8fe / #e8a94f / #7dd3a0`、热力图 5 档深色梯度；SVG 图标线宽 `--ic-sw:1.75`。`THEMES`/`THEME_ORDER` 加入 `night`，`applyTheme` 切换 `theme-night` 类；设置页主题按钮 5 → 6（色卡 `.th-sw-night`，窄屏 2 列 3 行），顶栏按钮循环六主题；设置页文案更新为「六种风格随时切换…夜间深色（护眼）」。
- **打印 / 导出 PDF**：内置 `@media print` 浅色打印样式——`@page{margin:12mm}`、隐藏 `.ambient/.glow/.night-nav/.bottomnav/.toast/.sheet/.no-print/.theme-toggle/.nav-arrow/.stepper/.mini-btn/.glass-btn/.fav-btn/.shop-check/.quick-row/.cal-tabs/.cal-foot/.filter-row/.shop-actions` 等；`.phone` 全宽、`.page:not(.active)` 隐藏只打印当前标签页；强制白底黑字、去阴影/模糊/过渡，面板统一白底细灰边圆角 8px；保留图表与热力图颜色。设置页新增「打印 / 导出 PDF」卡片（`#printPanel`，`data-act="print-page"`）、采购清单头部新增「打印」小按钮；新增 `printer` 图标；`print-page` 动作调用 `window.print()`（另存 PDF 由系统打印对话框完成）。
- **安卓端 WebView 壳（功能对齐网页版）**：`MainActivity` 改为加载 `file:///android_asset/index.html` 的 WebView 壳——JS / DOM Storage / database / allowFileAccess / wide viewport，开启 WebContentsDebugging；`onShowFileChooser` 通过 `ActivityResultContracts.StartActivityForResult` 支持 OCR 选图与扫码图片；外部 http(s) 链接交系统浏览器；返回键先 `goBack()` 再退出；`onSaveInstanceState` 保存 WebView 状态。`build-preview.js` 自动把构建产物同步到 `app/src/main/assets/index.html`（与 root/web/preview md5 一致）。原 Compose 原生界面文件保留但不再作为入口。
- **安卓 release 签名与构建**：生成 `app/release.keystore`（RSA 2048，别名 `dailyrecipe`，有效期 30 年，自用证书）；`app/build.gradle` 加 `signingConfigs.release`、release `signingConfig`、`lint { checkReleaseBuilds false; abortOnError false }`（离线环境无 `com.android.tools.lint:lint-gradle:31.6.1` 缓存）；`AndroidManifest.xml` 增加 `INTERNET` 权限（分享房间 / OCR CDN）。
- **验收**：新增 `verify-v008.js` **91/91**（PWA 静态与浏览器实测：manifest/sw 激活/Cache Storage/离线命中；夜间主题 25 项样式与变量、持久化、6 按钮色卡、窄屏 360/320 无溢出；打印静态规则、拦截 `window.print` 调用、`Emulation.setEmulatedMedia(print)` 实测隐藏顶底栏/白底/无阴影/仅当前页；安卓壳与签名静态）；`verify-themes.js` 更新为六主题循环与 6 选项并追加夜间类清理断言（**98/98**）；`verify-v005c.js` 修复「明天恰为下周一」时的整周复制测试污染（清掉已写入的明天再复制）；其余回归全部通过：`test-recipe-core` 642、`test-ui-browser` 118、`verify-date-sheet-size` 32、`verify-glass` 26、`verify-share-panel` 18、`verify-add-date` 47、`verify-soft` 79、`verify-memphis` 85、`verify-v002` 149、`verify-v003` 30、`verify-v003b` 89、`verify-v004` 131、`verify-v005` 56、`verify-v005b` 444、`verify-v006` 535、`verify-v007` 112。
- **APK**：`app/build/outputs/apk/release/app-release.apk` → 根目录 `daily-recipe-v0.0.0.08.apk`（11,275,203 字节；包名 com.example.myapp；versionCode 8 / versionName 0.0.0.08；minSdk 24 / targetSdk 36；`INTERNET` 权限；内置 `assets/index.html` 与网页产物 md5 一致；v2 签名校验通过，签名证书 CN=Daily Recipe；SHA-256 `0355fe993ef29a38ddcdab42a5fb42fba5460703abce54f253a84d021dcd0daa`）。
- **新增文件**：根目录/`web/`：`manifest.webmanifest`、`sw.js`、`icon-192.png`、`icon-512.png`、`apple-touch-icon.png`；`app/src/main/assets/index.html`；`app/release.keystore`（按 .gitignore 不入 git）；`verify-v008.js`。
- **改动文件**：`preview.template.html`、`build-preview.js`、`app/src/main/java/com/example/myapp/MainActivity.kt`、`app/build.gradle`、`app/src/main/AndroidManifest.xml`、`README.md`、`CHANGELOG.md`、`versions/v0.0.0.08/`、各验收脚本改动版本断言；`recipe-core.js`（APP_VERSION）；APK 按 .gitignore 不入 git。
- **线上共享版**：`web/` 已发布同步到线上 `https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV`，标题确认 `每日食谱 v0.0.0.08 · 玻璃拟态`，抓取页面 md5 与本地 `web/index.html` 一致（`b65ee2b7…`）；`manifest.webmanifest`、`sw.js`、`icon-192/512.png` 经带分享码的页面访问后均可 200 加载（托管平台会种下会话 cookie，无 cookie 直连资源为 403，浏览器正常）。GitHub main 与 tag `v0.0.0.08` 均已对齐到本版最终提交。

<!-- 新版本写在这里 -->

# 版本记录

> 当前已保存版本：**v0.0.0.07**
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

## v0.0.0.03 · 2026-12-17（开发完成）

菜谱库与食材营养库大扩充：内置菜谱 154 → **441 道**，食材 172 → **303 种**，菜系标签 13 → **19 个**，尽量覆盖日常三餐会吃到的菜。

**新增内容**
- 新增 6 个菜系 / 风味标签：**东北菜、西北菜、云贵菜、日韩、西餐、东南亚**（原家常/川/粤/鲁/苏/浙/闽/湘/徽/早餐/面食/小吃/凉菜保留；既有菜品补标：宫保鸡丁/鱼香肉丝/麻婆豆腐→川菜，地三鲜/拔丝地瓜→东北菜，肉夹馍→西北菜，炒年糕/寿司/关东煮/味噌汤→日韩，披萨/汉堡/薯条→西餐）
- 新增 **287 道**菜品，分类：荤菜 154 道、素菜 71 道、主食 122 道、汤羹 52 道、其他（小吃/甜品/蛋类）42 道
  - 东北菜：锅包肉、溜肉段、猪肉炖粉条、酸菜白肉、小鸡炖蘑菇、排骨炖豆角、杀猪菜、酱大骨、东北乱炖、得莫利炖鱼、尖椒干豆腐、东北大拉皮、东北饭包、韭菜盒子、粘豆包、烤冷面、麻辣拌、雪绵豆沙
  - 西北菜：羊肉泡馍、岐山臊子面、油泼面、兰州牛肉面、羊肉串、烤羊排、新疆大盘鸡、手抓饭、新疆炒米粉、烤馕、烤包子、牛肉烩面、胡辣汤、羊肉汤、凉皮、甑糕、大盘鸡拌面
  - 云贵菜：过桥米线、小锅米线、豆花米线、汽锅鸡、酸汤鱼、酸汤肥牛、菠萝饭、柠檬手撕鸡、老奶洋芋、洋芋粑、花溪牛肉粉、肠旺面、丝娃娃、折耳根炒腊肉、豆米火锅
  - 川菜：毛血旺、水煮鱼、冒菜、钵钵鸡、酸辣粉、重庆小面、红油抄手、钟水饺、干煸肥肠、干锅排骨、干锅虾、芋儿鸡、豆花鱼、蒜泥白肉、口水鸡、夫妻肺片、红糖冰粉、红糖糍粑、鱼香豆腐、干煸四季豆
  - 湘菜：口味虾、香辣蟹、腊味合蒸、萝卜干炒腊肉、酸豆角肉末、擂辣椒皮蛋、剁椒金针菇、剁椒蒸排骨、干锅茶树菇、外婆菜炒蛋、泡椒牛肉、常德牛肉粉、啤酒鸭、糖油粑粑
  - 粤菜：豉油鸡、盐焗鸡、脆皮烧肉、白灼菜心、蚝油生菜、清蒸多宝鱼、清蒸石斑鱼、蒜蓉蒸扇贝、姜葱炒蟹、干炒牛河、腊味煲仔饭、滑蛋牛肉饭、云吞面、牛腩面、猪肚鸡、椰子鸡、皮蛋瘦肉粥、及第粥、艇仔粥、虾饺、叉烧包、奶黄包、菠萝包、葡式蛋挞、双皮奶、姜撞奶、杨枝甘露
  - 鲁菜：九转大肠、坛子肉、炸藕盒、鲅鱼饺子、干炸里脊、糖醋里脊、醋溜白菜、奶汤鲫鱼、芫爆里脊、香菇烧白菜
  - 苏菜：盐水鸭、鸭血粉丝汤、蟹粉狮子头、蟹黄豆腐、响油鳝糊、无锡排骨、阳春面、雪菜肉丝、卤汁豆腐干、鲜肉月饼、酒酿圆子
  - 浙菜：宋嫂鱼羹、西湖莼菜羹、油焖春笋、梅干菜扣肉、雪菜黄鱼汤、片儿川、虾爆鳝面、桂花糯米藕、宁波汤圆、定胜糕、干菜焖肉、温州鱼丸汤
  - 闽菜：沙茶面、海蛎煎、姜母鸭、鱼丸汤、肉燕、锅边糊、醉排骨、南煎肝、芋泥、沙县拌面、沙县扁肉、福州鱼丸
  - 徽菜：徽州毛豆腐、一品锅、黄山烧饼、笋干烧肉、蕨菜炒腊肉、刀板香、火腿冬瓜汤、徽州圆子
  - 日韩：亲子丼、牛丼、猪排饭、照烧鸡腿饭、日式咖喱鸡饭、鳗鱼饭、天妇罗、玉子烧、日式饭团、茶泡饭、荞麦凉面、乌冬面、豚骨拉面、寿喜锅、章鱼小丸子、大阪烧、铜锣烧、三文鱼刺身、石锅拌饭、部队锅、韩式炸鸡、泡菜汤、大酱汤、韩式嫩豆腐汤、韩式烤五花肉、韩式冷面、紫菜包饭、泡菜饼、参鸡汤、韩式土豆排骨汤、辣炒鱿鱼、泡菜炒饭、海鲜葱饼
  - 西餐：番茄肉酱意面、奶油培根意面、黑椒牛柳意面、蘑菇奶油意面、蒜香虾仁意面、西班牙海鲜饭、黑椒牛排、凯撒沙拉、蔬果沙拉、土豆泥、南瓜浓汤、蘑菇奶油汤、火腿三明治、热狗、华夫饼、松饼、提拉米苏、芝士蛋糕、苹果派、墨西哥牛肉卷、奶油蘑菇烩饭、法式吐司、烤时蔬、牛油果吐司
  - 东南亚：冬阴功汤、泰式菠萝炒饭、泰式绿咖喱鸡、泰式炒河粉、芒果糯米饭、越南河粉、越南春卷、越式法棍、海南鸡饭、肉骨茶、咖喱叻沙、沙嗲串、印尼炒饭、椰汁西米露、芒果班戟、泰式海鲜冬阴功
  - 家常补充：红烧排骨、洋葱炒牛肉、黑椒牛柳、咖喱牛肉、土豆炖鸡、香菇滑鸡、黄焖鸡、三杯鸡、酱爆鸡丁、咖喱鸡、粉蒸肉、盐煎肉、红烧带鱼、清蒸鲳鱼、香煎三文鱼、番茄鱼片、红烧猪蹄、卤猪蹄、卤鸡腿、蜜汁烤翅、椒盐虾、蒜蓉粉丝虾、青椒炒蛋、番茄鸡蛋面、葱油拌面、蒜薹炒肉、韭菜炒虾仁、丝瓜炒蛋、西葫芦炒蛋、清炒荷兰豆、蚝油杏鲍菇、手撕杏鲍菇、干煸杏鲍菇、红烧冬瓜、蒜蓉菠菜、山药炒木耳、糖拌番茄、凉拌三丝、凉拌腐竹、皮蛋豆腐、凉拌海带丝、蒜泥茄子、炝拌土豆丝、水煮鸡蛋、煎蛋、茶叶蛋、酸奶水果杯、燕麦牛奶粥、凉拌木耳花生、海带豆腐汤
- 新增 **131 种**常见食材营养记录（肉类水产、豆制品、蔬菜菌菇、杂粮主食、乳品水果坚果、地方与异国调味料），每 100g 热量/蛋白质/脂肪/碳水/膳食纤维/钠；新菜营养按食材明细估算后取整，与「按食材统计」口径一致
- 同步 `node sync-kotlin-catalog.js` 重新生成 Kotlin 的 `RecipeCatalog.kt`（441 道）与 `IngredientNutrition.kt`（303 种）
- 测试期望同步：`test-recipe-core.js`、`test-ui-browser.js` 数量断言更新；新增 `verify-v003.js`

**验收（全部实际运行）**
| 脚本 | 结果 |
|---|---|
| `verify-v003.js`（新增） | 30 / 30 |
| `test-recipe-core.js` | 642 / 642 |
| `test-ui-browser.js` | 118 / 118 |
| `verify-v002.js` | 149 / 149 |
| `verify-add-date.js` | 46 / 46 |
| `verify-themes.js` | 77 / 77 |
| `verify-doodle.js` | 31 / 31 |
| `verify-date-sheet-size.js` | 32 / 32 |
| `verify-glass.js` | 26 / 26 |
| `verify-share-panel.js` | 18 / 18 |

**改动文件**：`recipe-core.js`、`preview.template.html`（食材库提示文案）、`test-recipe-core.js`、`test-ui-browser.js`、`app/src/main/java/.../RecipeCatalog.kt`、`IngredientNutrition.kt`、构建产物（`preview-v0.0.0.03.html`、`index.html`、`web/index.html`）、新增 `verify-v003.js`、`README.md`、`CHANGELOG.md`、`VERSION`、`app/build.gradle`。线上共享版（`web/` 发布）尚未同步，需要时另行发布。

### v0.0.0.03 补充修订 · 2026-12-17（版本号保持不变）

按用户要求不改版本号，直接在 v0.0.0.03 上做三项调整：

- **记一餐页上下间距**：弹层加 `add-sheet` 类，内容分为记录日期 / 常吃与最近 / 添加到餐次 / 搜索筛选 / 菜品列表 5 个区块，相邻区块统一 18px、组标题到内容 8px、搜索框→分类→菜系下拉各 10px、列表到「新建自定义菜」14px；四主题共用同一套间距
- **全部勾选配料**：采购清单新增「✓ 全部勾选配料」按钮（添加菜品后可用），一次把当前日期全部主料/调料标记已备并写入 `_shopping_checked`；数项已备时同时提供「取消全部勾选」，清空当天仍自动清勾选；复制清单按钮移到标题右侧
- **菜谱明细管理**：食材营养库顶部新增「🍲 菜谱明细管理」菜单 → 列出全部菜谱（全部 / 今日已添加 / 自定义 / 已改内置 四个筛选 + 搜索菜名/菜系/食材），点「编辑」可修改当前已添加菜谱的菜名、分类、菜系标签、热量/蛋白/脂肪/碳水/纤维/钠与食材用量行；内置菜修改另存本地覆盖（`_dish_overrides`，不改内置原始数据），支持单道「恢复默认」与「恢复全部内置明细」（二次确认）；自定义菜直接更新；保存后食谱卡片、统计、采购清单、建议立即生效，并随导出 / 恢复 / 合并 / 云端共享同步；核心新增 `dishOverrides / saveDishDetails / resetDishDetail / resetAllDishOverrides`，`APP_VERSION` 同步为 `v0.0.0.03`
- 同时清理了 `CHANGELOG.md` 顶部遗留的 v0.0.0.03 空占位条目

**补充修订验收（全部实际运行）**：新增 `verify-v003b.js` 89 / 89；`test-recipe-core.js` 642 / 642、`test-ui-browser.js` 118 / 118、`verify-v002.js` 149 / 149、`verify-v003.js` 30 / 30、`verify-add-date.js` 46 / 46、`verify-themes.js` 77 / 77、`verify-doodle.js` 31 / 31、`verify-date-sheet-size.js` 32 / 32、`verify-glass.js` 26 / 26、`verify-share-panel.js` 18 / 18。

## v0.0.0.02 · 2026-12-16（已保存 ✅）

按「增功能建议」优先做的一版：常吃与最近、复制本餐、采购清单勾选、JSON 合并备份。

**新增功能**
- 常吃与最近：记一餐顶部快捷区（收藏 ⭐ 优先 + 最近吃过 🕒，最多 8 个），点一下按 1 份记入所选日期与餐次；菜品列表与菜品明细可收藏/取消。收藏存于 `_favorites`，随导出 / 覆盖恢复 / 云端共享同步
- 复制本餐：每个餐次标题右侧「复制」→ 选目标日期（复用年/月/日三级日历，`copy` 模式：标题「选择复制日期」、摘要「将复制到这一天」、图例「将复制到」、底部「返回复制」/「回到今天」）+ 目标餐次，默认次日同餐次；来源与目标相同时拦截提示；复制按份数并入目标并切到目标日期
- 采购清单勾选：每项可标记已备，进度「已备 x / N」，勾选按日期保存（`_shopping_checked`），刷新不丢；清空当天自动清勾选；临时勾选不写入备份
- 备份增强：导出弹层新增「下载 .json」；恢复弹层支持选择 `.json` 文件或粘贴，新增「合并导入」`repo.mergeData()`——保留现有数据，同天同餐同菜份数取较大者（重复导入不翻倍，幂等），自定义菜同 id 以备份为准，食材营养 / 收藏取并集，目标 / 口径仅本机未设时采用备份值；原「覆盖恢复」保留
- 核心 Repository 新增：`favorites / toggleFavorite / recentDishIds / copyMeal / shoppingChecked / setShoppingChecked / mergeData`；`clearDay` 连带清勾选，`clearAll` 清收藏与勾选；旧版备份（无收藏字段）可正常恢复且不清掉本机收藏

**验收（全部实际运行）**

| 脚本 | 结果 |
|---|---|
| verify-v002.js（新增） | 149 / 149 |
| test-recipe-core.js | 349 / 349 |
| test-ui-browser.js | 118 / 118 |
| verify-date-sheet-size.js | 32 / 32 |
| verify-doodle.js | 31 / 31 |
| verify-themes.js | 77 / 77 |
| verify-glass.js | 26 / 26 |
| verify-share-panel.js | 18 / 18 |
| verify-add-date.js | 46 / 46 |

**改动文件**：`recipe-core.js`、`preview.template.html`、构建产物（`preview-v0.0.0.02.html`、`index.html`、`web/index.html`）、新增 `verify-v002.js`、`README.md`、`CHANGELOG.md`、`VERSION`、`app/build.gradle`。线上共享版（`web/` 发布）尚未同步，需要时另行发布。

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
