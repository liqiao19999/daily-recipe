/* v0.0.0.02 新功能验收：常吃/最近、复制本餐、采购清单勾选、JSON 合并备份。
 * 前置：node build-preview.js + node serve.js（8733）+ 调试浏览器 9223
 */
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var passN = 0, failN = 0;
function ok(cond, label, extra) {
  if (cond) { passN++; console.log('  ✓ ' + label); }
  else { failN++; console.log('  ✗ ' + label + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
}

var C = require('./recipe-core.js');

function fresh() {
  var mem = C.createMemoryStorage();
  return { repo: new C.Repository(mem), mem: mem };
}

function coreTests() {
  console.log('\n▸ 核心：版本与仓储接口');
  ok(C.APP_VERSION === 'v0.0.0.07', '核心版本号为 v0.0.0.07', C.APP_VERSION);
  var p = fresh().repo;
  ['favorites', 'toggleFavorite', 'recentDishIds', 'copyMeal', 'shoppingChecked', 'setShoppingChecked', 'mergeData'].forEach(function (fn) {
    ok(typeof p[fn] === 'function', 'Repository 提供 ' + fn + '()');
  });

  console.log('\n▸ 核心：收藏');
  var a = fresh();
  ok(a.repo.favorites().length === 0, '收藏初始为空');
  ok(a.repo.toggleFavorite('dishA') === true, '收藏 dishA 返回 true');
  a.repo.toggleFavorite('dishB');
  ok(JSON.stringify(a.repo.favorites()) === JSON.stringify(['dishB', 'dishA']), '最新收藏排在最前', a.repo.favorites());
  var a2 = new C.Repository(a.mem);
  ok(JSON.stringify(a2.favorites()) === JSON.stringify(['dishB', 'dishA']), '收藏随存储持久化');
  ok(a.repo.toggleFavorite('dishA') === false && a.repo.favorites().indexOf('dishA') < 0, '再次点击取消收藏');
  ok(a.repo.favorites().length === 1 && a.repo.favorites()[0] === 'dishB', '取消后只保留未取消项');

  console.log('\n▸ 核心：最近吃过');
  var r = fresh().repo;
  r.addDish('2026-12-10', 'd1', 1, 'BREAKFAST');
  r.addDish('2026-12-11', 'd2', 1, 'LUNCH');
  r.addDish('2026-12-11', 'd1', 2, 'DINNER');
  r.addDish('2026-12-12', 'd3', 1, 'BREAKFAST');
  r.addDish('2026-12-12', 'd1', 1, 'LUNCH');
  ok(JSON.stringify(r.recentDishIds(5)) === JSON.stringify(['d3', 'd1', 'd2']), '按日期倒序去重', r.recentDishIds(5));
  ok(JSON.stringify(r.recentDishIds(2)) === JSON.stringify(['d3', 'd1']), '遵守 limit');
  ok(r.recentDishIds().length === 3, '默认上限 6 个内返回全部');
  ok(fresh().repo.recentDishIds().length === 0, '没有记录时返回空数组');

  console.log('\n▸ 核心：复制某一餐');
  var c = fresh().repo;
  c.addDish('2026-12-01', 'egg', 1, 'BREAKFAST');
  c.addDish('2026-12-01', 'rice', 2, 'LUNCH');
  c.addDish('2026-12-01', 'soup', 1, 'DINNER');
  ok(c.copyMeal('2026-12-01', 'BREAKFAST', '2026-12-02', 'LUNCH') === 1, '复制早餐到次日午餐返回 1 道');
  var t2 = c.getDay('2026-12-02');
  ok(t2.length === 1 && t2[0].dishId === 'egg' && t2[0].mealType === 'LUNCH' && t2[0].servings === 1, '目标日期/餐次/份数正确', t2);
  c.copyMeal('2026-12-01', 'BREAKFAST', '2026-12-02', 'LUNCH');
  ok(c.getDay('2026-12-02')[0].servings === 2, '重复复制同菜按份数累加');
  ok(c.copyMeal('2026-12-01', 'LUNCH', '2026-12-03', 'DINNER') === 1, '可复制到不同日期和餐次');
  var t3 = c.getDay('2026-12-03');
  ok(t3.length === 1 && t3[0].dishId === 'rice' && t3[0].servings === 2 && t3[0].mealType === 'DINNER', '保留原份数并写入目标餐次', t3);
  ok(c.getDay('2026-12-01').length === 3, '复制不会改动来源日期');
  ok(c.copyMeal('2026-12-01', 'SNACK', '2026-12-03', 'SNACK') === 0, '空餐次复制返回 0');
  ok(c.getDay('2026-12-03').length === 1, '空餐次复制不产生记录');

  console.log('\n▸ 核心：采购清单勾选');
  var s = fresh().repo;
  ok(s.shoppingChecked('2026-12-01').length === 0, '勾选初始为空');
  s.setShoppingChecked('2026-12-01', ['MAIN|米', 'SEASONING|盐']);
  ok(JSON.stringify(s.shoppingChecked('2026-12-01')) === JSON.stringify(['MAIN|米', 'SEASONING|盐']), '勾选按日期保存');
  ok(s.shoppingChecked('2026-12-02').length === 0, '不同日期勾选互不影响');
  s.addDish('2026-12-01', 'egg', 1, 'BREAKFAST');
  s.clearDay('2026-12-01');
  ok(s.shoppingChecked('2026-12-01').length === 0, '清空当天连带清除勾选');
  s.setShoppingChecked('2026-12-03', ['MAIN|蛋']);
  s.setShoppingChecked('2026-12-03', []);
  ok(s.shoppingChecked('2026-12-03').length === 0, '传入空数组即清除勾选');

  console.log('\n▸ 核心：导出 / 恢复包含收藏');
  var e = fresh().repo;
  e.addDish('2026-12-05', 'egg', 2, 'BREAKFAST');
  e.toggleFavorite('egg'); e.toggleFavorite('rice');
  var json = e.exportData();
  ok(json.indexOf('_favorites') >= 0, '导出内容包含 _favorites');
  ok(json.indexOf('_shopping_checked') < 0, '临时采购勾选不写入备份');
  var f = fresh().repo;
  ok(f.importData(json) === 1, '覆盖恢复读回 1 条记录');
  ok(JSON.stringify(f.favorites()) === JSON.stringify(['rice', 'egg']), '覆盖恢复还原收藏', f.favorites());
  ok(f.getDay('2026-12-05')[0].servings === 2, '覆盖恢复保留份数');
  var oldStyle = JSON.stringify({ plans: { '2026-12-06': [{ dishId: 'egg', servings: 1, mealType: 'BREAKFAST' }] } });
  ok(f.importData(oldStyle) === 1 && f.favorites().length === 2, '旧版备份（无收藏字段）可恢复且不清掉本机收藏');

  console.log('\n▸ 核心：合并导入 mergeData');
  var A = fresh().repo;
  A.addDish('2026-12-10', 'egg', 2, 'BREAKFAST');
  A.addDish('2026-12-10', 'rice', 1, 'LUNCH');
  A.addDish('2026-12-11', 'soup', 1, 'DINNER');
  A.saveCustomDish({ id: 'custom_shared', name: '共享菜', category: 'OTHER', nutrition: C.nutrition(100, 5, 3, 10, 1, 200), ingredients: [{ name: '蛋', amount: 50, unit: 'g', type: 'MAIN' }], tags: [] });
  A.saveCustomDish({ id: 'custom_same', name: '来源版菜', category: 'MEAT', nutrition: C.nutrition(200, 10, 8, 10, 1, 300), ingredients: [], tags: [] });
  A.setIngredientNutrition([{ name: '鸡蛋', calories: 150, protein: 12, fat: 10, carbs: 1, fiber: 0, sodium: 130 }]);
  A.toggleFavorite('egg'); A.toggleFavorite('soup');
  A.setCalorieTarget(1800); A.setNutritionMode('ingredient');
  var backup = A.exportData();

  var B = fresh().repo;
  B.addDish('2026-12-10', 'egg', 1, 'BREAKFAST');   // 同日同餐同菜，份数更小
  B.addDish('2026-12-10', 'mifan', 1, 'LUNCH');     // 同日不同菜
  B.addDish('2026-12-09', 'keep', 1, 'DINNER');     // 本机独有日期
  B.saveCustomDish({ id: 'custom_same', name: '本机版菜', category: 'MEAT', nutrition: C.nutrition(150, 8, 6, 8, 1, 250), ingredients: [], tags: [] });
  B.saveCustomDish({ id: 'custom_local', name: '本机独有', category: 'VEGETABLE', nutrition: C.nutrition(50, 2, 1, 8, 2, 100), ingredients: [], tags: [] });
  B.setIngredientNutrition([
    { name: '鸡蛋', calories: 100, protein: 10, fat: 6, carbs: 1, fiber: 0, sodium: 100 },
    { name: '盐', calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0, sodium: 39000 }
  ]);
  B.setCalorieTarget(2200);
  B.toggleFavorite('rice');

  var n1 = B.mergeData(backup);
  ok(n1 > 0, '合并返回变更条数 > 0', n1);
  var d10 = B.getDay('2026-12-10');
  ok(d10.length === 3, '12-10 保留本机并补齐，共 3 条', d10);
  var eggEntry = d10.filter(function (x) { return x.dishId === 'egg'; })[0];
  ok(eggEntry && eggEntry.servings === 2, '同日同餐同菜份数取较大值（不相加）', eggEntry);
  ok(d10.some(function (x) { return x.dishId === 'mifan'; }), '本机同日其他菜保留');
  ok(B.getDay('2026-12-11').length === 1 && B.getDay('2026-12-11')[0].dishId === 'soup', '备份新增日期被补入');
  ok(B.getDay('2026-12-09').length === 1 && B.getDay('2026-12-09')[0].dishId === 'keep', '本机独有日期保留');
  var catB = B.dishCatalog();
  ok(!!catB.custom_shared && catB.custom_shared.name === '共享菜', '备份里的新自定义菜被合并');
  ok(!!catB.custom_same && catB.custom_same.name === '来源版菜', '同 id 自定义菜以备份为准');
  ok(!!catB.custom_local && catB.custom_local.name === '本机独有', '本机独有自定义菜保留');
  var ingB = B.ingredientOverrides();
  var ingVals = Object.keys(ingB).map(function (k) { return ingB[k]; });
  var eggRec = ingVals.filter(function (x) { return x.name === '鸡蛋'; })[0];
  var saltRec = ingVals.filter(function (x) { return x.name === '盐'; })[0];
  ok(eggRec && eggRec.calories === 150, '食材营养同键以备份为准', eggRec);
  ok(!!saltRec, '食材营养并集保留本机其他键');
  ok(JSON.stringify(B.favorites().slice().sort()) === JSON.stringify(['egg', 'rice', 'soup']), '收藏取并集', B.favorites());
  ok(B.calorieTarget() === 2200, '合并保留本机已有目标');
  ok(B.nutritionMode() === 'ingredient', '本机未设口径时采用备份口径');

  var snap10 = JSON.stringify(B.getDay('2026-12-10'));
  var n2 = B.mergeData(backup);
  ok(n2 === 0, '重复合并同一备份无变更（幂等）', n2);
  ok(JSON.stringify(B.getDay('2026-12-10')) === snap10 && B.getDay('2026-12-11').length === 1, '重复合并后数据不变');
  var customCount = B.customDishes().length;

  var E = fresh().repo;
  var ne = E.mergeData(backup);
  ok(ne > 0 && E.calorieTarget() === 1800 && E.nutritionMode() === 'ingredient', '空库合并会采用备份的目标与口径', { ne: ne, target: E.calorieTarget(), mode: E.nutritionMode() });
  ok(!!E.dishCatalog().custom_shared && E.favorites().length === 2 && E.recordedDates().length === 2, '空库合并恢复菜品/收藏/记录');
  ok(B.mergeData('{oops') === -1, '无效 JSON 返回 -1');
  ok(B.mergeData('[]') === -1, '非对象 JSON 返回 -1');
  ok(B.mergeData('{}') === 0 && B.customDishes().length === customCount, '空对象没有可合并内容，返回 0 且不改数据');

  console.log('\n▸ 核心：清空全部数据');
  var z = fresh().repo;
  z.addDish('2026-12-01', 'egg', 1, 'BREAKFAST');
  z.toggleFavorite('egg');
  z.setShoppingChecked('2026-12-01', ['MAIN|蛋']);
  z.clearAll();
  ok(z.recordedDates().length === 0 && z.favorites().length === 0 && z.shoppingChecked('2026-12-01').length === 0, '清空全部同时清除收藏与勾选');
}

async function uiTests() {
  var t = await (await fetch('http://127.0.0.1:9223/json')).json();
  var page = t.filter(function (x) { return x.type === 'page'; })[0];
  if (!page) throw new Error('没有可用的调试页面');
  var ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });
  var seq = 0, pending = {}, errs = [];
  ws.onmessage = function (ev) {
    var m = JSON.parse(ev.data);
    if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') {
      var d = m.params.exceptionDetails;
      errs.push((d.exception && d.exception.description) || d.text);
    }
  };
  function send(method, params) {
    return new Promise(function (res) { var id = ++seq; pending[id] = res; ws.send(JSON.stringify({ id: id, method: method, params: params || {} })); });
  }
  async function ev(expr) {
    var r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) { var ed=r.result.exceptionDetails; return { __err: ed.text, desc: (ed.exception && ed.exception.description), line: ed.lineNumber }; }
    return r.result && r.result.result && r.result.result.value;
  }
  async function txt(sel) {
    return ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");return e?e.textContent.trim():null;})()");
  }
  async function click(sel) {
    await ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");if(e)e.click();})()");
  }
  async function count(sel) {
    return ev("document.querySelectorAll(" + JSON.stringify(sel) + ").length");
  }
  async function ready() {
    for (var k = 0; k < 30; k++) {
      if ((await ev('!!window.__recipeApp')) === true) return;
      await sleep(300);
    }
    throw new Error('页面未就绪');
  }

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
  await sleep(1300);
  await ev('localStorage.clear();location.reload()');
  await sleep(1300);
  await ready();
  await send('Page.bringToFront');

  var ctx = await ev("(function(){var C=window.RecipeCore;var app=window.__recipeApp;var t=app.state.date;return {today:t,tomorrow:C.shiftDate(t,1),yesterday:C.shiftDate(t,-1),tomorrowLabel:C.formatDate(C.shiftDate(t,1)),seedDates:app.repo.recordedDates().length};})()");
  ok(ctx.seedDates >= 7, '示例数据覆盖最近 7 天（' + ctx.seedDates + ' 天）');

  console.log('\n▸ 浏览器：记一餐顶部「常吃与最近」');
  await click('[data-act=add]'); await sleep(450);
  ok(await count('.sheet #quickRow') === 1, '记一餐弹层出现常吃与最近区域');
  var chipN = await count('#quickRow .quick-chip');
  ok(chipN > 0 && chipN <= 8, '最近吃过自动生成快捷菜（' + chipN + ' 个，≤ 8）');
  ok((await txt('#quickRow .quick-chip .q-add')) === '＋', '快捷菜带「＋」提示一键记录');
  var firstChipId = await ev("document.querySelector('#quickRow .quick-chip').getAttribute('data-id')");
  ok((await ev("(function(){var c=document.querySelector('#quickRow .quick-chip .q-ic svg');return c?c.getAttribute('data-icon'):'';})()")) === 'clock', '未收藏的快捷菜显示最近时钟图标（SVG）');
  var chipTitle = await ev("document.querySelector('#quickRow .quick-chip .q-nm').textContent.trim()");
  ok(chipTitle.length > 0, '快捷菜显示菜名：' + chipTitle);

  ok(await count('.pick .fav-btn') > 0, '菜品列表每行带收藏星标');
  ok(await count('.pick .fav-btn.on') === 0, '初始没有收藏高亮');
  var favId = await ev("document.querySelector('.pick .fav-btn').getAttribute('data-id')");
  await click('.pick .fav-btn'); await sleep(300);
  ok(await ev('window.__recipeApp.repo.favorites().length') === 1 && await ev('window.__recipeApp.repo.favorites()[0]') === favId, '点 ☆ 后写入收藏并持久化');
  var starSel = '.pick .fav-btn[data-id=' + JSON.stringify(favId) + ']';
  var starNow = await ev("(function(){var b=document.querySelector(" + JSON.stringify(starSel) + ");var sv=b?b.querySelector('svg.icn'):null;return b?{hit:true,cls:b.className,txt:b.textContent,ico:sv?sv.getAttribute('data-icon'):'',fill:sv?getComputedStyle(sv).fill:'',hasIcn:!!sv}:{hit:false};})()");
  ok(starNow && starNow.hit && starNow.cls.indexOf('on') >= 0 && starNow.hasIcn && starNow.ico === 'star' && starNow.fill !== 'none', '星标就地变为实心星形（SVG 填充）', starNow);
  ok(await ev("(function(){var c=document.querySelector('#quickRow .quick-chip');var sv=c?c.querySelector('.q-ic svg'):null;return !!(c && c.getAttribute('data-id')=== " + JSON.stringify(favId) + " && sv && sv.getAttribute('data-icon')==='star' && sv.classList.contains('icn-fill'));})()") === true, '收藏的菜立刻出现在顶部快捷区并带实心星形图标');
  ok((await ev("document.querySelector('.sheet .st').textContent")).indexOf('记一餐') >= 0, '收藏操作不关闭记一餐面板');

  console.log('\n▸ 浏览器：快捷菜一键记一份');
  await click('#mealPick [data-meal=DINNER]'); await sleep(350);
  ok((await ev("(function(){var b=document.querySelector('#mealPick [data-meal=DINNER]');return b && b.classList.contains('on');})()")) === true, '可切换餐次为晚餐');
  var beforeQuick = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").filter(function(e){return e.dishId===" + JSON.stringify(favId) + " && e.mealType==='DINNER';}).reduce(function(s,e){return s+e.servings;},0)");
  await click('#quickRow .quick-chip'); await sleep(450);
  ok((await ev('window.__recipeApp.state.date')) === ctx.today, '快捷添加后停留在记录日期');
  var afterQuick = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").filter(function(e){return e.dishId===" + JSON.stringify(favId) + " && e.mealType==='DINNER';}).reduce(function(s,e){return s+e.servings;},0)");
  ok(afterQuick === beforeQuick + 1, '快捷添加为所选餐次增加 1 份', { before: beforeQuick, after: afterQuick });
  ok((await txt('#toast')).indexOf('已添加「') >= 0, '提示已添加菜品名', await txt('#toast'));
  ok(await ev("!document.querySelector('.sheet [data-act=choose-dish]') || document.querySelector('#sheetBackdrop').classList.contains('open') === false"), '快捷添加后面板自动关闭');

  console.log('\n▸ 浏览器：复制本餐（来源保护 / 目标选择 / 写入）');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(250);
  ok(await count('.meal-head [data-act=copy-meal]') > 0, '每个餐次标题出现「复制」按钮');
  await click('.meal-head [data-act=copy-meal][data-meal=LUNCH]'); await sleep(400);
  ok((await txt('.sheet .st')).indexOf('复制午餐') >= 0, '复制弹层标题标明来源餐次', await txt('.sheet .st'));
  ok((await txt('.sheet .add-date-btn .adb-main')) === ctx.tomorrowLabel, '目标日期默认次日', await txt('.sheet .add-date-btn .adb-main'));
  ok((await ev("(function(){var b=document.querySelector('#copyMealPick .glass-btn.on');return b?b.getAttribute('data-meal'):null;})()")) === 'LUNCH', '目标餐次默认与来源相同');
  // 来源与目标相同时应拦截
  await ev("window.__recipeApp.copyState.toDate = window.__recipeApp.copyState.fromDate; window.__recipeApp.copyState.toMeal = window.__recipeApp.copyState.fromMeal; true");
  var beforeGuard = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").length");
  await click('[data-act=do-copy-meal]'); await sleep(300);
  ok((await txt('#toast')).indexOf('相同') >= 0, '来源=目标时拦截并提示', await txt('#toast'));
  ok(await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").length") === beforeGuard, '被拦截时不会写入重复记录');
  ok(await count('.sheet [data-act=do-copy-meal]') === 1, '被拦截后弹层保留可调整');

  // 重新打开并走日历选择目标
  await click('.sheet [data-act=close-sheet]'); await sleep(250);
  await click('.meal-head [data-act=copy-meal][data-meal=LUNCH]'); await sleep(400);
  await click('.sheet .add-date-btn'); await sleep(450);
  ok((await txt('.date-sheet .st')) === '选择复制日期', '选择目标日期时标题为「选择复制日期」', await txt('.date-sheet .st'));
  var sumTxt = await txt('.date-sheet .cal-summary');
  ok(sumTxt.indexOf('将复制到这一天') >= 0, '日历摘要提示「将复制到这一天」', sumTxt);
  ok((await txt('.date-sheet .cal-legend')).indexOf('将复制到') >= 0, '日历图例显示「将复制到」', await txt('.date-sheet .cal-legend'));
  ok(await count('.date-sheet [data-act=copy-date-cancel]') === 1, '复制模式的底部按钮为「返回复制」');
  ok(await count('.date-sheet .cal-grid .cal-cell') === 42, '复制模式日历仍固定 42 格');
  var copyCtx = await ev("(function(){var C=window.RecipeCore;var app=window.__recipeApp;var t=app.state.date;var tm=C.shiftDate(t,1);var p=C.parseDate(tm);var y=p.getFullYear(),m=p.getMonth();function ds(d){return y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');}var cand=ds(1);if(cand===t)cand=ds(2);cand=cand===tm?ds(2):cand;var lunch=app.repo.getDay(t).filter(function(e){return e.mealType==='LUNCH';});return {target:cand,lunch:lunch};})()");
  await click('.cal-cell[data-act=cal-pick-day][data-date="' + copyCtx.target + '"]'); await sleep(450);
  ok((await txt('.sheet .add-date-btn .adb-main')) === (await ev('window.RecipeCore.formatDate(' + JSON.stringify(copyCtx.target) + ')')), '选完日期自动回到复制面板并更新目标日期');
  ok(await count('#copyMealPick') === 1, '返回复制面板（非记一餐面板）');
  await click('#copyMealPick [data-meal=DINNER]'); await sleep(350);
  ok((await ev("(function(){var b=document.querySelector('#copyMealPick .glass-btn.on');return b?b.getAttribute('data-meal'):null;})()")) === 'DINNER', '可改选目标餐次为晚餐');
  var preDinner = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(copyCtx.target) + ").filter(function(e){return e.mealType==='DINNER';}).map(function(e){return {dishId:e.dishId,servings:e.servings};})");
  await click('[data-act=do-copy-meal]'); await sleep(500);
  ok((await ev("document.querySelector('#sheetBackdrop').classList.contains('open')")) === false, '确认复制后弹层关闭');
  ok((await ev('window.__recipeApp.state.date')) === copyCtx.target, '主界面切到复制目标日期');
  ok((await txt('#toast')).indexOf('已复制') >= 0, '提示已复制道数', await txt('#toast'));
  var expDinner = {};
  preDinner.forEach(function (x) { expDinner[x.dishId] = x.servings; });
  copyCtx.lunch.forEach(function (x) { expDinner[x.dishId] = (expDinner[x.dishId] || 0) + x.servings; });
  var gotDinner = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(copyCtx.target) + ").filter(function(e){return e.mealType==='DINNER';}).map(function(e){return {dishId:e.dishId,servings:e.servings};})");
  var gotMap = {};
  gotDinner.forEach(function (x) { gotMap[x.dishId] = x.servings; });
  ok(JSON.stringify(gotMap) === JSON.stringify(expDinner), '目标日期晚餐得到来源午餐的全部菜品与份数', { want: expDinner, got: gotMap });
  var srcLunchNow = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").filter(function(e){return e.mealType==='LUNCH';}).length");
  ok(srcLunchNow === copyCtx.lunch.length, '来源午餐未被修改');

  console.log('\n▸ 浏览器：采购清单勾选');
  await ev("window.__recipeApp.state.date=" + JSON.stringify(ctx.today) + ";window.__recipeApp.renderAll();true"); await sleep(350);
  var shopN = await count('.summary-panel .ing-row');
  ok(shopN > 1, '采购清单渲染 ' + shopN + ' 行');
  ok(await count('.summary-panel .shop-check') === shopN, '每行都有勾选框');
  ok((await txt('.summary-panel .hint')).indexOf('已备 0 / ' + shopN) >= 0, '初始提示已备 0 / ' + shopN, await txt('.summary-panel .hint'));
  await click('.summary-panel .shop-check'); await sleep(350);
  ok(await count('.summary-panel .ing-row.done') === 1, '点击后该行标记为已备');
  ok((await ev("document.querySelector('.summary-panel .shop-check').getAttribute('aria-checked')")) === 'true', '勾选框 aria-checked=true');
  ok((await txt('.summary-panel .hint')).indexOf('已备 1 / ' + shopN) >= 0, '进度更新为已备 1 / ' + shopN);
  ok(await count('.summary-panel .shop-clear') === 1, '出现「取消全部勾选」按钮');
  ok(await ev("window.__recipeApp.repo.shoppingChecked(" + JSON.stringify(ctx.today) + ").length") === 1, '勾选状态写入存储');
  await click('.summary-panel .ing-row:nth-of-type(1) .shop-check'); await sleep(250); // maybe header rows; just toggle second checkbox by index
  var checkedNow = await count('.summary-panel .ing-row.done');
  if (checkedNow < 2) {
    await ev("document.querySelectorAll('.summary-panel .shop-check')[1].click()"); await sleep(300);
  }
  ok(await count('.summary-panel .ing-row.done') === 2, '可继续勾选第二项（已备 2 项）', await count('.summary-panel .ing-row.done'));
  ok((await txt('.summary-panel .hint')).indexOf('已备 2 / ' + shopN) >= 0, '进度更新为已备 2 / ' + shopN);
  // 切换日期：其他日期互不影响
  await ev("window.__recipeApp.state.date=" + JSON.stringify(ctx.yesterday) + ";window.__recipeApp.renderAll();true"); await sleep(300);
  ok(await count('.summary-panel .ing-row.done') === 0, '切到昨天后没有已备勾选');
  ok((await txt('.summary-panel .hint')).indexOf('已备 0 / ') >= 0, '昨天进度从 0 开始');
  await ev("window.__recipeApp.state.date=" + JSON.stringify(ctx.today) + ";window.__recipeApp.renderAll();true"); await sleep(300);
  ok(await count('.summary-panel .ing-row.done') === 2, '切回今天恢复 2 项已备');
  // 刷新持久化
  await ev('location.reload()'); await sleep(1400); await ready();
  ok(await count('.summary-panel .ing-row.done') === 2, '刷新页面后今天的勾选仍保持');
  ok((await txt('.summary-panel .hint')).indexOf('已备 2 / ') >= 0, '刷新后进度显示已备 2 项');
  await click('.summary-panel .shop-clear'); await sleep(350);
  ok(await count('.summary-panel .ing-row.done') === 0, '点「取消全部勾选」清除全部已备');
  ok(await ev("window.__recipeApp.repo.shoppingChecked(" + JSON.stringify(ctx.today) + ").length") === 0, '清除勾选同步写入存储');

  console.log('\n▸ 浏览器：备份导出与合并导入');
  ok(await ev("window.__recipeApp.repo.favorites().length") === 1, '刷新后收藏仍保持');
  await click('[data-tab=settings]'); await sleep(350);
  await click('[data-act=export]'); await sleep(400);
  var backup = await ev("document.querySelector('#exportText').value");
  ok(typeof backup === 'string' && backup.indexOf('_favorites') >= 0 && backup.indexOf('"plans"') >= 0, '导出文本包含计划与收藏');
  ok(await count('.sheet [data-act=download-export]') === 1 && await count('.sheet [data-act=copy-export]') === 1, '导出弹层提供下载 .json 与复制文本');
  ok((await txt('.sheet [data-act=download-export]')).indexOf('.json') >= 0, '下载按钮标明 .json 文件');
  await click('.sheet [data-act=close-sheet]'); await sleep(250);

  var mod = await ev("(function(){var app=window.__recipeApp;var t=" + JSON.stringify(ctx.today) + ";var y=" + JSON.stringify(ctx.yesterday) + ";var before={yCount:app.repo.getDay(y).length,tCount:app.repo.getDay(t).length,target:app.repo.calorieTarget()};app.repo.clearDay(y);var cat=app.repo.dishCatalog();var have={};app.repo.getDay(t).forEach(function(e){have[e.dishId]=1;});var pick=Object.keys(cat).filter(function(id){return !have[id];})[0];app.repo.addDish(t,pick,1,'SNACK');app.repo.setCalorieTarget(2300);app.renderAll();return {before:before,pick:pick,yAfterClear:app.repo.getDay(y).length,tAfter:app.repo.getDay(t).length};})()");
  ok(mod.before.yCount > 0 && mod.yAfterClear === 0, '测试准备：清掉昨天的记录（原 ' + mod.before.yCount + ' 条）');
  ok(mod.tAfter === mod.before.tCount + 1, '测试准备：今天新增 1 道菜并改目标为 2300');

  await click('[data-act=import]'); await sleep(400);
  ok(await count('.sheet #importFile') === 1, '恢复弹层提供选择 .json 文件');
  ok((await ev("document.querySelector('#importFile').type")) === 'file' && (await ev("document.querySelector('#importFile').accept")).indexOf('json') >= 0, '文件选择限制为 .json');
  ok(await count('.sheet [data-act=do-merge]') === 1 && await count('.sheet [data-act=do-import]') === 1, '同时提供「合并导入」与「覆盖恢复」');
  // 无效 JSON 直接拦截
  await ev("document.querySelector('#importText').value='{bad json';true");
  await click('[data-act=do-merge]'); await sleep(300);
  ok((await txt('#toast')).indexOf('格式') >= 0, '无效 JSON 提示格式不正确', await txt('#toast'));
  ok(await count('.sheet [data-act=confirm-yes]') === 0, '无效 JSON 不进入确认弹层');
  // 合并导入
  await ev("document.querySelector('#importText').value=" + JSON.stringify(backup) + ";true");
  await click('[data-act=do-merge]'); await sleep(350);
  ok((await txt('.sheet .st')).indexOf('合并导入') >= 0, '合并前弹出确认', await txt('.sheet .st'));
  ok((await txt('.sheet .confirm-warn')).indexOf('不会删除现有数据') >= 0, '确认弹层说明不会删除现有数据');
  await click('.sheet [data-act=confirm-yes]'); await sleep(500);
  ok((await txt('#toast')).indexOf('已合并') >= 0, '合并完成提示', await txt('#toast'));
  ok(await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.yesterday) + ").length") === mod.before.yCount, '备份里昨天的记录被补回', await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.yesterday) + ").length"));
  var todayAfter = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").map(function(e){return e.dishId;})");
  ok(todayAfter.indexOf(mod.pick) >= 0 && todayAfter.length === mod.before.tCount + 1, '今天新增的菜保留且不重复', todayAfter.length);
  ok(await ev("window.__recipeApp.repo.calorieTarget()") === 2300, '合并保留本机已有目标 2300');
  ok(await ev("window.__recipeApp.repo.favorites().length") === 1, '收藏合并后仍只有一份不重复');
  // 幂等：再次合并同一份
  await click('[data-act=import]'); await sleep(350);
  await ev("document.querySelector('#importText').value=" + JSON.stringify(backup) + ";true");
  await click('[data-act=do-merge]'); await sleep(300);
  await click('.sheet [data-act=confirm-yes]'); await sleep(450);
  ok((await txt('#toast')).indexOf('没有新的内容可合并') >= 0, '重复合并同一备份提示没有新内容', await txt('#toast'));
  ok(await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.today) + ").length") === mod.before.tCount + 1, '重复合并后当天条数不变');
  ok(await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(ctx.yesterday) + ").length") === mod.before.yCount, '重复合并后昨天条数不变');

  console.log('\n▸ 浏览器：四主题下的新组件样式与无溢出');
  await click('[data-tab=recipe]'); await sleep(200);
  for (var i = 0; i < 4; i++) {
    var th = ['glass', 'memphis', 'korean', 'cute'][i];
    await ev("window.__recipeApp.applyTheme('" + th + "', false)"); await sleep(200);
    await click('[data-act=add]'); await sleep(400);
    var st = await ev("(function(){var c=document.querySelector('#quickRow .quick-chip');var s=document.querySelector('#sheet');var btn=document.querySelector('.pick .fav-btn');if(!c||!s)return null;var cs=getComputedStyle(c);return {bg:cs.backgroundColor,border:cs.borderTopWidth,bodyCls:document.body.className,favColor:btn?getComputedStyle(btn).color:null,overflow:s.scrollWidth>s.clientWidth+1};})()");
    ok(st && st.bg && st.bg !== 'rgba(0, 0, 0, 0)' && st.bg !== 'transparent', '主题 ' + th + '：快捷菜有可见底色', st && st.bg);
    ok(st && (st.bodyCls.indexOf('theme-' + th) >= 0 || th === 'glass'), '主题 ' + th + '：body 挂载对应主题类', st && st.bodyCls);
    ok(st && st.overflow === false, '主题 ' + th + '：记一餐弹层无横向溢出');
    await ev('window.__recipeApp.closeSheet()'); await sleep(200);
  }
  await ev("window.__recipeApp.applyTheme('glass', false)"); await sleep(150);

  // 复制弹层窄屏也无溢出
  await click('.meal-head [data-act=copy-meal]'); await sleep(400);
  var copyOverflow = await ev("(function(){var s=document.querySelector('#sheet');return s? s.scrollWidth>s.clientWidth+1 : null;})()");
  ok(copyOverflow === false, '复制面板无横向溢出');
  ok(await count('.sheet .add-date-btn') === 1 && await count('#copyMealPick .glass-btn') === 4, '复制面板含日期按钮与四个餐次按钮');
  await ev('window.__recipeApp.closeSheet()'); await sleep(200);

  console.log('\n▸ 浏览器：JS 异常检查');
  ok(errs.length === 0, '全程无未捕获 JS 异常', errs.slice(0, 3));
  ws.close();
}

(async function () {
  try {
    coreTests();
    await uiTests();
  } catch (e) {
    failN++;
    console.log('  ✗ 验收运行异常：' + (e && e.stack || e));
  }
  console.log('\n结果：' + passN + ' 通过 / ' + failN + ' 失败');
  if (failN > 0) process.exit(1);
})();
