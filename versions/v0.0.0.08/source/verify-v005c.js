/* v0.0.0.08 补充修订三验收：13 项新功能（版本号保持 v0.0.0.08 不变）
 *   一、最推荐先做：一周菜单规划 / 记餐自动扣减冰箱库存（可开关、可撤销）/ 今日营养缺口与补餐建议 /
 *                  体重与目标（趋势图 + 联动热量推荐）/ 做法步骤（步骤 + 时长 + 难度）
 *   二、值得做：份量快捷调整 / 整日与整周复制 / 忌口与过敏原过滤 / 冰箱临期提醒 /
 *              采购清单按超市分区 / 周报·月报（文本 + 分享图）/ 分享码（自定义菜 + 一周菜单）
 *   另含：7 个新弹层 × 3 视口 × 4 主题的一屏检查
 * 前置：node build-preview.js + node serve.js（8733）+ 调试浏览器 9223
 */
var fs = require('fs');
var C = require('./recipe-core.js');
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var passN = 0, failN = 0;
function ok(cond, label, extra) {
  if (cond) { passN++; console.log('  ✓ ' + label); }
  else { failN++; console.log('  ✗ ' + label + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
}
function dstr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function shiftNode(base, n) { var a = base.split('-'); var d = new Date(+a[0], +a[1] - 1, +a[2] + n); return dstr(d); }
function cnDate(s) { var a = s.split('-'); return (+a[0]) + '年' + (+a[1]) + '月' + (+a[2]) + '日'; }
function weekStartNode(base) {
  var a = base.split('-'); var d = new Date(+a[0], +a[1] - 1, +a[2]);
  var dow = (d.getDay() + 6) % 7; return shiftNode(base, -dow);
}
function weekDatesNode(base) {
  var s = weekStartNode(base), out = [];
  for (var i = 0; i < 7; i++) out.push(shiftNode(s, i));
  return out;
}
var TODAY = dstr(new Date());
var URL = 'http://127.0.0.1:8733/preview-v0.0.0.08.html';

console.log('\n▸ 版本与静态检查（版本号保持不变）');
ok(fs.readFileSync('VERSION', 'utf8').trim() === '0.0.0.08', 'VERSION 保持 0.0.0.08');
ok(C.APP_VERSION === 'v0.0.0.08', '核心 APP_VERSION 保持 v0.0.0.08', C.APP_VERSION);
var htmlSrc = fs.readFileSync('preview-v0.0.0.08.html', 'utf8');
ok(htmlSrc.indexOf('每日食谱 v0.0.0.08') >= 0, '构建产物标题版本为 v0.0.0.08');
['plan-sheet', 'plan-pick-sheet', 'copyday-sheet', 'report-sheet', 'weight-sheet', 'step-sheet', 'share-code-sheet'].forEach(function (cls) {
  ok(htmlSrc.indexOf(cls) >= 0, '新弹层布局类存在：' + cls);
});
['gapPanel', 'expirePanel', 'weightPanel', 'planPanel', 'dietPanel', 'shareCodePanel', 'servPick'].forEach(function (id) {
  ok(htmlSrc.indexOf(id) >= 0, '新界面区块存在：' + id);
});

var MEASURE = "(function(){var s=document.querySelector('#sheet');if(!s||!s.offsetParent||!document.querySelector('#sheetBackdrop').classList.contains('open'))return null;" +
  "var r=s.getBoundingClientRect();var b=s.querySelector('.sheet-body');var hd=s.querySelector('.sheet-head');" +
  "var cl=s.querySelector('.sheet-close');var cr=cl?cl.getBoundingClientRect():null;var hr=hd?hd.getBoundingClientRect():null;" +
  "return {title:(s.querySelector('.st')||{}).textContent,top:Math.round(r.top*10)/10,bottom:Math.round(r.bottom*10)/10,left:Math.round(r.left*10)/10,right:Math.round(r.right*10)/10," +
  "h:Math.round(r.height),vh:window.innerHeight,vw:window.innerWidth,outerOver:s.scrollHeight-s.clientHeight,bodyOver:b?b.scrollHeight-b.clientHeight:0," +
  "headTop:hr?Math.round(hr.top):-1,headBottom:hr?Math.round(hr.bottom):-1,closeBottom:cr?Math.round(cr.bottom):-1,closeTop:cr?Math.round(cr.top):-1," +
  "hOver:s.scrollWidth-s.clientWidth,docHOver:document.documentElement.scrollWidth-window.innerWidth};})()";

(async function main() {
  var targets = await (await fetch('http://127.0.0.1:9223/json')).json();
  var page = targets.filter(function (t) { return t.type === 'page'; })[0];
  if (!page) throw new Error('没有可用的 page target');
  var ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });
  var seq = 0, pending = {}, errs = [];
  ws.onmessage = function (ev) {
    var msg = JSON.parse(ev.data);
    if (msg.id && pending[msg.id]) { pending[msg.id](msg); delete pending[msg.id]; }
    if (msg.method === 'Runtime.exceptionThrown') {
      var d = msg.params.exceptionDetails || {};
      errs.push((d.exception && d.exception.description) || d.text);
    }
  };
  function send(method, params) {
    return new Promise(function (res) {
      var id = ++seq; pending[id] = res;
      ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    });
  }
  async function ev(expr) {
    var r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) return { __err: (r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description) || r.result.exceptionDetails.text };
    return r.result && r.result.result && r.result.result.value;
  }
  async function ready() {
    for (var k = 0; k < 30; k++) { if ((await ev('!!window.__recipeApp')) === true) return; await sleep(250); }
    throw new Error('页面未就绪');
  }
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 900, deviceScaleFactor: 2, mobile: true });

  async function reset() {
    await send('Page.navigate', { url: URL }); await sleep(1100);
    await ev('localStorage.clear();location.reload()'); await sleep(1300);
    await ready(); await send('Page.bringToFront');
  }
  async function resetView(w, h) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await reset();
  }
  async function click(sel, wait) {
    var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");if(!el)return false;el.click();return true;})()");
    if (wait) await sleep(wait);
    return r;
  }
  async function setInput(sel, val, wait) {
    var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");if(!el)return false;el.value=" + JSON.stringify(val) + ";el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
    if (wait) await sleep(wait);
    return r;
  }
  async function setSelect(sel, val, wait) {
    var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");if(!el)return false;el.value=" + JSON.stringify(val) + ";el.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
    if (wait) await sleep(wait);
    return r;
  }
  async function txt(sel) { var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");return el?el.textContent:'';})()"); return typeof r === 'string' ? r : ''; }
  async function toast() { return (await ev("(document.querySelector('#toast')||{}).textContent||''")) || ''; }
  async function sheetTitle() { return (await ev("(function(){var s=document.querySelector('#sheet .st');return s?s.textContent:'';})()")) || ''; }
  async function sheetCls() { return (await ev("(document.querySelector('#sheet')||{}).className||''")) || ''; }
  async function closeSheet() { await ev('window.__recipeApp.closeSheet()'); await sleep(120); }
  async function tab(name) { await click('[data-tab="' + name + '"]', 260); }
  async function confirmYes() { await click('#sheet [data-act="confirm-yes"]', 420); }
  async function checkSheet(label) {
    await sleep(130);
    var m = await ev(MEASURE);
    if (!m || m.__err) { ok(false, label + '：弹层已打开', m); return null; }
    ok(m.top >= 0 && m.left >= 0 && m.right <= m.vw + 0.5 && m.bottom <= m.vh + 0.5,
      label + '：外框完整落在视口内（top ' + m.top + ' / bottom ' + m.bottom + ' / vh ' + m.vh + '）', m);
    ok(m.outerOver <= 1, label + '：整层无需滚动', { over: m.outerOver });
    ok(m.headTop >= 0 && m.closeTop >= 0 && m.closeBottom <= m.vh + 0.5,
      label + '：标题与关闭按钮始终在视口内', { headTop: m.headTop, closeTop: m.closeTop, closeBottom: m.closeBottom });
    ok(m.hOver <= 1 && m.docHOver <= 1, label + '：无横向溢出', { sheet: m.hOver, doc: m.docHOver });
    return m;
  }

  /* ============================================================
   * 1. 一周菜单规划
   * ============================================================ */
  console.log('\n▸ 一周菜单规划');
  await reset();
  await tab('manage');
  ok(await ev("!!document.querySelector('#planPanel [data-act=open-week-plan]')") === true, '管理页有「一周菜单规划」入口');
  await click('#planPanel [data-act="open-week-plan"]', 380);
  ok((await sheetCls()).indexOf('plan-sheet') >= 0, '打开一周菜单弹层（plan-sheet）', await sheetCls());
  ok((await sheetTitle()).indexOf('一周菜单规划') >= 0, '弹层标题为「一周菜单规划」：' + await sheetTitle());
  ok(await ev("document.querySelectorAll('#planDays .plan-day').length") === 7, '菜单弹层展示 7 天');
  ok(await ev("!!document.querySelector('.plan-day.on')") === true, '默认展开今天所在的一天');
  await click('.plan-day.on [data-act="plan-add-dish"][data-meal="LUNCH"]', 380);
  ok((await sheetCls()).indexOf('plan-pick-sheet') >= 0 && (await sheetTitle()).indexOf('添加菜品到菜单') >= 0, '点「添加」打开菜单选菜弹层');
  var pickCount = await ev("document.querySelectorAll('#planPickList .pick').length");
  ok(pickCount > 100, '菜单选菜列表有可选项（' + pickCount + ' 道）', pickCount);
  await click('#planPickList .pick', 380);
  ok((await sheetCls()).indexOf('plan-sheet') >= 0, '选菜后返回一周菜单');
  var planLun = await ev("window.__recipeApp.repo.getPlanDay(" + JSON.stringify(TODAY) + ").filter(function(e){return e.mealType==='LUNCH'}).length");
  ok(planLun === 1, '选菜写入当天午餐计划', planLun);
  ok(await ev("document.querySelectorAll('.plan-day.on .plan-chip').length") >= 1, '已安排菜品显示为 chip');
  await click('.plan-day.on .plan-chip .pc-x', 300);
  ok(await ev("window.__recipeApp.repo.getPlanDay(" + JSON.stringify(TODAY) + ").length") === 0, '点 × 可从计划中移除菜品');

  await click('#sheet [data-act="plan-auto"]', 480);
  var tAuto = await toast();
  ok(/已自动安排 \d+ 道菜/.test(tAuto), '自动排未安排：' + tAuto, tAuto);
  var wk = weekDatesNode(TODAY);
  var planned = await ev("(function(){var r=window.__recipeApp.repo;return " + JSON.stringify(wk) + ".filter(function(d){return r.getPlanDay(d).length>0}).length;})()");
  ok(planned === 7, '自动排后 7 天都有菜单安排', planned);
  var mealsOk = await ev("(function(){var r=window.__recipeApp.repo;return " + JSON.stringify(wk) + ".every(function(d){var p=r.getPlanDay(d);return ['BREAKFAST','LUNCH','DINNER'].every(function(m){return p.some(function(e){return e.mealType===m;});});});})()");
  ok(mealsOk === true, '自动排覆盖每天早 / 午 / 晚餐');

  await click('#sheet [data-act="plan-apply-day"]', 350);
  ok((await sheetTitle()).indexOf('应用到当天食谱') >= 0 && (await txt('#sheet .confirm-msg')).indexOf('覆盖') >= 0, '当天已有记录时应用菜单需确认覆盖');
  await confirmYes();
  var planN = await ev("window.__recipeApp.repo.getPlanDay(" + JSON.stringify(TODAY) + ").length");
  var dayN = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ").length");
  ok(dayN === planN && planN > 0, '确认后菜单写入当天食谱（' + dayN + ' 道）', { dayN: dayN, planN: planN });
  ok((await toast()).indexOf('已应用到') >= 0, '应用当天提示：' + await toast());

  await tab('manage');
  await click('#planPanel [data-act="open-week-plan"]', 380);
  await click('#sheet [data-act="plan-apply-week"]', 350);
  ok((await sheetTitle()).indexOf('应用整周菜单') >= 0, '应用整周前弹出确认');
  await confirmYes();
  var weekApplied = await ev("(function(){var r=window.__recipeApp.repo;return " + JSON.stringify(wk) + ".every(function(d){return r.getDay(d).length>0;});})()");
  ok(weekApplied === true, '应用整周后 7 天都写入食谱记录');
  ok((await toast()).indexOf('已应用') >= 0 && (await toast()).indexOf('7 天') >= 0, '应用整周提示：' + await toast());

  await click('#planPanel [data-act="open-week-plan"]', 380);
  await click('#sheet [data-act="plan-shop"]', 380);
  ok((await sheetTitle()).indexOf('采购清单') >= 0, '计划采购清单弹层打开：' + await sheetTitle());
  var planShops = await ev("(function(){return [].map.call(document.querySelectorAll('#sheet .group-label.shop-sec'), function(el){return el.getAttribute('data-sec')+'|'+el.textContent;});})()");
  ok(planShops && planShops.length >= 2, '计划采购清单按超市分区（' + (planShops ? planShops.length : 0) + ' 个）', planShops);
  var secOrder = ['veg', 'meat', 'grain', 'bean', 'season'];
  var secRanks = (planShops || []).map(function (s) { return secOrder.indexOf(s.split('|')[0]); });
  ok(secRanks.length > 0 && secRanks.every(function (v, i) { return v >= 0 && (i === 0 || v >= secRanks[i - 1]); }), '分区顺序为 蔬果→肉蛋→米面→豆制品→调料', planShops);
  ok(await ev("!!document.querySelector('#sheet [data-act=plan-shop-copy]')") === true, '有待买项时提供「复制待买清单」');
  await click('#sheet [data-act="plan-shop-copy"]', 650);
  ok((await toast()).indexOf('计划采购清单已复制') >= 0, '复制计划采购清单提示：' + await toast());

  await click('#sheet [data-act="open-week-plan-back"]', 380);
  await click('#sheet [data-act="plan-next"]', 380);
  await click('#sheet [data-act="plan-copy-last"]', 450);
  ok((await toast()).indexOf('已从上周复制') >= 0, '复制上周菜单：' + await toast());
  var nextWk = wk.map(function (d) { return shiftNode(d, 7); });
  var nextPlanN = await ev("(function(){var r=window.__recipeApp.repo;return " + JSON.stringify(nextWk) + ".map(function(d){return r.getPlanDay(d).length;}).reduce(function(a,b){return a+b;},0);})()");
  var curPlanN = await ev("(function(){var r=window.__recipeApp.repo;return " + JSON.stringify(wk) + ".map(function(d){return r.getPlanDay(d).length;}).reduce(function(a,b){return a+b;},0);})()");
  ok(nextPlanN === curPlanN && nextPlanN > 0, '复制上周后下周菜单条数与本周一致（' + nextPlanN + ' 条）', { next: nextPlanN, cur: curPlanN });
  await click('#sheet [data-act="plan-clear-week"]', 350);
  ok((await sheetTitle()).indexOf('清空本周菜单') >= 0, '清空本周菜单前弹出确认');
  await confirmYes();
  var cleared = await ev("(function(){var r=window.__recipeApp.repo;return " + JSON.stringify(nextWk) + ".every(function(d){return r.getPlanDay(d).length===0;});})()");
  ok(cleared === true, '清空后这一周菜单全部清空');
  var keepRec = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ").length");
  ok(keepRec === planN, '清空菜单不影响已有食谱记录', { keepRec: keepRec, planN: planN });

  /* ============================================================
   * 2. 记餐自动扣减冰箱库存（可开关 / 可撤销）
   * ============================================================ */
  console.log('\n▸ 记餐自动扣减冰箱库存');
  await reset();
  await tab('manage');
  var expSoon = shiftNode(TODAY, 2);
  await setInput('#pantryName', '鸡蛋');
  await setInput('#pantryAmount', '3');
  await setInput('#pantryUnit', '个');
  await setInput('#pantryExpire', expSoon);
  await click('#pantryPanel [data-act="pantry-add"]', 380);
  var pantry0 = await ev('window.__recipeApp.repo.pantry()');
  ok(pantry0 && pantry0.length === 1 && pantry0[0].name === '鸡蛋' && pantry0[0].amount === 3 && pantry0[0].expire === expSoon, '管理页可加入带保质期的库存食材', pantry0);
  await tab('recipe');
  await click('[data-act="add"]', 380);
  await setInput('#dishSearch', '番茄炒蛋', 260);
  var eggDishId = await ev("(function(){var el=document.querySelector('#pickList .pick');return el?el.getAttribute('data-id'):'';})()");
  ok(!!eggDishId, '搜索到使用鸡蛋的菜品：' + eggDishId);
  await click('#pickList .pick', 500);
  var tDeduct = await toast();
  ok(tDeduct.indexOf('已扣减冰箱 1 项') >= 0, '记餐自动扣减库存并提示：' + tDeduct, tDeduct);
  var pantry1 = await ev('window.__recipeApp.repo.pantry()');
  ok(pantry1 && pantry1.length === 1 && pantry1[0].amount === 1, '鸡蛋库存按用量 2 个扣减：3 → 1', pantry1);
  await tab('manage');
  ok(await ev("!!document.querySelector('#pantryPanel [data-act=pantry-undo]')") === true, '管理页出现「撤销扣减」条');
  await click('#pantryPanel [data-act="pantry-undo"]', 420);
  var pantry2 = await ev('window.__recipeApp.repo.pantry()');
  ok(pantry2 && pantry2.length === 1 && pantry2[0].amount === 3, '撤销后鸡蛋库存恢复为 3', pantry2);
  ok((await toast()).indexOf('已撤销') >= 0, '撤销提示：' + await toast());
  ok(await ev("!!document.querySelector('#pantryPanel [data-act=pantry-undo]')") === false, '撤销后撤销条消失');

  await click('#pantryPanel [data-act="pantry-deduct-toggle"]', 350);
  var toggleTxt = await ev("(document.querySelector('#pantryPanel [data-act=pantry-deduct-toggle]')||{}).textContent||''");
  ok(toggleTxt.indexOf('关') >= 0, '可关闭自动扣减开关：' + toggleTxt);
  await tab('recipe');
  await click('[data-act="add"]', 380);
  await setInput('#dishSearch', '番茄炒蛋', 260);
  await click('#pickList .pick', 480);
  var pantry3 = await ev('window.__recipeApp.repo.pantry()');
  ok(pantry3 && pantry3[0].amount === 3, '关闭开关后记餐不再扣减库存', pantry3);
  ok((await toast()).indexOf('已扣减') < 0, '关闭后提示不含扣减信息：' + await toast());

  /* ============================================================
   * 3. 今日营养缺口与补餐建议
   * ============================================================ */
  console.log('\n▸ 今日营养缺口与补餐建议');
  await reset();
  var gap0 = await ev("(function(){var g=document.querySelector('#gapPanel');if(!g)return null;return {chips:g.querySelectorAll('.gap-chip').length,recs:g.querySelectorAll('.gap-rec').length,title:((g.querySelector('.panel-title')||{}).textContent||'').trim(),icon:(g.querySelector('.panel-title svg.icn')||{getAttribute:function(){return '';}}).getAttribute('data-icon'),before:window.__recipeApp.repo.getDay(window.__recipeApp.state.date).length};})()");
  ok(gap0 && gap0.title === '今日营养缺口' && gap0.icon === 'target', '有饮食记录时首页显示今日营养缺口卡片（靶心 SVG 图标）', gap0);
  ok(gap0 && gap0.chips === 4, '缺口卡片展示 4 项（热量/蛋白/纤维/钠）', gap0);
  ok(gap0 && gap0.recs === 3, '给出 3 道补餐建议', gap0 && gap0.recs);
  await click('#gapPanel .gap-rec', 500);
  var gapAfter = await ev("window.__recipeApp.repo.getDay(window.__recipeApp.state.date).length");
  ok(gap0 && gapAfter === gap0.before + 1, '点补餐建议可一键记入当天（' + (gap0 && gap0.before) + ' → ' + gapAfter + ' 道）', { after: gapAfter });
  ok((await toast()).indexOf('已添加「') >= 0, '补餐一键记入提示：' + await toast());
  var emptyGap = await ev("(function(){var app=window.__recipeApp;app.state.date='2031-01-02';app.renderAll();var g=document.querySelector('#gapPanel');var r=g?null:true;app.state.date=" + JSON.stringify(TODAY) + ";app.renderAll();return r;})()");
  ok(emptyGap === true, '空日不显示营养缺口卡片');

  /* ============================================================
   * 4. 体重记录与目标
   * ============================================================ */
  console.log('\n▸ 体重记录与目标');
  await reset();
  await tab('stats');
  ok(await ev("!!document.querySelector('#weightPanel')") === true, '统计页显示体重与目标面板');
  ok((await txt('#weightPanel')).indexOf('还没有体重记录') >= 0, '尚未记录时显示引导文案');
  await click('#weightPanel [data-act="weight-add"]', 380);
  ok((await sheetCls()).indexOf('weight-sheet') >= 0, '打开体重记录弹层（weight-sheet）');
  var dPrev = shiftNode(TODAY, -1);
  await setInput('#wt-date', dPrev);
  await setInput('#wt-value', '63.5');
  await setSelect('#wt-goal', 'LOSE');
  await setInput('#wt-target', '58');
  await click('#sheet [data-act="weight-save"]', 450);
  var wlog1 = await ev('window.__recipeApp.repo.weightLog()');
  ok(wlog1 && wlog1.length === 1 && wlog1[0].date === dPrev && wlog1[0].weight === 63.5, '保存第一条体重记录', wlog1);
  var wgoal = await ev('window.__recipeApp.repo.weightGoal()');
  ok(wgoal && wgoal.key === 'LOSE' && wgoal.target === 58, '保存体重目标与目标体重', wgoal);
  ok((await toast()).indexOf('已记录') >= 0, '保存体重提示：' + await toast());
  await click('#weightPanel [data-act="weight-add"]', 380);
  await setInput('#wt-date', TODAY);
  await setInput('#wt-value', '62.2');
  await click('#sheet [data-act="weight-save"]', 450);
  var wlog2 = await ev('window.__recipeApp.repo.weightLog()');
  ok(wlog2 && wlog2.length === 2, '同一天覆盖 / 新日期新增（共 2 条）', wlog2);
  var wpTxt = (await ev("(document.querySelector('#weightPanel')||{}).textContent||''")) || '';
  ok(wpTxt.indexOf('62.2') >= 0 && wpTxt.indexOf('1.3') >= 0 && wpTxt.indexOf('目标体重 58 kg') >= 0, '面板显示最新体重、较首次变化与目标体重');
  ok(await ev("!!document.querySelector('#weightPanel .wt-chart svg polyline')") === true, '多条记录绘制体重趋势折线图');
  await click('#weightPanel [data-act="open-cal-reco"]', 420);
  var prefill = await ev("(function(){var a=window.__recipeApp.recoState;return {w:Number(a.weight),g:a.goal};})()");
  ok(prefill && prefill.w === 62.2 && prefill.g === 'LOSE', '热量推荐自动带入最新体重与目标', prefill);
  await closeSheet();

  /* ============================================================
   * 5. 做法步骤
   * ============================================================ */
  console.log('\n▸ 做法步骤');
  await reset();
  var firstDishId = await ev("(function(){var el=document.querySelector('#recipeBody [data-act=dish-detail]');return el?el.getAttribute('data-id'):'';})()");
  ok(!!firstDishId, '首页菜品卡片有「明细」入口');
  await click('#recipeBody [data-act="dish-detail"]', 380);
  ok((await sheetTitle()).indexOf('食材与做法') >= 0, '详情标题为「菜名 · 食材与做法」：' + await sheetTitle());
  ok(await ev("!!document.querySelector('#sheet .detail-steps')") === true, '详情包含做法步骤区块');
  ok((await txt('#sheet .detail-steps')).indexOf('还没有做法步骤') >= 0, '未填写时提示还没有做法步骤');
  await click('#sheet [data-act="dish-steps-edit"]', 380);
  ok((await sheetCls()).indexOf('step-sheet') >= 0, '打开做法编辑弹层（step-sheet）');
  await setInput('#ds-minutes', '15');
  await setSelect('#ds-diff', 'EASY');
  await setInput('#ds-steps', '1. 食材洗净切块\n2. 热锅下油翻炒 3 分钟\n3. 调味出锅');
  await click('#sheet [data-act="dish-steps-save"]', 600);
  ok((await sheetTitle()).indexOf('食材与做法') >= 0, '保存后自动回到菜品详情');
  var dsTxt = (await ev("(document.querySelector('#sheet .detail-steps')||{}).textContent||''")) || '';
  ok(dsTxt.indexOf('食材洗净切块') >= 0 && dsTxt.indexOf('热锅下油翻炒 3 分钟') >= 0 && dsTxt.indexOf('调味出锅') >= 0, '详情展示保存后的 3 步做法');
  ok(dsTxt.indexOf('15 分钟') >= 0 && dsTxt.indexOf('简单') >= 0, '详情展示烹饪时长与难度');
  var savedDish = await ev("window.__recipeApp.repo.dishCatalog()[" + JSON.stringify(firstDishId) + "]");
  ok(savedDish && savedDish.steps && savedDish.steps.length === 3 && savedDish.steps[0] === '食材洗净切块' && savedDish.cookMinutes === 15 && savedDish.difficulty === 'EASY',
    '步骤去掉序号前缀后持久化（步骤 3 条 + 15 分钟 + EASY）', savedDish && { steps: savedDish.steps, m: savedDish.cookMinutes, d: savedDish.difficulty });
  await closeSheet();
  var cardMeta = (await ev("(document.querySelector('#recipeBody .dish .meta')||{}).textContent||''")) || '';
  var cardTimerIco = await ev("!!document.querySelector('#recipeBody .dish .meta svg[data-icon=timer]')");
  ok(cardMeta.indexOf('15 分钟') >= 0 && cardMeta.indexOf('简单') >= 0 && cardTimerIco === true, '菜品卡片显示烹饪时长（计时 SVG 图标）与难度：' + cardMeta.slice(0, 60), cardMeta);

  /* ============================================================
   * 6. 份量快捷选择
   * ============================================================ */
  console.log('\n▸ 份量快捷选择');
  await reset();
  await click('[data-act="add"]', 380);
  ok(await ev("document.querySelectorAll('#servPick [data-act=pick-serv]').length") === 4, '记一餐弹层提供 0.5 / 1 / 1.5 / 2 份快捷选择');
  await click('#servPick [data-serv="1.5"]', 200);
  ok(await ev("document.querySelector('#servPick [data-serv=\"1.5\"]').classList.contains('on')") === true, '点击后 1.5 份高亮');
  await setInput('#dishSearch', '番茄炒蛋', 260);
  var pickId6 = await ev("(function(){var el=document.querySelector('#pickList .pick');return el?el.getAttribute('data-id'):'';})()");
  await click('#pickList .pick', 500);
  var serv6 = await ev("(function(){var es=window.__recipeApp.repo.getDay(window.__recipeApp.state.date).filter(function(e){return e.dishId===" + JSON.stringify(pickId6) + ";});return es.length?es[es.length-1].servings:0;})()");
  ok(serv6 === 1.5, '按 1.5 份记入菜品', serv6);
  ok((await toast()).indexOf('×1.5') >= 0, '添加提示显示份数 ×1.5：' + await toast());
  await click('[data-act="add"]', 380);
  ok(await ev("(function(){var b=document.querySelector('#servPick .glass-btn.on');return b?b.getAttribute('data-serv'):'';})()") === '1', '再次打开记一餐恢复默认 1 份');
  await closeSheet();

  /* ============================================================
   * 7. 整日 / 整周复制
   * ============================================================ */
  console.log('\n▸ 整日 / 整周复制');
  await reset();
  var todayN = await ev("window.__recipeApp.repo.getDay(window.__recipeApp.state.date).length");
  await click('#recipeBody [data-act="open-copy-day"]', 380);
  ok((await sheetCls()).indexOf('copyday-sheet') >= 0 && (await sheetTitle()).indexOf('复制整天') >= 0, '打开复制整天 / 整周弹层（copyday-sheet）');
  var toDefault = shiftNode(TODAY, 1);
  var cdTxt = (await ev("(document.querySelector('#sheet .cd-date')||{}).textContent||''")) || '';
  ok(cdTxt.indexOf(cnDate(toDefault)) >= 0, '默认目标日期为明天（' + cnDate(toDefault) + '）：' + cdTxt.slice(0, 40), cdTxt.slice(0, 60));
  await click('#sheet [data-act="copyday-next"]', 250);
  ok((await txt('#sheet .cd-date')).indexOf(cnDate(shiftNode(TODAY, 2))) >= 0, '可切换到后一天');
  await click('#sheet [data-act="copyday-prev"]', 250);
  await click('#sheet [data-act="do-copy-day"]', 500);
  var tomN = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(toDefault) + ").length");
  ok(tomN === todayN && todayN > 0, '整天复制到空日期成功（' + tomN + ' 道）', { tomN: tomN, todayN: todayN });
  ok((await toast()).indexOf('已复制 ' + todayN + ' 道菜') >= 0, '复制整天提示：' + await toast());
  ok((await ev('window.__recipeApp.state.date')) === toDefault, '复制后自动切到目标日期');
  await click('#recipeBody [data-act="open-copy-day"]', 380);
  await click('#sheet [data-act="copyday-prev"]', 250);
  await click('#sheet [data-act="copyday-prev"]', 250);
  ok((await txt('#sheet .cd-date')).indexOf(cnDate(TODAY)) >= 0, '可切换到已有记录的日期');
  await click('#sheet [data-act="do-copy-day"]', 350);
  ok((await sheetTitle()).indexOf('复制整天') >= 0 && (await txt('#sheet .confirm-msg')).indexOf('同菜合并') >= 0, '目标已有菜品时弹出合并确认');
  await confirmYes();
  var merged = await ev("(function(){var es=window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ");return es.length===5&&es.every(function(e){return e.servings===2;});})()");
  ok(merged === true, '确认后同菜合并份数（各菜 1 → 2 份）', await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ")"));
  await click('#recipeBody [data-act="open-copy-day"]', 380);
  // 若今天恰为周日，前面的「明天」复制目标（下周一）已落在下一周，先清掉避免污染整周复制断言
  await ev("window.__recipeApp.repo.clearDay(" + JSON.stringify(toDefault) + ");true");
  await click('#sheet [data-act="do-copy-week"]', 350);
  ok((await sheetTitle()).indexOf('复制本周') >= 0, '复制整周前弹出确认');
  await confirmYes();
  ok((await toast()).indexOf('已复制本周') >= 0, '复制整周提示：' + await toast());
  var wsNode = weekStartNode(TODAY), nextStart = shiftNode(wsNode, 7);
  var wkEq = await ev("(function(){var r=window.__recipeApp.repo;var A=" + JSON.stringify(weekDatesNode(TODAY)) + ",B=" + JSON.stringify(weekDatesNode(shiftNode(TODAY, 7))) + ";return A.every(function(d,i){return r.getDay(d).length===r.getDay(B[i]).length;});})()");
  ok(wkEq === true, '整周复制后下一周每天记录数与本周一致');

  /* ============================================================
   * 8. 忌口与过敏原过滤
   * ============================================================ */
  console.log('\n▸ 忌口与过敏原过滤');
  await reset();
  await click('[data-act="add"]', 380);
  var basePick = await ev("document.querySelectorAll('#pickList .pick').length");
  await closeSheet();
  await tab('manage');
  ok(await ev("document.querySelectorAll('#dietPanel .diet-chip').length") === 9, '管理页提供 9 项忌口 / 过敏原选项');
  await click('#dietPanel [data-act="diet-toggle"][data-key="vegetarian"]', 380);
  ok(await ev("window.__recipeApp.repo.dietFilters().join(',')") === 'vegetarian', '点选后写入忌口过滤（vegetarian）');
  ok(await ev("document.querySelector('#dietPanel [data-act=diet-toggle][data-key=vegetarian]').classList.contains('on')") === true, '已选中的忌口 chip 高亮');
  ok((await toast()).indexOf('忌口过滤已更新') >= 0, '忌口更新提示：' + await toast());
  await tab('recipe');
  await click('[data-act="add"]', 380);
  var vegPick = await ev("document.querySelectorAll('#pickList .pick').length");
  ok(vegPick === 71 && vegPick < basePick, '记一餐列表按忌口过滤（' + basePick + ' → ' + vegPick + ' 道）', { base: basePick, veg: vegPick });
  ok(await ev("!!document.querySelector('#sheet .diet-note')") === true && (await txt('#sheet .diet-note')).indexOf('素食') >= 0, '记一餐弹层显示忌口过滤提示');
  await click('#sheet [data-act="what-eat"]', 420);
  var weOk = await ev("(function(){var items=window.__recipeApp.whatEatState.items||[];var cat=window.__recipeApp.repo.dishCatalog();return items.length>0&&items.every(function(x){var d=cat[x.id]||x;return d&&d.category==='VEGETABLE';});})()");
  ok(weOk === true, '「今天吃什么」推荐遵守忌口过滤（均为素菜）');
  await closeSheet();
  await tab('manage');
  await click('#planPanel [data-act="open-week-plan"]', 380);
  await click('#sheet .plan-day.on [data-act="plan-add-dish"][data-meal="LUNCH"]', 380);
  var planVeg = await ev("document.querySelectorAll('#planPickList .pick').length");
  ok(planVeg === 71, '一周菜单选菜同样应用忌口过滤（' + planVeg + ' 道）', planVeg);
  await closeSheet();
  await tab('manage');
  await click('#dietPanel [data-act="diet-toggle"][data-key="vegetarian"]', 380);
  ok(await ev("window.__recipeApp.repo.dietFilters().length") === 0, '再次点击可取消忌口过滤');
  await tab('recipe');
  await click('[data-act="add"]', 380);
  ok(await ev("document.querySelectorAll('#pickList .pick').length") === basePick, '取消忌口后记一餐列表恢复全部菜品');
  ok(await ev("!document.querySelector('#sheet .diet-note')") === true, '取消忌口后不再显示过滤提示');
  await closeSheet();

  /* ============================================================
   * 9. 冰箱临期提醒
   * ============================================================ */
  console.log('\n▸ 冰箱临期提醒');
  await reset();
  await tab('manage');
  await setInput('#pantryName', '牛奶'); await setInput('#pantryAmount', '1'); await setInput('#pantryUnit', '盒');
  await setInput('#pantryExpire', shiftNode(TODAY, 1));
  await click('#pantryPanel [data-act="pantry-add"]', 350);
  await setInput('#pantryName', '酸奶'); await setInput('#pantryAmount', '2'); await setInput('#pantryUnit', '杯');
  await setInput('#pantryExpire', shiftNode(TODAY, -1));
  await click('#pantryPanel [data-act="pantry-add"]', 350);
  await setInput('#pantryName', '大米'); await setInput('#pantryAmount', '500'); await setInput('#pantryUnit', 'g');
  await setInput('#pantryExpire', shiftNode(TODAY, 6));
  await click('#pantryPanel [data-act="pantry-add"]', 350);
  var pexpSoon = (await ev("(function(){var el=document.querySelector('#pantryList .pexp.soon');return el?el.textContent:'';})()")) || '';
  var pexpExp = (await ev("(function(){var el=document.querySelector('#pantryList .pexp.expired');return el?el.textContent:'';})()")) || '';
  ok(pexpSoon.indexOf('剩 1 天') >= 0, '库存行标记 3 天内临期：' + pexpSoon, pexpSoon);
  ok(pexpExp.indexOf('已过期') >= 0, '库存行标记已过期：' + pexpExp, pexpExp);
  await tab('recipe');
  var expTxt = (await ev("(document.querySelector('#expirePanel')||{}).textContent||''")) || '';
  ok(expTxt.indexOf('牛奶') >= 0 && expTxt.indexOf('剩 1 天') >= 0 && expTxt.indexOf('酸奶') >= 0 && expTxt.indexOf('已过期') >= 0, '首页临期提醒列出 3 天内到期与已过期食材', expTxt);
  ok(expTxt.indexOf('大米') < 0, '未临期食材（剩 6 天）不出现在提醒中', expTxt);

  /* ============================================================
   * 10. 采购清单按超市分区
   * ============================================================ */
  console.log('\n▸ 采购清单按超市分区');
  await reset();
  var shopSecs = await ev("(function(){return [].map.call(document.querySelectorAll('#recipeBody .summary-panel .group-label.shop-sec'), function(el){return el.getAttribute('data-sec')+'|'+el.textContent;});})()");
  ok(shopSecs && shopSecs.length >= 2, '当天采购清单按超市分区展示（' + (shopSecs ? shopSecs.length : 0) + ' 个分区）', shopSecs);
  var shopRanks = (shopSecs || []).map(function (s) { return secOrder.indexOf(s.split('|')[0]); });
  ok(shopRanks.length > 0 && shopRanks.every(function (v, i) { return v >= 0 && (i === 0 || v >= shopRanks[i - 1]); }), '当日清单分区顺序与超市动线一致', shopSecs);
  await click('#recipeBody [data-act="copy-list"]', 650);
  ok((await toast()).indexOf('采购清单已复制') >= 0, '复制采购清单提示：' + await toast());
  await click('#recipeBody .summary-panel .shop-week', 420);
  var weekSecs = await ev("(function(){return [].map.call(document.querySelectorAll('#sheet .group-label.shop-sec'), function(el){return el.getAttribute('data-sec')+'|'+el.textContent;});})()");
  ok(weekSecs && weekSecs.length >= 2, '按周汇总清单同样按超市分区', weekSecs);
  var weekRanks = (weekSecs || []).map(function (s) { return secOrder.indexOf(s.split('|')[0]); });
  ok(weekRanks.length > 0 && weekRanks.every(function (v, i) { return v >= 0 && (i === 0 || v >= weekRanks[i - 1]); }), '按周汇总分区顺序正确', weekSecs);
  await closeSheet();

  /* ============================================================
   * 11. 周报 / 月报
   * ============================================================ */
  console.log('\n▸ 周报 / 月报');
  await reset();
  await click('#recipeBody [data-act="open-report"]', 420);
  ok((await sheetCls()).indexOf('report-sheet') >= 0 && (await sheetTitle()).indexOf('营养周报') >= 0, '打开营养周报弹层：' + await sheetTitle());
  var rp0 = await ev("(function(){var r=window.__lastReport;return r?{days:r.report.recordedDays,avg:r.report.avgCalories,score:r.report.avgScore,top:r.report.topDishes.length,hero:!!document.querySelector('#sheet .rp-hero'),cells:document.querySelectorAll('#sheet .rp-cell').length,tags:document.querySelectorAll('#sheet .rp-top .rp-tag').length}:null;})()");
  ok(rp0 && rp0.days > 0 && rp0.hero && rp0.cells === 3 && rp0.tags > 0, '周报展示平均热量、评分、三项营养与常吃菜品', rp0);
  ok((await txt('#sheet .rp-label')).length > 5, '周报显示周期标签');
  await click('#sheet [data-act="report-mode"][data-mode="month"]', 420);
  var monthLabel = (await ev("(document.querySelector('#sheet .rp-label')||{}).textContent||''")) || '';
  ok((await sheetTitle()).indexOf('营养月报') >= 0 && /年/.test(monthLabel) && /月/.test(monthLabel), '切换月报：' + monthLabel);
  await closeSheet();
  await click('#recipeBody [data-act="open-report"]', 420);
  await click('#sheet [data-act="report-prev"]', 380);
  var prevLabel = (await ev("(document.querySelector('#sheet .rp-label')||{}).textContent||''")) || '';
  ok(prevLabel.indexOf('上周') >= 0, '可翻到上一周：' + prevLabel);
  await click('#sheet [data-act="report-next"]', 350);
  await click('#sheet [data-act="report-next"]', 380);
  var nextLabel = (await ev("(document.querySelector('#sheet .rp-label')||{}).textContent||''")) || '';
  var futureTxt = (await ev("(document.querySelector('#sheet .rp-body')||{}).textContent||''")) || '';
  ok(nextLabel.indexOf('下周') >= 0 && futureTxt.indexOf('还没有任何饮食记录') >= 0, '无记录周期显示空状态（' + nextLabel + '）');
  await click('#sheet [data-act="report-image"]', 450);
  var img = await ev('window.__lastReportImage || ""');
  ok(typeof img === 'string' && img.indexOf('data:image/png') === 0 && img.length > 5000, '可生成周报分享图（PNG base64，长度 ' + (img ? img.length : 0) + '）');
  ok((await toast()).indexOf('已生成分享图') >= 0, '分享图提示：' + await toast());
  await click('#sheet [data-act="report-prev"]', 380);
  await click('#sheet [data-act="report-copy"]', 650);
  ok((await toast()).indexOf('报告文本已复制') >= 0, '复制报告文本提示：' + await toast());
  await closeSheet();

  /* ============================================================
   * 12. 分享码（生成 / 导入）
   * ============================================================ */
  console.log('\n▸ 分享码：生成与导入');
  await reset();
  await ev("(function(){var r=window.__recipeApp.repo;r.saveCustomDish({id:'custom_share1',name:'测试分享菜',category:'MEAT',nutrition:{calories:300,protein:20,fat:10,carbs:30,fiber:2,sodium:500},ingredients:[{name:'鸡胸肉',amount:200,unit:'g',type:'MAIN'}],tags:['家常'],steps:['切片','煎熟'],cookMinutes:12,difficulty:'EASY',custom:true});r.addPlanDish(" + JSON.stringify(TODAY) + ",'custom_share1',1,'DINNER');window.__recipeApp.renderAll();return true;})()");
  await tab('manage');
  ok(await ev("!!document.querySelector('#shareCodePanel [data-act=share-code-gen]') && !!document.querySelector('#shareCodePanel [data-act=share-code-import]')") === true, '管理页提供生成 / 导入分享码入口');
  await click('#shareCodePanel [data-act="share-code-gen"]', 400);
  ok((await sheetCls()).indexOf('share-code-sheet') >= 0 && (await sheetTitle()).indexOf('我的分享码') >= 0, '打开分享码弹层（share-code-sheet）');
  var code = await ev("(document.querySelector('#shareCodeOut')||{}).value||''");
  ok(typeof code === 'string' && code.indexOf('SR1-') === 0 && code.length > 30, '生成以 SR1- 开头的分享码（长度 ' + (code ? code.length : 0) + '）');
  ok((await txt('#sheet .hint')).indexOf('自定义菜 1 道') >= 0, '分享码弹层说明包含的自定义菜与菜单天数');
  var decoded = C.decodeShareCode(code);
  ok(!!decoded && decoded.dishes.length === 1 && decoded.dishes[0].name === '测试分享菜' && decoded.weekPlan[TODAY] && decoded.weekPlan[TODAY].length === 1, '分享码可被核心解码出 1 道自定义菜与 1 天菜单', decoded && { dishes: decoded.dishes.length, days: Object.keys(decoded.weekPlan || {}).length });
  await click('#sheet [data-act="share-code-copy"]', 650);
  ok((await toast()).indexOf('分享码已复制') >= 0, '复制分享码提示：' + await toast());

  await reset();
  ok(await ev('window.__recipeApp.repo.customDishes().length') === 0, '清空后本机没有自定义菜');
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-import"]', 400);
  ok((await sheetTitle()).indexOf('导入分享码') >= 0 && await ev("!!document.querySelector('#shareCodeIn')") === true, '打开导入分享码弹层');
  await setInput('#shareCodeIn', 'not-a-code');
  await click('#sheet [data-act="share-code-do-import"]', 380);
  ok((await toast()).indexOf('分享码无效') >= 0 && (await sheetTitle()).indexOf('导入分享码') >= 0, '无效分享码给出提示且不弹确认：' + await toast());
  await setInput('#shareCodeIn', code);
  await click('#sheet [data-act="share-code-do-import"]', 380);
  var impMsg = (await ev("(document.querySelector('#sheet .confirm-msg')||{}).textContent||''")) || '';
  ok(impMsg.indexOf('将导入 1 道自定义菜和 1 天菜单计划') >= 0, '有效分享码弹出合并确认：' + impMsg, impMsg);
  await confirmYes();
  ok((await toast()).indexOf('已导入 1 道自定义菜、1 天菜单') >= 0, '导入完成提示：' + await toast());
  var impDishes = await ev('window.__recipeApp.repo.customDishes()');
  ok(impDishes && impDishes.length === 1 && impDishes[0].name === '测试分享菜' && impDishes[0].steps && impDishes[0].steps.length === 2, '导入后自定义菜与做法步骤合并到本机', impDishes && impDishes[0]);
  var impPlan = await ev("window.__recipeApp.repo.getPlanDay(" + JSON.stringify(TODAY) + ")");
  ok(impPlan && impPlan.some(function (e) { return e.dishId === 'custom_share1' && e.mealType === 'DINNER'; }), '导入后菜单计划合并到本机', impPlan);

  /* ============================================================
   * 13. 新弹层 × 3 视口 × 4 主题 一屏检查
   * ============================================================ */
  var VIEWS = [[430, 900], [430, 740], [430, 667]];
  var THEMES = ['glass', 'memphis', 'korean', 'cute'];
  for (var vi = 0; vi < VIEWS.length; vi++) {
    for (var ti = 0; ti < THEMES.length; ti++) {
      var w = VIEWS[vi][0], h = VIEWS[vi][1], th = THEMES[ti];
      console.log('\n▸ 新弹层一屏检查 · ' + w + '×' + h + ' · ' + th);
      await resetView(w, h);
      await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th) + ', true)'); await sleep(350);
      ok(await ev("document.querySelectorAll('#gapPanel .gap-chip').length") === 4, th + ' · 今日营养缺口 4 项正常显示');
      ok(await ev("document.documentElement.scrollWidth-window.innerWidth") <= 1, th + ' · 首页无横向溢出');

      await click('#recipeBody [data-act="open-week-plan"]', 340); await checkSheet(th + ' · 一周菜单');
      await click('#sheet .plan-day.on [data-act="plan-add-dish"]', 340); await checkSheet(th + ' · 菜单选菜');
      await closeSheet(); await click('#recipeBody [data-act="open-copy-day"]', 340); await checkSheet(th + ' · 复制整天/整周');
      await closeSheet(); await click('#recipeBody [data-act="open-report"]', 340); await checkSheet(th + ' · 周报/月报');
      await closeSheet(); await tab('stats');
      ok(await ev("!!document.querySelector('#weightPanel')") === true, th + ' · 统计页体重面板显示');
      await click('#weightPanel [data-act="weight-add"]', 340); await checkSheet(th + ' · 记录体重');
      await closeSheet(); await tab('recipe');
      await click('#recipeBody [data-act="dish-detail"]', 300);
      await click('#sheet [data-act="dish-steps-edit"]', 340); await checkSheet(th + ' · 编辑做法');
      await closeSheet(); await tab('manage');
      ok(await ev("!!document.querySelector('#planPanel')&&!!document.querySelector('#dietPanel')&&!!document.querySelector('#shareCodePanel')") === true, th + ' · 管理页三块新面板齐全');
      ok(await ev("document.documentElement.scrollWidth-window.innerWidth") <= 1, th + ' · 管理页无横向溢出');
      await click('#shareCodePanel [data-act="share-code-gen"]', 340); await checkSheet(th + ' · 我的分享码');
      await closeSheet(); await click('#shareCodePanel [data-act="share-code-import"]', 340); await checkSheet(th + ' · 导入分享码');
      await closeSheet();
    }
  }

  console.log('\n▸ 运行时错误检查');
  ok(errs.length === 0, '全程无未捕获 JS 异常' + (errs.length ? '：' + errs.slice(0, 2).join(' | ') : ''), errs.slice(0, 3));

  console.log('\n────────────────────────────');
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  console.log('────────────────────────────');
  try { ws.close(); } catch (e) {}
  process.exit(failN ? 1 : 0);
})().catch(function (e) { console.error('验收脚本异常：', e && e.stack || e); process.exit(2); });
