/* v0.0.0.07 新功能验收：
 *   1) 「今天吃什么」随机推荐（餐次适配 + 剩余热量 + 库存优先 + 换一批）
 *   2) 按周汇总采购清单（多日食材合并、已备/库存排除、复制）
 *   3) 冰箱库存（家里有什么：管理 + 采购清单标已有 + 推荐优先）
 *   4) 每日营养目标按项设置（蛋白/脂肪/碳水/纤维/钠 + 综合评分 + 建议）
 *   5) 今日进食时间线 + 月历热量热力图（点击跳转日期）
 * 前置：node build-preview.js + node serve.js（8733）+ 调试浏览器 9223
 */
var C = require('./recipe-core.js');
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var passN = 0, failN = 0;
function ok(cond, label, extra) {
  if (cond) { passN++; console.log('  ✓ ' + label); }
  else { failN++; console.log('  ✗ ' + label + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
}
function fresh() {
  var mem = C.createMemoryStorage();
  return { repo: new C.Repository(mem), mem: mem };
}

/* ================= 一、核心纯逻辑 ================= */
console.log('\n▸ 版本与接口');
ok(C.APP_VERSION === 'v0.0.0.07', '核心版本为 v0.0.0.07', C.APP_VERSION);
['normalizeNutrientTargets', 'nutrientScore', 'heatLevel', 'normalizePantryList', 'pantryCovers', 'pantryHas',
  'aggregateIngredientsRange', 'recommendDishes', 'DEFAULT_NUTRIENT_TARGETS'].forEach(function (fn) {
  ok(typeof C[fn] !== 'undefined', '核心导出 ' + fn);
});
var p0 = fresh().repo;
['nutrientTargets', 'setNutrientTargets', 'resetNutrientTargets', 'pantry', 'setPantry', 'addPantryItem',
  'removePantryItem', 'clearPantry'].forEach(function (fn) {
  ok(typeof p0[fn] === 'function', 'Repository 提供 ' + fn + '()');
});

console.log('\n▸ 每日营养目标');
var tRepo = fresh().repo;
ok(JSON.stringify(tRepo.nutrientTargets()) === JSON.stringify({ protein: 60, fat: 60, carbs: 275, fiber: 25, sodium: 2000 }), '默认目标：蛋白 60 / 脂肪 60 / 碳水 275 / 纤维 25 / 钠 2000');
tRepo.setNutrientTargets({ protein: 80, sodium: 1800, fat: 'abc', carbs: -5 });
var nt1 = tRepo.nutrientTargets();
ok(nt1.protein === 80 && nt1.sodium === 1800 && nt1.fat === 60 && nt1.carbs === 275, '局部更新：合法值生效、非法值忽略', nt1);
ok(JSON.stringify(C.normalizeNutrientTargets({ protein: '95', fat: 0 })) === JSON.stringify({ protein: 95, fat: 60, carbs: 275, fiber: 25, sodium: 2000 }), 'normalizeNutrientTargets 容错补默认');
tRepo.resetNutrientTargets();
ok(tRepo.nutrientTargets().protein === 60 && tRepo.nutrientTargets().sodium === 2000, '重置恢复默认目标');

console.log('\n▸ 营养目标评分');
var cat = p0.dishCatalog();
var scDefault = C.nutrientScore([{ dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' }], cat, 2000, null);
ok(scDefault.items.length === 6 && scDefault.score >= 0 && scDefault.score <= 100 && ['优秀', '良好', '一般', '需改善'].indexOf(scDefault.level) >= 0, '评分返回 6 项与总分/等级', { score: scDefault.score, level: scDefault.level });
var calItem = scDefault.items.filter(function (x) { return x.key === 'calories'; })[0];
var sodiumItem = scDefault.items.filter(function (x) { return x.key === 'sodium'; })[0];
ok(calItem && calItem.status === 'low' && calItem.score < 100, '热量 680/2000 判为偏低并扣分', calItem);
ok(sodiumItem && sodiumItem.limit === true && sodiumItem.status === 'good', '钠 900/2000 未超上限判为达标', sodiumItem);
var scCustom = C.nutrientScore([{ dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' }], cat, 700, { protein: 10, fat: 10, carbs: 10, fiber: 2, sodium: 500 });
ok(scCustom.score < scDefault.score, '换成更严格/不匹配目标后评分下降', { def: scDefault.score, custom: scCustom.score });
var scSodium = C.nutrientScore([{ dishId: 'hongshaorou', servings: 3, mealType: 'LUNCH' }], cat, 2000, { sodium: 1000 });
var sod = scSodium.items.filter(function (x) { return x.key === 'sodium'; })[0];
ok(sod.status === 'high' && sod.score < 50, '钠超上限按超出比例扣分', sod);
var scBalanced = C.nutrientScore([
  { dishId: 'xiaomi zhou', servings: 1, mealType: 'BREAKFAST' },
  { dishId: 'mifan', servings: 1, mealType: 'LUNCH' },
  { dishId: 'xihualan', servings: 1, mealType: 'LUNCH' },
  { dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' },
  { dishId: 'donggu paigu tang', servings: 1, mealType: 'DINNER' }
], cat, 2000, null);
ok(scBalanced.score > 60 && scBalanced.items.some(function (x) { return x.status === 'good'; }), '均衡一天评分明显提升', { score: scBalanced.score, level: scBalanced.level });

console.log('\n▸ 热量热力等级');
ok([0, 200, 1000, 1700, 2000, 2600].map(function (c) { return C.heatLevel(c, 2000); }).join(',') === '0,1,2,3,3,4', 'heatLevel 分档：无记录/很低/偏低/适中/偏高', [0, 200, 1000, 1700, 2000, 2600].map(function (c) { return C.heatLevel(c, 2000); }));

console.log('\n▸ 冰箱库存');
var pr = fresh().repo;
pr.addPantryItem({ name: '鸡蛋', amount: 0 });
pr.addPantryItem({ name: '番茄', amount: 500, unit: 'g' });
pr.addPantryItem({ name: '番茄', amount: 200, unit: 'g' });
var pl = pr.pantry();
ok(pl.length === 2 && pl[1].name === '番茄' && pl[1].amount === 700, '同名食材合并累加数量', pl);
pr.addPantryItem({ name: '鸡蛋', amount: 3, unit: '个' });
ok(pr.pantry()[0].amount === 3 && pr.pantry()[0].unit === '个', '未填数量(不限量)再填数量则改为具体数量', pr.pantry()[0]);
ok(C.pantryCovers(pl, '番茄', 600, 'g') === true && C.pantryCovers(pl, '番茄', 800, 'g') === false, '数量足够才覆盖，不足不算');
ok(C.pantryCovers(pl, '番茄', 600, '个') === false, '单位不同不算覆盖');
ok(C.pantryCovers(pl, '鸡蛋', 99, '个') === true && C.pantryCovers(pl, '牛肉', 1, 'g') === false, '不限量覆盖任意用量；未录入不覆盖');
ok(C.pantryHas(pl, '鸡蛋') === true && C.pantryHas(pl, '土豆') === false, 'pantryHas 判断是否有该食材');
ok(C.normalizePantryList(['葱', { name: ' 姜 ', amount: 'abc' }, { name: '' }]).length === 2, 'normalizePantryList 支持字符串并过滤空名');
pr.addPantryItem({ name: '  葱  ', amount: 0 });
ok(pr.pantry().some(function (p) { return p.name === '葱'; }), '新增库存食材（名称去空格）');
pr.removePantryItem('鸡蛋');
ok(pr.pantry().length === 2 && !C.pantryHas(pr.pantry(), '鸡蛋'), '移除库存食材');
pr.clearPantry();
ok(pr.pantry().length === 0, '清空库存');
var pr2 = fresh().repo;
pr2.addPantryItem({ name: '豆腐', amount: 0 });
ok(new C.Repository(pr2.storage).pantry().length === 1, '库存写入存储可跨实例读取');

console.log('\n▸ 多日食材汇总');
var agg = C.aggregateIngredientsRange([
  { date: '2026-12-15', entries: [{ dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' }] },
  { date: '2026-12-17', entries: [{ dishId: 'hongshaorou', servings: 2, mealType: 'DINNER' }] }
], cat);
var pork = agg.filter(function (x) { return x.name === '五花肉'; })[0];
ok(pork && pork.amount === 450 && pork.days.length === 2, '跨日同名食材用量累加并记录出现天数', pork);
ok(agg.every(function (x, i) { return i === 0 || x.type !== 'MAIN' || agg[i - 1].type === 'MAIN'; }), '主料在前、调料在后');
var aggEmpty = C.aggregateIngredientsRange([{ date: '2026-12-15', entries: [] }], cat);
ok(aggEmpty.length === 0, '无菜品时返回空清单');

console.log('\n▸ 今天吃什么：随机推荐');
var rng = function () { return 0.42; };
var picks = C.recommendDishes(cat, 'LUNCH', { rng: rng, favorites: ['hongshaorou'], count: 3 });
ok(picks.length === 3, '默认返回 3 道菜', picks.length);
ok(new Set(picks.map(function (x) { return x.id; })).size === 3, '推荐结果不重复');
ok(picks.every(function (x) { return cat[x.id] && typeof x.calories === 'number' && x.reason; }), '每项包含菜名/热量/推荐理由');
var lunchCats = picks.map(function (x) { return x.category; });
ok(lunchCats.indexOf('MEAT') >= 0 && lunchCats.indexOf('VEGETABLE') >= 0 && lunchCats.indexOf('STAPLE') >= 0, '午/晚餐优先按 荤+素+主食 搭配', lunchCats);
var pExclude = C.recommendDishes(cat, 'LUNCH', { rng: rng, exclude: picks.map(function (x) { return x.id; }) });
ok(pExclude.length === 3 && pExclude.every(function (x) { return picks.every(function (p) { return p.id !== x.id; }); }), 'exclude 排除已展示菜品（换一批不重复）');
var pRemain = C.recommendDishes(cat, 'LUNCH', { rng: rng, remaining: 500 });
ok(pRemain.length === 3 && pRemain.every(function (x) { return x.calories <= 500; }), '剩余热量约束下不推荐超过剩余的菜', pRemain.map(function (x) { return x.calories; }));
var pBk = C.recommendDishes(cat, 'BREAKFAST', { rng: rng, count: 2 });
ok(pBk.length === 2 && pBk.every(function (x) { return cat[x.id].category === 'STAPLE' || cat[x.id].category === 'SOUP' || (cat[x.id].tags || []).indexOf('早餐') >= 0; }), '早餐优先主食/汤羹/早餐标签', pBk.map(function (x) { return cat[x.id].name + ':' + cat[x.id].category; }));
var pPantry = C.recommendDishes(cat, 'LUNCH', { rng: function () { return 0.01; }, pantry: [{ name: '五花肉', amount: 0 }, { name: '鸡胸肉', amount: 0 }, { name: '西兰花', amount: 0 }, { name: '大米', amount: 0 }] });
ok(pPantry.some(function (x) { return /冰箱已有/.test(x.reason); }), '冰箱有货时优先推荐并说明理由', pPantry.map(function (x) { return x.name + '：' + x.reason; }));
var pOne = C.recommendDishes(cat, 'SNACK', { rng: rng, count: 1 });
ok(pOne.length === 1, '可指定推荐数量');
var pNone = C.recommendDishes({}, 'LUNCH', {});
ok(Array.isArray(pNone) && pNone.length === 0, '空目录返回空数组不报错');

console.log('\n▸ 备份 / 恢复 / 合并 / 清空纳入新数据');
var a = fresh().repo;
a.addPantryItem({ name: '五花肉', amount: 300, unit: 'g' });
a.addPantryItem({ name: '鸡蛋', amount: 0 });
a.setNutrientTargets({ protein: 85, sodium: 1600 });
a.addDish('2026-12-17', 'hongshaorou', 1, 'LUNCH');
var dump = JSON.parse(a.exportData());
ok(Array.isArray(dump._pantry) && dump._pantry.length === 2, '导出包含冰箱库存 _pantry', dump._pantry);
ok(dump._nutrient_targets && dump._nutrient_targets.protein === 85 && dump._nutrient_targets.sodium === 1600, '导出包含营养目标 _nutrient_targets', dump._nutrient_targets);
var b = fresh().repo;
b.importData(JSON.stringify(dump));
ok(b.pantry().length === 2 && b.nutrientTargets().protein === 85, '覆盖恢复写回库存与营养目标');
b.clearAll();
ok(b.pantry().length === 0 && b.nutrientTargets().protein === 60 && b.nutrientTargets().sodium === 2000, '清空全部数据同时清除库存与营养目标');
var oldStyle = JSON.stringify({ _version: 1, plans: {}, _calorie_target: '1900' });
b.addPantryItem({ name: '豆腐', amount: 0 });
b.setNutrientTargets({ protein: 77 });
b.importData(oldStyle);
ok(b.pantry().length === 1 && b.nutrientTargets().protein === 77, '旧版备份（无新字段）恢复时不丢本机库存与目标');
var c = fresh().repo;
var mergeN1 = c.mergeData(JSON.stringify(dump));
ok(c.pantry().length === 2 && c.nutrientTargets().protein === 85, '合并导入补入库存与营养目标', { n: mergeN1, pantry: c.pantry(), nt: c.nutrientTargets() });
var mergeN2 = c.mergeData(JSON.stringify(dump));
ok(mergeN2 === 0, '重复合并同一备份幂等', mergeN2);
var d = fresh().repo;
d.addPantryItem({ name: '鸡蛋', amount: 10, unit: '个' });
d.setNutrientTargets({ protein: 99 });
var dumpB = JSON.parse(a.exportData());
var mergeN3 = d.mergeData(JSON.stringify(dumpB));
var dEgg = d.pantry().filter(function (p) { return p.name === '鸡蛋'; })[0];
ok(dEgg && dEgg.amount === 10 && dEgg.unit === "个", '合并时同食材单位不同则跳过，保留本机库存记录', d.pantry());
ok(d.nutrientTargets().protein === 99, '合并时已设置的目标不被覆盖', d.nutrientTargets());

console.log('\n▸ 饮食建议使用营养目标');
var advDef = C.buildAdvice([{ dishId: 'hongshaorou', servings: 3, mealType: 'LUNCH' }], cat, 2000);
ok(advDef.some(function (x) { return x.title === '蛋白质不足' || x.title === '蛋白质充足'; }), '建议中包含蛋白质项');
ok(advDef.some(function (x) { return x.title === '钠摄入偏高'; }), '默认钠目标 2000 下高钠判偏高');
var advPro = C.buildAdvice([{ dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' }], cat, 2000, { protein: 120 });
var proAdv = advPro.filter(function (x) { return x.title === '蛋白质不足'; })[0];
ok(proAdv && proAdv.detail.indexOf('120') >= 0, '提高蛋白目标后建议文案引用新目标', proAdv && proAdv.detail);
var advSod = C.buildAdvice([{ dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' }], cat, 2000, { sodium: 500 });
ok(advSod.some(function (x) { return x.title === '钠摄入偏高' && x.detail.indexOf('500') >= 0; }), '降低钠上限后 900mg 判偏高并引用新上限');
var advScore = advPro.filter(function (x) { return /综合评分/.test(x.title); })[0];
ok(advScore && advScore.title.indexOf('分') >= 0, '建议末尾给出营养目标综合评分', advScore && advScore.title);
var advEmpty = C.buildAdvice([], cat, 2000);
ok(!advEmpty.some(function (x) { return /综合评分/.test(x.title); }), '空食谱不显示综合评分');

/* ================= 二、浏览器 ================= */
async function main() {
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
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text };
    return r.result && r.result.result && r.result.result.value;
  }
  async function ready() {
    for (var k = 0; k < 30; k++) { if ((await ev('!!window.__recipeApp')) === true) return; await sleep(300); }
    throw new Error('页面未就绪');
  }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 900, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1500);
  await ready();
  ok((await ev('document.title')).indexOf('v0.0.0.07') >= 0, '页面标题版本号为 v0.0.0.07', await ev('document.title'));

  /* ---------- 统计页：时间线 / 评分 / 热力图 ---------- */
  console.log('\n▸ 统计页：进食时间线 + 营养评分 + 热力图');
  await ev("document.querySelector('[data-tab=stats]').click()"); await sleep(350);
  var stats1 = await ev("(function(){var b=document.querySelector('#statsBody');return {tl:document.querySelectorAll('#statsBody .tl-item').length,tlTxt:b.textContent.indexOf('今日进食时间线')>=0,score:document.querySelectorAll('#statsBody .score-row').length,scoreNum:(document.querySelector('#statsBody .score-num')||{}).textContent,tlNames:document.querySelectorAll('#statsBody .tl-dishes').length,bars:document.querySelectorAll('#statsBody .bar-item').length,hm:document.querySelectorAll('#statsBody .hm-cell').length,hmDates:document.querySelectorAll('#statsBody .hm-cell[data-date]').length,hmYm:(document.querySelector('#statsBody .hm-ym')||{}).textContent,lvls:document.querySelectorAll('#statsBody .hm-cell[class*=l]').length,hmTxt:b.textContent.indexOf('月历热量热力图')>=0};})()");
  ok(stats1.tl >= 1 && stats1.tlTxt && stats1.tlNames >= 1, '今日进食时间线按餐次显示菜品', stats1);
  ok(stats1.score === 6 && /^\d+$/.test(String(stats1.scoreNum)), '营养目标评分 6 项 + 总分', stats1);
  ok(stats1.bars === 6, '摄入量对比 6 项（含钠）', stats1.bars);
  ok(stats1.hmTxt && stats1.hmDates >= 28 && stats1.lvls >= 1, '月历热力图渲染当月日期并按热量着色', { dates: stats1.hmDates, lvls: stats1.lvls });
  ok(/2026 年 12 月/.test(String(stats1.hmYm)), '热力图默认显示当前选择日期所在月份', stats1.hmYm);
  var lvlCls = await ev("(function(){var t=window.RecipeCore.todayStr();var c=document.querySelector('#statsBody .hm-cell[data-date=\"'+t+'\"]');return c?c.className:'';})()");
  ok(/l[1-4]/.test(String(lvlCls)) && /today/.test(String(lvlCls)) && /sel/.test(String(lvlCls)), '今天的格子带热量等级、today 与 sel 标记', lvlCls);

  await ev("document.querySelector('#statsBody [data-act=hm-prev]').click()"); await sleep(300);
  var ymPrev = await ev("document.querySelector('#statsBody .hm-ym').textContent");
  ok(ymPrev === '2026 年 11 月', '热力图上一月切换为 2026 年 11 月', ymPrev);
  await ev("document.querySelector('#statsBody [data-act=hm-next]').click()"); await sleep(300);
  ok((await ev("document.querySelector('#statsBody .hm-ym').textContent")) === '2026 年 12 月', '热力图下一月切回 2026 年 12 月');

  var yesterday = await ev("window.RecipeCore.shiftDate(window.RecipeCore.todayStr(), -1)");
  await ev("(function(){var c=document.querySelector('#statsBody .hm-cell[data-date=\"" + yesterday + "\"]');c.click();})()"); await sleep(350);
  var afterHeat = await ev("(function(){var s=document.querySelector('#statsBody').closest('.page');return {tab:window.__recipeApp.state.tab,date:window.__recipeApp.state.date,activeTab:document.querySelector('.nav.active').getAttribute('data-tab'),recipeActive:document.querySelector('#page-recipe').classList.contains('active'),dateMain:document.querySelector('#dateMain').textContent};})()");
  ok(afterHeat && afterHeat.date === yesterday && afterHeat.tab === 'recipe' && afterHeat.activeTab === 'recipe' && afterHeat.recipeActive, '点热力图某天跳到该天食谱', afterHeat);
  ok(afterHeat && afterHeat.dateMain.indexOf(String(parseInt(yesterday.slice(8), 10))) >= 0, '日期条同步显示被点击的日期', afterHeat);
  await ev("(function(){window.__recipeApp.state.date=window.RecipeCore.todayStr();window.__recipeApp.state.heatYM='';window.__recipeApp.renderAll();})()"); await sleep(250);

  /* ---------- 今天吃什么 ---------- */
  console.log('\n▸ 今天吃什么：入口 / 推荐 / 换一批 / 记一份 / 全部记入');
  await ev("document.querySelector('[data-act=add]').click()"); await sleep(400);
  ok(await ev("!!document.querySelector('.add-sheet [data-act=what-eat]')") === true, '记一餐「添加到餐次」标题行出现「今天吃什么」入口');
  await ev("document.querySelector('.add-sheet [data-act=what-eat]').click()"); await sleep(450);
  var we1 = await ev("(function(){return {title:document.querySelector('#sheet .st').textContent,cards:document.querySelectorAll('#sheet .we-card').length,head:document.querySelector('#sheet .we-head').textContent,meals:document.querySelectorAll('#sheet .we-meals .glass-btn').length,shuffle:!!document.querySelector('#sheet [data-act=we-shuffle]'),addAll:!!document.querySelector('#sheet [data-act=we-add-all]'),overflow:document.querySelector('#sheet').scrollWidth-document.querySelector('#sheet').clientWidth};})()");
  ok(String(we1 && we1.title).indexOf('今天吃什么') === 0 && we1.cards === 3, '弹出「今天吃什么」并推荐 3 道菜', we1);
  ok(we1 && we1.meals === 4 && we1.shuffle && we1.addAll, '可切换餐次、换一批、全部记入', we1);
  ok(we1 && /还剩/.test(we1.head) && we1.overflow <= 0, '显示当天剩余热量且弹层无横向溢出', we1);
  var picked1 = await ev("window.__recipeApp.whatEatState.items.map(function(x){return x.id;})");
  await ev("document.querySelector('#sheet [data-act=we-shuffle]').click()"); await sleep(400);
  var picked2 = await ev("window.__recipeApp.whatEatState.items.map(function(x){return x.id;})");
  ok(picked1.length === 3 && picked2.length === 3 && picked1.every(function (x) { return picked2.indexOf(x) < 0; }), '「换一批」换出不同的 3 道菜', { picked1: picked1, picked2: picked2 });
  await ev("document.querySelector('#sheet [data-act=we-meal][data-meal=BREAKFAST]').click()"); await sleep(400);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '今天吃什么 · 早餐', '切换餐次为早餐后标题同步');
  await ev("(function(){var before=window.__recipeApp.repo.getDay(window.RecipeCore.todayStr()).length;window.__recipeApp.__weBefore=before;})()");
  var addTarget = await ev("(function(){var it=window.__recipeApp.whatEatState.items[0];return {id:it.id,name:it.name,meal:window.__recipeApp.whatEatState.meal};})()");
  await ev("document.querySelector('#sheet [data-act=we-add]').click()"); await sleep(500);
  var afterAdd = await ev("(function(){var app=window.__recipeApp;var day=app.repo.getDay(window.RecipeCore.todayStr());var last=day[day.length-1];return {closed:!document.querySelector('#sheetBackdrop').classList.contains('open'),n:day.length,before:app.__weBefore,lastId:last&&last.dishId,lastMeal:last&&last.mealType,has:day.some(function(e){return e.dishId==" + JSON.stringify(addTarget.id) + "&&e.mealType=='BREAKFAST';})};})()");
  ok(afterAdd && afterAdd.closed && afterAdd.n === afterAdd.before + 1 && afterAdd.has, '点「＋ 记一份」把推荐菜记入所选餐次并关闭弹层', { addTarget: addTarget, afterAdd: afterAdd });

  /* 空日期：空状态按钮 + 全部记入 */
  var future = await ev("window.RecipeCore.shiftDate(window.RecipeCore.todayStr(), 12)");
  await ev("(function(){var app=window.__recipeApp;app.state.date=" + JSON.stringify(future) + ";app.renderAll();})()"); await sleep(300);
  ok(await ev("!!document.querySelector('#recipeBody .empty [data-act=what-eat-empty]')") === true, '空日期食谱页显示「今天吃什么」按钮');
  await ev("document.querySelector('#recipeBody [data-act=what-eat-empty]').click()"); await sleep(450);
  ok(await ev("document.querySelectorAll('#sheet .we-card').length") === 3, '从空状态进入推荐同样给出 3 道菜');
  await ev("document.querySelector('#sheet [data-act=we-add-all]').click()"); await sleep(500);
  var afterAll = await ev("(function(){var app=window.__recipeApp;var day=app.repo.getDay(app.state.date);return {closed:!document.querySelector('#sheetBackdrop').classList.contains('open'),n:day.length,date:app.state.date,cards:document.querySelectorAll('#recipeBody .dish').length};})()");
  ok(afterAll && afterAll.closed && afterAll.n === 3 && afterAll.cards >= 3, '「全部记入这一餐」把 3 道菜记到目标日期并显示在食谱页', afterAll);
  await ev("(function(){window.__recipeApp.state.date=window.RecipeCore.todayStr();window.__recipeApp.state.heatYM='';window.__recipeApp.renderAll();})()"); await sleep(250);

  /* ---------- 按周汇总采购清单 ---------- */
  console.log('\n▸ 按周汇总采购清单');
  ok(await ev("!!document.querySelector('.summary-panel .shop-week')") === true, '采购清单标题右侧有「按周汇总」按钮');
  await ev("document.querySelector('.summary-panel .shop-week').click()"); await sleep(450);
  var ws1 = await ev("(function(){var s=document.querySelector('#sheet');return {title:s.querySelector('.st').textContent,label:(s.querySelector('.ws-label')||{}).textContent,rows:document.querySelectorAll('#sheet .ws-row').length,days:[].slice.call(document.querySelectorAll('#sheet .ws-amt')).length,sum:(s.querySelector('.ws-sum')||{}).textContent,prev:!!s.querySelector('[data-act=week-prev]'),next:!!s.querySelector('[data-act=week-next]'),copy:!!s.querySelector('[data-act=week-copy]'),overflow:s.scrollWidth-s.clientWidth};})()");
  ok(String(ws1 && ws1.title).indexOf('按周汇总') >= 0 && ws1.rows > 0, '按周汇总弹层汇总出一周食材', ws1);
  ok(ws1 && /本周/.test(ws1.label) && /还需采购 \d+ 项/.test(ws1.sum) && ws1.prev && ws1.next, '显示本周范围与还需采购统计，可前后翻周', ws1);
  ok(ws1 && ws1.copy, '有需要采购的食材时提供复制待买清单');
  ok(ws1 && ws1.overflow <= 0, '按周汇总弹层无横向溢出');
  var rowDays = await ev("(function(){var r=document.querySelector('#sheet .ws-row');return r?r.textContent:'';})()");
  ok(/×\d+ 天/.test(String(rowDays)), '每项显示出现天数', rowDays);
  var label0 = ws1.label;
  await ev("document.querySelector('#sheet [data-act=week-prev]').click()"); await sleep(400);
  var labelPrev = await ev("document.querySelector('#sheet .ws-label').textContent");
  ok(labelPrev !== label0 && /上周/.test(labelPrev), '上一周切换生效', { label0: label0, labelPrev: labelPrev });
  ok(await ev("!!document.querySelector('#sheet [data-act=week-this]')") === true, '非本周时出现「回到本周」');
  await ev("document.querySelector('#sheet [data-act=week-this]').click()"); await sleep(400);
  ok((await ev("document.querySelector('#sheet .ws-label').textContent")) === label0, '「回到本周」回到当前周');
  await ev("document.querySelector('#sheet [data-act=close-sheet]').click()"); await sleep(250);

  /* ---------- 冰箱库存 ---------- */
  console.log("\n▸ 冰箱库存：独立管理页 + 采购清单标已有 + 排除待买");
  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(350);
  var manageInfo = await ev("(function(){return {tab:window.__recipeApp.state.tab,active:document.querySelector('#page-manage').classList.contains('active'),cls:document.body.classList.contains('tab-manage'),title:document.querySelector('#page-manage .sec-title').textContent,datebar:getComputedStyle(document.querySelector('.datebar')).display,navs:document.querySelectorAll('.bottomnav .nav').length,pantryForm:!!document.querySelector('#pantryPanel #pantryName'),sheetOpen:document.querySelector('#sheetBackdrop').classList.contains('open')};})()");
  ok(manageInfo.tab === 'manage' && manageInfo.active && manageInfo.cls, "底部新增「管理」标签并打开独立的冰箱与菜谱管理页", manageInfo);
  ok(manageInfo.navs === 5 && manageInfo.title.indexOf('冰箱与菜谱管理') >= 0 && manageInfo.datebar === 'none', "管理页标题正确且不显示全局日期条", manageInfo);
  ok(manageInfo.pantryForm && !manageInfo.sheetOpen, "冰箱库存改为在管理页内联展示（不再弹层）", manageInfo);
  ok(await ev("!!document.querySelector('#dishManagePanel [data-act=dish-lib]') && !!document.querySelector('#dishManagePanel [data-act=new-custom]')") === true, "管理页同时提供菜谱明细管理与新建自定义菜品入口");
  ok(await ev("!!document.querySelector('#pantryPanel .ws-empty')") === true, "初始库存为空并显示提示");
  await ev("(function(){document.querySelector('#pantryName').value='五花肉';document.querySelector('#pantryAmount').value='';document.querySelector('#pantryUnit').value='g';document.querySelector('#page-manage [data-act=pantry-add]').click();})()"); await sleep(450);
  var pantry1 = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');var r=rows[0];return {n:rows.length,txt:r?r.textContent:'',title:document.querySelector('#pantryPanel .panel-title').textContent};})()");
  ok(pantry1.n === 1 && pantry1.txt.indexOf('五花肉') >= 0 && pantry1.txt.indexOf('不限量') >= 0 && pantry1.title.indexOf('(1)') >= 0, "加入不限量食材「五花肉」并显示在列表与计数", pantry1);
  await ev("(function(){document.querySelector('#pantryName').value='鸡蛋';document.querySelector('#pantryAmount').value='2';document.querySelector('#pantryUnit').value='个';document.querySelector('#page-manage [data-act=pantry-add]').click();})()"); await sleep(450);
  var pantry2 = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');return {n:rows.length,txts:[].slice.call(rows).map(function(r){return r.textContent;}),title:document.querySelector('#pantryPanel .panel-title').textContent};})()");
  ok(pantry2.n === 2 && pantry2.txts.some(function (t) { return t.indexOf('鸡蛋') >= 0 && t.indexOf('2个') >= 0; }) && pantry2.title.indexOf('(2)') >= 0, "带数量加入「鸡蛋 2 个」", pantry2);

  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(350);
  var shopHave = await ev("(function(){var rows=document.querySelectorAll('.summary-panel .ing-row');var have=document.querySelectorAll('.summary-panel .ing-row.have');var r0=have[0];return {n:rows.length,have:have.length,badge:r0?r0.textContent:'',hint:document.querySelector('.summary-panel .hint').textContent,checkboxes:document.querySelectorAll('.summary-panel .shop-check').length};})()");
  ok(shopHave.have >= 1 && String(shopHave.badge).indexOf('已有') >= 0, "采购清单里冰箱已有的食材标为「已有」", shopHave);
  ok(String(shopHave.hint).indexOf('冰箱已有 ' + shopHave.have + ' 项') >= 0, "采购清单提示显示冰箱已有项数", shopHave.hint);
  ok(shopHave.n - shopHave.have === shopHave.checkboxes, "已有项不再显示勾选框（只剩余待买项可勾选）", shopHave);
  await ev("document.querySelector('.summary-panel .shop-all').click()"); await sleep(350);
  var shopAllState = await ev("(function(){var rows=document.querySelectorAll('.summary-panel .ing-row');var have=document.querySelectorAll('.summary-panel .ing-row.have');var done=document.querySelectorAll('.summary-panel .ing-row.done');var ls=(JSON.parse(localStorage.getItem('_shopping_checked')||'{}'))[window.RecipeCore.todayStr()]||[];return {n:rows.length,have:have.length,done:done.length,keys:ls.length,all:document.querySelectorAll('.summary-panel .shop-all').length,clear:document.querySelectorAll('.summary-panel .shop-clear').length,hint:document.querySelector('.summary-panel .hint').textContent};})()");
  ok(shopAllState.done === shopAllState.n - shopAllState.have && shopAllState.keys === shopAllState.n - shopAllState.have, "「全部勾选配料」只勾选待买项，不含冰箱已有", shopAllState);
  ok(shopAllState.hint.indexOf('已备 ' + (shopAllState.n - shopAllState.have) + ' / ' + shopAllState.n) >= 0 && shopAllState.all === 0 && shopAllState.clear === 1, "全选后进度与按钮状态正确", shopAllState);
  await ev("document.querySelector('.summary-panel .shop-clear').click()"); await sleep(300);
  await ev("document.querySelector('.summary-panel .shop-week').click()"); await sleep(450);
  var wsHave = await ev("(function(){var s=document.querySelector('#sheet');return {rows:document.querySelectorAll('#sheet .ws-row').length,have:document.querySelectorAll('#sheet .ws-row.have').length,haveTxt:(document.querySelector('#sheet .ws-row.have')||{textContent:''}).textContent,sum:(s.querySelector('.ws-sum')||{}).textContent};})()");
  ok(wsHave.rows > 0 && wsHave.have >= 1 && wsHave.haveTxt.indexOf('已有') >= 0 && /冰箱已有 \d+ 项/.test(wsHave.sum), "按周汇总同样把冰箱已有的食材标为「已有」并计入排除", wsHave);
  await ev("document.querySelector('#sheet [data-act=close-sheet]').click()"); await sleep(250);

  /* 移除 / 清空库存（均需二次确认） */
  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(300);
  await ev("(function(){var b=[].slice.call(document.querySelectorAll('#page-manage [data-act=pantry-remove]')).filter(function(x){return x.getAttribute('data-name')==='五花肉';})[0];b.click();})()"); await sleep(350);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '移除库存食材' && await ev("!!document.querySelector('#sheet .confirm-warn')") === true, "移除库存食材先弹二次确认");
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(600);
  var afterRemove = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');return {title:document.querySelector('#pantryPanel .panel-title').textContent,sheetOpen:document.querySelector('#sheetBackdrop').classList.contains('open'),n:rows.length,txts:[].slice.call(rows).map(function(r){return r.textContent;})};})()");
  ok(afterRemove.title.indexOf('冰箱库存 (1)') >= 0 && !afterRemove.sheetOpen && afterRemove.n === 1 && afterRemove.txts[0].indexOf('鸡蛋') >= 0, "确认后移除「五花肉」并更新管理页列表与计数", afterRemove);
  await ev("document.querySelector('#page-manage [data-act=pantry-clear]').click()"); await sleep(350);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '清空冰箱库存', "清空库存前弹二次确认");
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(600);
  var afterClear = await ev("(function(){return {empty:!!document.querySelector('#pantryPanel .ws-empty'),rows:document.querySelectorAll('#page-manage .pantry-row').length,title:document.querySelector('#pantryPanel .panel-title').textContent};})()");
  ok(afterClear.rows === 0 && afterClear.empty && afterClear.title.indexOf('(0)') >= 0, "确认后清空库存并更新计数", afterClear);

  /* ---------- 营养目标按项设置 ---------- */
  console.log('\n▸ 每日营养目标：按项设置 + 统计/建议联动 + 恢复默认');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  var fields = await ev("(function(){return {cal:!!document.querySelector('#targetInput'),p:!!document.querySelector('#nt-protein'),f:!!document.querySelector('#nt-fat'),c:!!document.querySelector('#nt-carbs'),fb:!!document.querySelector('#nt-fiber'),s:!!document.querySelector('#nt-sodium'),vals:[document.querySelector('#nt-protein').value,document.querySelector('#nt-fat').value,document.querySelector('#nt-carbs').value,document.querySelector('#nt-fiber').value,document.querySelector('#nt-sodium').value].join(',')};})()");
  ok(fields.cal && fields.p && fields.f && fields.c && fields.fb && fields.s && fields.vals === '60,60,275,25,2000', '默认营养目标输入框齐全且数值正确', fields);
  await ev("(function(){document.querySelector('#targetInput').value='1800';document.querySelector('#nt-protein').value='85';document.querySelector('#nt-fat').value='65';document.querySelector('#nt-carbs').value='260';document.querySelector('#nt-fiber').value='30';document.querySelector('#nt-sodium').value='1500';document.querySelector('[data-act=save-target]').click();})()"); await sleep(400);
  var savedT = await ev("(function(){var r=window.__recipeApp.repo;return {cal:r.calorieTarget(),nt:r.nutrientTargets(),ls:JSON.parse(localStorage.getItem('_nutrient_targets')||'{}')};})()");
  ok(savedT.cal === 1800 && savedT.nt.protein === 85 && savedT.nt.fat === 65 && savedT.nt.carbs === 260 && savedT.nt.fiber === 30 && savedT.nt.sodium === 1500, '保存后热量与五项营养目标全部生效', savedT);
  ok(savedT.ls.protein === 85 && savedT.ls.sodium === 1500, '营养目标写入 localStorage（_nutrient_targets）', savedT.ls);

  await ev("document.querySelector('[data-tab=stats]').click()"); await sleep(400);
  var stats2 = await ev("(function(){var t=document.querySelector('#statsBody').textContent;var bars=[].slice.call(document.querySelectorAll('#statsBody .bar-top')).map(function(x){return x.textContent;});var rows=[].slice.call(document.querySelectorAll('#statsBody .score-row')).map(function(x){return x.textContent;});return {t:t,bars:bars,rows:rows};})()");
  ok(stats2.bars.some(function (b) { return /蛋白质 \(g\).*\/ 85/.test(b); }), '统计进度条按自定义蛋白目标 85g 显示', stats2.bars);
  ok(stats2.bars.some(function (b) { return /钠 \(mg\).*\/ 1500/.test(b); }), '统计进度条显示钠上限 1500mg', stats2.bars);
  ok(stats2.rows.some(function (r) { return /蛋白质.*85 g/.test(r); }) && stats2.rows.some(function (r) { return /钠.*1500 mg/.test(r); }), '评分明细引用自定义目标', stats2.rows);
  await ev("document.querySelector('[data-tab=advice]').click()"); await sleep(350);
  var advTxt = await ev("document.querySelector('#adviceBody').textContent");
  ok(advTxt.indexOf('综合评分') >= 0, '建议页出现「营养目标综合评分」');
  ok(/101|85 g|目标/.test(advTxt), '建议文案引用新目标数值', advTxt.slice(0, 120));

  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  await ev("document.querySelector('[data-act=reset-targets]').click()"); await sleep(350);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '恢复默认营养目标', '恢复默认营养目标需确认');
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(500);
  var resetT = await ev("(function(){var r=window.__recipeApp.repo;return {nt:r.nutrientTargets(),cal:r.calorieTarget(),vals:[document.querySelector('#nt-protein').value,document.querySelector('#nt-fat').value,document.querySelector('#nt-carbs').value,document.querySelector('#nt-fiber').value,document.querySelector('#nt-sodium').value].join(','),calInput:document.querySelector('#targetInput').value};})()");
  ok(resetT.nt.protein === 60 && resetT.nt.sodium === 2000 && resetT.vals === '60,60,275,25,2000' && resetT.cal === 1800 && resetT.calInput === '1800', '恢复默认仅重置营养目标，热量目标 1800 保留', resetT);

  /* ---------- 四主题下新弹层无溢出 ---------- */
  console.log('\n▸ 四主题新组件适配');
  for (var ti = 0; ti < 4; ti++) {
    var th = ['glass', 'memphis', 'korean', 'cute'][ti];
    await ev("window.__recipeApp.closeSheet()"); await sleep(120);
    await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th) + ', true)'); await sleep(400);
    await ev("document.querySelector('[data-tab=stats]').click()"); await sleep(300);
    var thStats = await ev("(function(){var b=document.querySelector('#statsBody');var hm=document.querySelector('#statsBody .hm-grid');return {score:document.querySelectorAll('#statsBody .score-row').length,tl:document.querySelectorAll('#statsBody .tl-item').length,hm:hm?Math.round(hm.getBoundingClientRect().width):0,overflow:b.scrollWidth-b.clientWidth};})()");
    ok(thStats && thStats.score === 6 && thStats.tl >= 1 && thStats.hm > 250 && thStats.overflow <= 0, th + ' 主题：统计页评分/时间线/热力图正常显示且无溢出', thStats);
  }
  await ev('window.__recipeApp.applyTheme("glass", true)'); await sleep(350);
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(250);
  await ev("document.querySelector('[data-act=add]').click()"); await sleep(400);
  await ev("document.querySelector('.add-sheet [data-act=what-eat]').click()"); await sleep(400);
  var weGlass = await ev("(function(){return {cards:document.querySelectorAll('#sheet .we-card').length,overflow:document.querySelector('#sheet').scrollWidth-document.querySelector('#sheet').clientWidth};})()");
  ok(weGlass.cards === 3 && weGlass.overflow <= 0, '今天吃什么弹层 3 张卡片无溢出', weGlass);
  await ev("window.__recipeApp.closeSheet()"); await sleep(200);

  var overflow = await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  ok(errs.length === 0 && overflow <= 0, '全程无 JS 异常且页面无横向溢出', { errs: errs.slice(0, 3), overflow: overflow });

  console.log('\n────────────────────────────');
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  console.log('────────────────────────────');
  ws.close();
  process.exit(failN ? 1 : 0);
}
main().catch(function (e) { console.error('运行失败：', e); process.exit(1); });
