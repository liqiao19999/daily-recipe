/* v0.0.0.05 补充修订验收（版本号保持 v0.0.0.05 不变）：
 *   1) 记一餐页上下间距统一（四主题共用）
 *   2) 采购清单「全部勾选配料」/「取消全部勾选」
 *   3) 食材营养库 →「菜谱明细管理」：修改已添加菜谱的明细（内置菜本地覆盖可恢复、自定义菜直接改）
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

/* ---------- 一、核心数据：菜谱明细管理 ---------- */
console.log('\n▸ 版本与接口');
ok(C.APP_VERSION === 'v0.0.0.05', '核心版本保持 v0.0.0.05', C.APP_VERSION);
var p0 = fresh().repo;
['dishOverrides', 'saveDishDetails', 'resetDishDetail', 'resetAllDishOverrides'].forEach(function (fn) {
  ok(typeof p0[fn] === 'function', 'Repository 提供 ' + fn + '()');
});

console.log('\n▸ 修改内置菜明细（本地覆盖，不改内置原始数据）');
var a = fresh(), builtinRaw = C.BUILTIN_DISHES.filter(function (d) { return d.id === 'hongshaorou'; })[0];
var origIngN = a.repo.dishCatalog().hongshaorou.ingredients.length;
var res1 = a.repo.saveDishDetails({
  id: 'hongshaorou', name: '红烧肉', category: 'MEAT',
  nutrition: C.nutrition(520, 20, 40, 10, 0, 800),
  ingredients: [
    { name: '五花肉', amount: 150, unit: 'g', type: 'MAIN' },
    { name: '秘制酱', amount: 12, unit: 'g', type: 'SEASONING' },
    { name: '冰糖', amount: 8, unit: 'g', type: 'SEASONING' }
  ],
  tags: ['家常', '拿手菜']
});
ok(res1 === 'override', '内置菜保存返回 override', res1);
var c1 = a.repo.dishCatalog().hongshaorou;
ok(c1.nutrition.calories === 520 && c1.tags.indexOf('拿手菜') >= 0, '目录立即返回修改后的热量与标签', c1.nutrition.calories);
ok(c1.overridden === true && c1.custom === false, '覆盖项标记为 overridden 且仍是内置菜');
ok(c1.ingredients.length === 3 && c1.ingredients[1].name === '秘制酱', '食材明细已更新');
ok(builtinRaw.nutrition.calories === 680 && builtinRaw.ingredients.length === origIngN, 'BUILTIN 原始数据未被改动');
ok(Object.keys(a.repo.dishOverrides()).length === 1 && a.repo.dishOverrides().hongshaorou.nutrition.calories === 520, 'dishOverrides 保存覆盖值');
var a2 = new C.Repository(a.mem);
ok(a2.dishCatalog().hongshaorou.nutrition.calories === 520 && a2.dishCatalog().hongshaorou.overridden === true, '覆盖值随存储持久化');

console.log('\n▸ 修改后统计与采购清单立即生效');
a.repo.addDish('2026-12-10', 'hongshaorou', 1, 'LUNCH');
var dayCat = a.repo.dishCatalog();
ok(C.totalNutrition(a.repo.getDay('2026-12-10'), dayCat).calories === 520, '当天合计热量按修改后 520 计算');
var ingA = C.aggregatedIngredients(a.repo.getDay('2026-12-10'), dayCat);
ok(ingA.some(function (x) { return x.name === '秘制酱'; }), '采购清单出现新增食材「秘制酱」');
ok(C.effectiveCatalog(dayCat, a.repo.getIngredientDb(), 'dish').hongshaorou.nutrition.calories === 520, '标称口径使用覆盖后的数值');

console.log('\n▸ 恢复默认');
ok(a.repo.resetDishDetail('hongshaorou') === true, 'resetDishDetail 返回 true');
var c2 = a.repo.dishCatalog().hongshaorou;
ok(c2.nutrition.calories === 680 && !c2.overridden && Object.keys(a.repo.dishOverrides()).length === 0, '恢复内置原始明细');
ok(a.repo.resetDishDetail('hongshaorou') === false, '未修改时 reset 返回 false');

console.log('\n▸ 修改自定义菜明细');
var b = fresh();
b.repo.saveCustomDish({ id: 'custom_x', name: '凉拌三丝', category: 'VEGETABLE', nutrition: C.nutrition(90, 3, 4, 10, 2.5, 380), ingredients: [{ name: '黄瓜', amount: 100, unit: 'g', type: 'MAIN' }], tags: ['凉菜'], custom: true });
var res2 = b.repo.saveDishDetails({ id: 'custom_x', name: '凉拌三丝（少油）', category: 'VEGETABLE', nutrition: C.nutrition(70, 3, 2, 10, 2.5, 300), ingredients: [{ name: '黄瓜', amount: 100, unit: 'g', type: 'MAIN' }, { name: '胡萝卜', amount: 50, unit: 'g', type: 'MAIN' }], tags: ['凉菜', '低脂'], custom: true });
ok(res2 === 'custom', '自定义菜保存返回 custom', res2);
var cx = b.repo.dishCatalog().custom_x;
ok(cx.name === '凉拌三丝（少油）' && cx.nutrition.calories === 70 && cx.custom === true, '自定义菜名称与营养已更新');
ok(cx.tags.join(',') === '凉菜,低脂' && cx.ingredients.length === 2, '自定义菜标签与食材保留并更新');
ok(Object.keys(b.repo.dishOverrides()).length === 0, '改自定义菜不会写入内置覆盖表');
ok(new C.Repository(b.mem).dishCatalog().custom_x.name === '凉拌三丝（少油）', '自定义菜修改持久化');

console.log('\n▸ 非法输入');
ok(b.repo.saveDishDetails({ id: 'not_a_dish', name: 'x', category: 'MEAT', nutrition: C.nutrition(1, 0, 0, 0, 0, 0), ingredients: [], tags: [] }) === '', '未知菜品 id 返回空');
ok(b.repo.saveDishDetails({ id: 'hongshaorou', name: '  ', category: 'MEAT', nutrition: C.nutrition(1, 0, 0, 0, 0, 0), ingredients: [], tags: [] }) === '', '空菜名拒绝保存');

console.log('\n▸ 备份导出 / 恢复 / 合并');
var e = fresh();
e.repo.saveDishDetails({ id: 'gongbaojiding', name: '宫保鸡丁（减糖）', category: 'MEAT', nutrition: C.nutrition(380, 32, 24, 12, 0, 700), ingredients: [{ name: '鸡胸肉', amount: 130, unit: 'g', type: 'MAIN' }], tags: ['川菜'] });
var dump = e.repo.exportData();
var parsedDump = JSON.parse(dump);
ok(!!parsedDump._dish_overrides && parsedDump._dish_overrides.gongbaojiding && parsedDump._dish_overrides.gongbaojiding.nutrition.calories === 380, '导出包含 _dish_overrides');
var imp = fresh();
ok(imp.repo.importData(dump) >= 0 && imp.repo.dishCatalog().gongbaojiding.nutrition.calories === 380, '覆盖恢复后明细改动生效');
ok(imp.repo.dishCatalog().gongbaojiding.overridden === true, '恢复后仍可识别为已改内置');
var mg = fresh();
var mgN = mg.repo.mergeData(dump);
ok(mgN >= 1 && mg.repo.dishCatalog().gongbaojiding.nutrition.calories === 380, '合并导入写入明细改动', mgN);
ok(mg.repo.mergeData(dump) === 0, '重复合并同一备份不再产生改动（幂等）');
var badDump = JSON.stringify({ _dish_overrides: { fake_id: { name: '假菜', nutrition: { calories: 1 }, ingredients: [] }, hongshaorou: { name: '红烧肉', category: 'MEAT', nutrition: { calories: 500 }, ingredients: [{ name: '五花肉', amount: 100, unit: 'g', type: 'MAIN' }], tags: ['家常'] } } });
var mgBad = fresh();
mgBad.repo.mergeData(badDump);
ok(Object.keys(mgBad.repo.dishOverrides()).join(',') === 'hongshaorou', '合并时忽略非内置菜的覆盖项', Object.keys(mgBad.repo.dishOverrides()));
ok(mgBad.repo.dishCatalog().hongshaorou.nutrition.calories === 500, '合法内置覆盖项正常合并');
ok(fresh().repo.exportData().indexOf('"gongbaojiding"') < 0, '空库导出不含覆盖项');
var cl = fresh();
cl.repo.saveDishDetails({ id: 'hongshaorou', name: '红烧肉', category: 'MEAT', nutrition: C.nutrition(500, 20, 30, 10, 0, 800), ingredients: [], tags: [] });
cl.repo.clearAll();
ok(Object.keys(cl.repo.dishOverrides()).length === 0 && cl.repo.dishCatalog().hongshaorou.nutrition.calories === 680, '清空全部数据同时清除明细覆盖');

/* ---------- 二、浏览器 ---------- */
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
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 900, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.05.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1500);
  await ready();
  ok((await ev('document.title')).indexOf('v0.0.0.05') >= 0, '页面版本号保持 v0.0.0.05', await ev('document.title'));

  /* ---------- 记一餐页上下间距 ---------- */
  console.log('\n▸ 记一餐页上下间距（玻璃）');
  await ev("document.querySelector('[data-act=add]').click()"); await sleep(450);
  ok(await ev("document.querySelector('#sheet').classList.contains('add-sheet')") === true, '记一餐弹层带 add-sheet 类');
  ok(await ev("document.querySelectorAll('.add-sheet .add-sec').length") === 5, '记一餐分为 5 个间距区（日期/常吃/餐次/搜索筛选/列表）');
  var gapGlass = await ev("(function(){var secs=[].slice.call(document.querySelectorAll('.add-sheet .add-sec'));var r=secs.map(function(s){return s.getBoundingClientRect();});var gaps=[];for(var i=1;i<r.length;i++)gaps.push(Math.round((r[i].top-r[i-1].bottom)*10)/10);var lm=[].slice.call(document.querySelectorAll('.add-sheet .add-sec > .label')).map(function(l){return getComputedStyle(l).marginBottom;});return {gaps:gaps,labelMb:lm};})()");
  ok(gapGlass && gapGlass.gaps.length === 4 && gapGlass.gaps.every(function (g) { return Math.abs(g - 18) <= 0.6; }), '相邻区块间距统一为 18px', gapGlass && gapGlass.gaps);
  ok(gapGlass && gapGlass.labelMb.every(function (m) { return m === '8px'; }), '各组标题与内容间距 8px', gapGlass && gapGlass.labelMb);
  var insideGlass = await ev("(function(){var l=document.querySelector('.add-sheet .add-sec-date .label').getBoundingClientRect();var b=document.querySelector('.add-sheet .add-date-btn').getBoundingClientRect();var inp=document.querySelector('.add-sheet #dishSearch').getBoundingClientRect();var cp=document.querySelector('.add-sheet #catPick').getBoundingClientRect();var cu=document.querySelector('.add-sheet #cuisinePick').getBoundingClientRect();var pk=document.querySelector('.add-sheet .pick-list').getBoundingClientRect();return {dateGap:Math.round((b.top-l.bottom)*10)/10,catGap:Math.round((cp.top-inp.bottom)*10)/10,cuGap:Math.round((cu.top-cp.bottom)*10)/10,pickGap:Math.round((pk.top-cu.bottom)*10)/10};})()");
  ok(insideGlass && Math.abs(insideGlass.dateGap - 8) <= 0.6, '记录日期：标题到日期按钮 8px', insideGlass && insideGlass.dateGap);
  ok(insideGlass && Math.abs(insideGlass.catGap - 10) <= 0.6 && Math.abs(insideGlass.cuGap - 10) <= 0.6, '搜索框→分类→菜系下拉各 10px', insideGlass);
  ok(insideGlass && Math.abs(insideGlass.pickGap - 18) <= 0.6, '菜系下拉到菜品列表 18px', insideGlass && insideGlass.pickGap);
  ok(await ev("(function(){var s=document.querySelector('#sheet');return s.scrollWidth-s.clientWidth;})()") <= 0, '记一餐弹层无横向溢出');

  var gapOther = {};
  for (var ti = 0; ti < 3; ti++) {
    var th = ['doodle', 'korean', 'cute'][ti];
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th) + ', true)'); await sleep(450);
    await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(200);
    await ev("document.querySelector('[data-act=add]').click()"); await sleep(450);
    gapOther[th] = await ev("(function(){var secs=[].slice.call(document.querySelectorAll('.add-sheet .add-sec'));var r=secs.map(function(s){return s.getBoundingClientRect();});var gaps=[];for(var i=1;i<r.length;i++)gaps.push(Math.round((r[i].top-r[i-1].bottom)*10)/10);var s=document.querySelector('#sheet');return {gaps:gaps,overflow:s.scrollWidth-s.clientWidth,head:document.querySelector('.add-sheet .add-sec-quick .label').textContent};})()");
    ok(gapOther[th] && gapOther[th].gaps.every(function (g) { return Math.abs(g - 18) <= 0.6; }) && gapOther[th].overflow <= 0, th + ' 主题间距同样统一且无横向溢出', gapOther[th]);
  }
  await ev("window.__recipeApp.closeSheet()"); await sleep(150);
  await ev('window.__recipeApp.applyTheme("glass", true)'); await sleep(400);

  /* ---------- 添加食谱后全部勾选配料 ---------- */
  console.log('\n▸ 采购清单：添加食谱后全部勾选配料');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(250);
  await ev("document.querySelector('[data-act=add]').click()"); await sleep(400);
  await ev("(function(){var i=document.querySelector('#dishSearch');i.value='红烧肉';i.dispatchEvent(new Event('input',{bubbles:true}));})()"); await sleep(250);
  await ev("document.querySelector('#pickList .pick').click()"); await sleep(450);
  ok((await ev("document.querySelector('#recipeBody').textContent")).indexOf('红烧肉') >= 0, '已通过记一餐添加「红烧肉」');
  ok(await ev("!!document.querySelector('.summary-panel .shop-all')") === true, '添加后采购清单出现「全部勾选配料」按钮');
  ok((await ev("document.querySelector('.summary-panel .shop-all').textContent")).indexOf('全部勾选配料') >= 0, '按钮文案为「全部勾选配料」');
  await ev("document.querySelector('.summary-panel .shop-check').click()"); await sleep(200);
  ok(await ev("document.querySelectorAll('.summary-panel .ing-row.done').length") === 1, '先手动勾选 1 项');
  await ev("document.querySelector('.summary-panel .shop-all').click()"); await sleep(300);
  var shopState = await ev("(function(){var rows=document.querySelectorAll('.summary-panel .ing-row');var done=document.querySelectorAll('.summary-panel .ing-row.done');return {n:rows.length,done:done.length,hint:document.querySelector('.summary-panel .hint').textContent,all:document.querySelectorAll('.summary-panel .shop-all').length,clear:document.querySelectorAll('.summary-panel .shop-clear').length,ls:Object.keys(JSON.parse(localStorage.getItem('_shopping_checked')||'{}')).length};})()");
  ok(shopState.n > 0 && shopState.done === shopState.n, '点「全部勾选配料」后全部配料均已勾选', shopState);
  ok(shopState.hint.indexOf('已备 ' + shopState.n + ' / ' + shopState.n) >= 0, '进度显示已备 N / N', shopState.hint);
  ok(shopState.all === 0 && shopState.clear === 1, '全部勾选后隐藏全选按钮、显示「取消全部勾选」');
  ok(shopState.ls === 1, '勾选状态写入 localStorage（_shopping_checked）', shopState.ls);
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.05.html' });
  await sleep(1300); await ready();
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(250);
  var shopReload = await ev("(function(){var rows=document.querySelectorAll('.summary-panel .ing-row');var done=document.querySelectorAll('.summary-panel .ing-row.done');return {n:rows.length,done:done.length,hint:document.querySelector('.summary-panel .hint').textContent,clear:document.querySelectorAll('.summary-panel .shop-clear').length};})()");
  ok(shopReload.n > 0 && shopReload.done === shopReload.n && shopReload.clear === 1, '刷新后全部已备状态保持', shopReload);
  await ev("document.querySelector('.summary-panel .shop-clear').click()"); await sleep(300);
  var shopCleared = await ev("(function(){return {done:document.querySelectorAll('.summary-panel .ing-row.done').length,all:document.querySelectorAll('.summary-panel .shop-all').length,clear:document.querySelectorAll('.summary-panel .shop-clear').length};})()");
  ok(shopCleared.done === 0 && shopCleared.all === 1 && shopCleared.clear === 0, '「取消全部勾选」后恢复初始状态', shopCleared);

  /* ---------- 食材营养库 → 菜谱明细管理 ---------- */
  console.log('\n▸ 食材营养库入口 → 菜谱明细管理');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  await ev("document.querySelector('[data-act=ing-lib]').click()"); await sleep(400);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '食材营养库', '打开食材营养库');
  var entryTxt = await ev("(function(){var e=document.querySelector('#sheet .lib-entry[data-act=dish-lib]');return e?e.textContent:'';})()");
  ok(entryTxt.indexOf('菜谱明细管理') >= 0 && entryTxt.indexOf('441') >= 0, '营养库顶部出现「菜谱明细管理」菜单（含 441 道）', entryTxt);
  await ev("document.querySelector('#sheet .lib-entry[data-act=dish-lib]').click()"); await sleep(500);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '菜谱明细管理', '进入菜谱明细管理');
  ok(await ev("document.querySelectorAll('#dishLibList .dish-lib-row').length") === 441, '默认「全部」列出 441 道菜谱', await ev("document.querySelectorAll('#dishLibList .dish-lib-row').length"));
  ok(await ev("document.querySelectorAll('#dishLibFilter .glass-btn').length") === 4, '提供 4 个筛选：全部 / 今日已添加 / 自定义 / 已改内置');
  var tabsBefore = await ev("[].slice.call(document.querySelectorAll('#dishLibFilter .glass-btn')).map(function(b){return b.textContent;})");
  ok(tabsBefore[1].indexOf('今日已添加 (') >= 0 && tabsBefore[1] !== '今日已添加 (0)', '今日已添加有计数', tabsBefore);

  console.log('\n▸ 筛选、搜索与编辑内置菜明细');
  await ev("document.querySelector('#dishLibFilter [data-filter=USED]').click()"); await sleep(450);
  var usedInfo = await ev("(function(){var rows=document.querySelectorAll('#dishLibList .dish-lib-row');return {n:rows.length,label:document.querySelector('#dishLibFilter .glass-btn.on').textContent};})()");
  ok(usedInfo.n > 0 && usedInfo.n < 441 && usedInfo.label.indexOf('今日已添加') >= 0, '「今日已添加」只列当前日期已记录的菜', usedInfo);
  await ev("document.querySelector('#dishLibFilter [data-filter=ALL]').click()"); await sleep(450);
  await ev("(function(){var i=document.querySelector('#dishLibSearch');i.value='红烧肉';i.dispatchEvent(new Event('input',{bubbles:true}));})()"); await sleep(250);
  var s1 = await ev("(function(){var r=document.querySelectorAll('#dishLibList .dish-lib-row');return {n:r.length,txt:r[0]?r[0].textContent:''};})()");
  ok(s1.n === 1 && s1.txt.indexOf('红烧肉') >= 0, '搜索「红烧肉」命中 1 道', s1);
  await ev("document.querySelector('#dishLibList [data-act=dish-edit]').click()"); await sleep(450);
  ok((await ev("document.querySelector('#sheet .st').textContent")).indexOf('编辑菜谱明细') >= 0, '点编辑进入菜谱明细编辑页');
  var ed1 = await ev("(function(){return {name:document.querySelector('#de-name').value,cal:document.querySelector('#de-cal').value,ings:document.querySelectorAll('#dishIngList .ing-line').length,tags:document.querySelector('#de-tags').value};})()");
  ok(ed1.name === '红烧肉' && ed1.cal === '680' && ed1.ings === 6, '编辑页带出原菜名、热量与 6 行食材明细', ed1);
  var statsBefore = await ev("(function(){document.querySelector('[data-tab=stats]').click();var v=parseFloat(document.querySelector('#statsBody .hero .num').textContent.replace(/,/g,''));document.querySelector('[data-tab=settings]').click();return v;})()");
  // 修改热量、标签，新增一行食材后保存
  await ev("(function(){var c=document.querySelector('#de-cal');c.value='520';var t=document.querySelector('#de-tags');t.value=t.value+'、拿手菜';document.querySelector('[data-act=add-ing]').click();var rows=document.querySelectorAll('#dishIngList .ing-line');var last=rows[rows.length-1];last.querySelector('.ing-name').value='秘制酱';last.querySelector('.ing-amount').value='12';last.querySelector('.ing-unit').value='g';last.querySelector('.ing-type').value='SEASONING';document.querySelector('[data-act=dish-save]').click();})()");
  await sleep(600);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '菜谱明细管理', '保存后回到菜谱明细管理列表');
  var afterSave = await ev("(function(){var i=document.querySelector('#dishLibSearch');i.value='红烧肉';i.dispatchEvent(new Event('input',{bubbles:true}));var rows=document.querySelectorAll('#dishLibList .dish-lib-row');var row=rows[0];return {n:rows.length,txt:row?row.textContent:'',badge:row?!!row.querySelector('.src'):false,over:Object.keys(JSON.parse(localStorage.getItem('_dish_overrides')||'{}')),hint:document.querySelector('#sheet .hint').textContent};})()");
  ok(afterSave.n === 1 && afterSave.txt.indexOf('520') >= 0 && afterSave.badge, '列表即时显示 520 kcal 与「已改」标记', afterSave);
  ok(afterSave.over.indexOf('hongshaorou') >= 0, '修改写入 _dish_overrides 覆盖表', afterSave.over);
  ok(afterSave.hint.indexOf('内置已改 1 道') >= 0, '管理页提示内置已改 1 道', afterSave.hint);
  await ev("window.__recipeApp.closeSheet()"); await sleep(200);
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(300);
  var recipeAfter = await ev("(function(){var t=document.querySelector('#recipeBody').textContent;var s=document.querySelector('.summary-panel').textContent;return {card:t.indexOf('每份 520 kcal')>=0,old:t.indexOf('每份 680 kcal')>=0,ing:s.indexOf('秘制酱')>=0};})()");
  ok(recipeAfter.card && !recipeAfter.old, '食谱卡片立即按 520 kcal/份 显示', recipeAfter);
  ok(recipeAfter.ing, '采购清单同步出现新增食材「秘制酱」');
  var hServ = await ev("window.__recipeApp.repo.getDay(window.__recipeApp.state.date).filter(function(e){return e.dishId==='hongshaorou';}).reduce(function(s,e){return s+e.servings;},0)");
  var statsAfter = await ev("(function(){document.querySelector('[data-tab=stats]').click();var v=parseFloat(document.querySelector('#statsBody .hero .num').textContent.replace(/,/g,''));return v;})()");
  ok(Math.abs((statsBefore - statsAfter) - 160 * hServ) < 0.01, '统计总热量随明细修改按份数减少（每份 -160 kcal × ' + hServ + ' 份）', { before: statsBefore, after: statsAfter, servings: hServ });

  console.log('\n▸ 恢复内置默认明细');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(250);
  await ev("document.querySelector('[data-act=ing-lib]').click()"); await sleep(400);
  await ev("document.querySelector('#sheet .lib-entry[data-act=dish-lib]').click()"); await sleep(450);
  await ev("document.querySelector('#dishLibFilter [data-filter=OVERRIDE]').click()"); await sleep(450);
  ok(await ev("document.querySelectorAll('#dishLibList .dish-lib-row').length") === 1, '「已改内置」筛选出 1 道已改菜谱');
  await ev("document.querySelector('#dishLibList [data-act=dish-edit]').click()"); await sleep(400);
  ok(await ev("!!document.querySelector('#sheet [data-act=dish-reset]')") === true, '已改内置菜的编辑页显示「恢复默认」');
  await ev("document.querySelector('#sheet [data-act=dish-reset]').click()"); await sleep(350);
  ok(await ev("!!document.querySelector('#sheet [data-act=confirm-yes]')") === true, '恢复默认前弹出二次确认');
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(600);
  var afterReset = await ev("(function(){return {over:Object.keys(JSON.parse(localStorage.getItem('_dish_overrides')||'{}')).length,ovRows:document.querySelectorAll('#dishLibFilter [data-filter=OVERRIDE]').length};})()");
  ok(afterReset.over === 0, '恢复后 _dish_overrides 已清空', afterReset);
  await ev("window.__recipeApp.closeSheet()"); await sleep(200);
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(300);
  var recipeReset = await ev("(function(){var t=document.querySelector('#recipeBody').textContent;var s=document.querySelector('.summary-panel').textContent;return {card:t.indexOf('每份 680 kcal')>=0,no:t.indexOf('每份 520 kcal')<0,noIng:s.indexOf('秘制酱')<0};})()");
  ok(recipeReset.card && recipeReset.no && recipeReset.noIng, '恢复后卡片回到 680 kcal 且新增食材消失', recipeReset);

  console.log('\n▸ 自定义菜：管理页新建与修改明细');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(250);
  await ev("document.querySelector('[data-act=ing-lib]').click()"); await sleep(400);
  await ev("document.querySelector('#sheet .lib-entry[data-act=dish-lib]').click()"); await sleep(450);
  await ev("(function(){var i=document.querySelector('#dishLibSearch');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));})()"); await sleep(250);
  await ev("document.querySelector('#sheet [data-act=new-custom][data-src=dishlib]').click()"); await sleep(400);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '新建自定义菜', '管理页可新建自定义菜');
  await ev("(function(){document.querySelector('#cd-name').value='测试小菜';document.querySelector('#cd-cal').value='88';var r=document.querySelector('.ing-line');r.querySelector('.ing-name').value='黄瓜';r.querySelector('.ing-amount').value='100';document.querySelector('[data-act=save-custom]').click();})()");
  await sleep(600);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '菜谱明细管理', '从管理页新建保存后回到菜谱明细管理');
  await ev("document.querySelector('#dishLibFilter [data-filter=CUSTOM]').click()"); await sleep(450);
  var custList = await ev("(function(){var rows=document.querySelectorAll('#dishLibList .dish-lib-row');return {n:rows.length,txt:rows[0]?rows[0].textContent:''};})()");
  ok(custList.n === 1 && custList.txt.indexOf('测试小菜') >= 0 && custList.txt.indexOf('自定义') >= 0, '「自定义」筛选列出新建菜并带自定义标记', custList);
  await ev("document.querySelector('#dishLibList [data-act=dish-edit]').click()"); await sleep(450);
  ok(await ev("!!document.querySelector('#sheet [data-act=dish-reset]')") === false, '自定义菜编辑页不显示恢复默认');
  await ev("(function(){document.querySelector('#de-name').value='测试小菜（改）';document.querySelector('#de-cal').value='99';document.querySelector('#de-tags').value='凉菜、低脂';document.querySelector('[data-act=dish-save]').click();})()");
  await sleep(600);
  var custAfter = await ev("(function(){var rows=document.querySelectorAll('#dishLibList .dish-lib-row');var c=window.__recipeApp.repo.dishCatalog();var id=Object.keys(c).filter(function(k){return c[k].custom;})[0];return {txt:rows[0]?rows[0].textContent:'',id:id,name:c[id]&&c[id].name,cal:c[id]&&c[id].nutrition.calories,tags:c[id]&&c[id].tags.join(','),over:Object.keys(window.__recipeApp.repo.dishOverrides()).length};})()");
  ok(custAfter.txt.indexOf('测试小菜（改）') >= 0 && custAfter.txt.indexOf('99') >= 0, '自定义菜修改后列表即时更新', custAfter);
  ok(custAfter.name === '测试小菜（改）' && custAfter.cal === 99 && custAfter.tags === '凉菜,低脂' && custAfter.over === 0, '自定义菜明细与标签已更新且不写内置覆盖表', custAfter);

  console.log('\n▸ 四主题下的菜谱管理入口与列表');
  for (var tj = 0; tj < 4; tj++) {
    var th2 = ['glass', 'doodle', 'korean', 'cute'][tj];
    await ev("window.__recipeApp.closeSheet()"); await sleep(120);
    await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th2) + ', true)'); await sleep(400);
    await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(200);
    await ev("document.querySelector('[data-act=ing-lib]').click()"); await sleep(350);
    var thRes = await ev("(function(){var e=document.querySelector('#sheet .lib-entry[data-act=dish-lib]');var r=e.getBoundingClientRect();var s=document.querySelector('#sheet');return {w:Math.round(r.width),overflow:s.scrollWidth-s.clientWidth};})()");
    ok(thRes && thRes.w > 260 && thRes.overflow <= 0, th2 + ' 主题：菜谱明细管理菜单正常显示且无溢出', thRes);
  }
  await ev("window.__recipeApp.closeSheet()"); await sleep(150);
  await ev('window.__recipeApp.applyTheme("glass", true)'); await sleep(300);
  var overflow = await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  ok(errs.length === 0 && overflow <= 0, '全程无 JS 异常且无横向溢出', { errs: errs.slice(0, 3), overflow: overflow });

  console.log('\n────────────────────────────');
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  console.log('────────────────────────────');
  ws.close();
  process.exit(failN ? 1 : 0);
}
main().catch(function (e) { console.error('运行失败：', e); process.exit(1); });
