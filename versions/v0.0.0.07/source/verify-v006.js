/* v0.0.0.07 验收：一档 5 项 + 二档 3 项
 *   1. 食材单价与成本统计（管理页填写单价、统计页今日成本、食谱卡片成本、采购清单估算）
 *   2. 文字 / 小票识餐（粘贴菜名文本匹配菜谱、份数、移除、选餐次、一键记入；照片 OCR 入口）
 *   3. 健康数据同步（开关、步数 / 活动消耗 / 体重同步、活动消耗计入建议摄入、联动体重）
 *   4. 桌面小组件预览（今日营养 / 待买清单 / 常吃一键记，样式持久化 + 应用内一键记午餐）
 *   5. 家庭共享与备份提醒（分享码带待买清单 / 冰箱库存 + 二维码、导入家人清单、备份提醒）
 *   6. 常买食材模板与批量补货（一键补齐、已有不覆盖、保质期自动填写）
 *   7. 采购清单到家入库（已买入库、保留已有、清除勾选）
 *   8. 营养趋势图（蛋白 / 纤维 / 钠 / 热量 × 7 / 30 天）
 *   另含：4 个新弹层 × 3 视口 × 4 主题一屏检查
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
var TODAY = dstr(new Date());
var URL = 'http://127.0.0.1:8733/preview-v0.0.0.07.html';

console.log('\n▸ 版本、静态与核心逻辑检查');
ok(fs.readFileSync('VERSION', 'utf8').trim() === '0.0.0.07', 'VERSION 为 0.0.0.07');
ok(C.APP_VERSION === 'v0.0.0.07', '核心 APP_VERSION 为 v0.0.0.07', C.APP_VERSION);
var htmlSrc = fs.readFileSync('preview-v0.0.0.07.html', 'utf8');
ok(htmlSrc.indexOf('每日食谱 v0.0.0.07') >= 0, '构建产物标题版本为 v0.0.0.07');
['pricePanel', 'costPanel', 'trendPanel', 'healthPanel', 'familyListPanel', 'widgetPanel', 'backupSettings', 'backupBanner'].forEach(function (id) {
  ok(htmlSrc.indexOf(id) >= 0, '新界面区块存在：' + id);
});
['recog-sheet', 'widget-sheet', 'template-sheet', 'health-sheet'].forEach(function (cls) {
  ok(htmlSrc.indexOf(cls) >= 0, '新弹层布局类存在：' + cls);
});
ok(htmlSrc.indexOf('QR Code Generator') >= 0 && htmlSrc.indexOf('qrcode') >= 0, '已内联二维码生成库（vendor/qrcode.js）');

// ---- 核心纯函数 / 仓库 ----
var R0 = new C.Repository();
ok(C.priceUnitLabel('g') === '元/500g' && C.priceUnitLabel('ml') === '元/500ml' && C.priceUnitLabel('个') === '元/个', '单价计价单位标签正确');
R0.setIngredientPrice('五花肉', 18); R0.setIngredientPrice('生抽', 10);
var dishCat = R0.dishCatalog();
ok(Math.abs(C.dishCost(dishCat['hongshaorou'], R0.ingredientPrices(), 1) - 5.7) < 1e-9, '红烧肉单份成本按 500g/ml 正确估算（5.70 元）');
ok(Math.abs(C.entriesCost([{ dishId: 'hongshaorou', servings: 2, mealType: 'LUNCH' }], dishCat, R0.ingredientPrices()) - 11.4) < 1e-9, '份数 ×2 成本翻倍');
ok(C.pricedIngredientCount([{ name: '五花肉' }, { name: '老抽' }], R0.ingredientPrices()) === 1, '已填单价食材计数正确');

var recog = C.matchDishesFromText('1. 红烧肉x2 28元\n宫保鸡丁 1份\n番茄炒蛋\n可乐鸡翅 ￥12\n合计 56元', dishCat);
ok(recog.items.length === 4 && recog.items[0].dishId === 'hongshaorou' && recog.items[0].servings === 2, '文字识餐匹配 4 道菜且识别「红烧肉x2」份数', recog.items);
ok(recog.items.reduce(function (s, x) { return s + x.servings; }, 0) === 5, '文字识餐总份数为 5');
ok(recog.unmatched.length === 0, '小票里的合计 / 金额等噪声不会进入未匹配');
var recog2 = C.matchDishesFromText('鱼香肉丝盖饭，神秘料理', dishCat);
ok(recog2.items.length === 1 && recog2.items[0].name === '鱼香肉丝' && recog2.unmatched.indexOf('神秘料理') >= 0, '菜名被更长的词包住仍能识别，未知菜进入未匹配', recog2);

var trend = C.nutritionTrend([
  { date: TODAY, entries: [{ dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' }] },
  { date: shiftNode(TODAY, -2), entries: [{ dishId: 'hongshaorou', servings: 2, mealType: 'LUNCH' }] }
], dishCat, TODAY, 7);
ok(trend.length === 7 && trend[6].date === TODAY && trend[6].calories === 680 && trend[4].calories === 1360 && trend[0].recorded === false, '营养趋势按天生成、缺失日补 0 并标记 recorded', trend.map(function (x) { return x.calories; }));

var rs0 = C.restockPantryTemplates([{ name: '鸡蛋', amount: 5, unit: '个' }], TODAY, ['鸡蛋', '牛奶', '大米']);
ok(rs0.added.join(',') === '牛奶,大米' && rs0.skipped.join(',') === '鸡蛋', '模板补齐跳过已有食材，只补缺失项', rs0);
var milk = rs0.pantry.filter(function (p) { return p.name === '牛奶'; })[0];
ok(milk && milk.expire === shiftNode(TODAY, 7), '模板补齐自动填写保质期（牛奶 7 天）', milk);

ok(C.backupDaysSince({ lastExportAt: '' }, TODAY) === -1, '从未导出时备份间隔为 -1');
ok(C.backupDaysSince({ lastExportAt: new Date(TODAY + 'T08:00:00').toISOString() }, TODAY) === 0, '当天导出后备份间隔为 0');

var R1 = new C.Repository();
R1.setHealthEnabled(true);
ok(R1.effectiveCalorieTarget(TODAY) === 2000, '未同步健康数据时建议摄入 = 基础目标');
R1.saveHealthDay(TODAY, { steps: 8000, activeKcal: 320 });
ok(R1.effectiveCalorieTarget(TODAY) === 2320, '开启同步后活动消耗计入建议摄入（2000 + 320）');
R1.setHealthEnabled(false);
ok(R1.effectiveCalorieTarget(TODAY) === 2000, '关闭同步后不再计入活动消耗');

R1.addPlanDish(TODAY, 'hongshaorou', 1, 'LUNCH');
R1.addDish(TODAY, 'hongshaorou', 1, 'LUNCH');
R1.addPantryItem({ name: '鸡蛋', amount: 10, unit: '个' });
var payload0 = R1.sharePayload({ shopping: [{ name: '鸡蛋', amount: 4, unit: '个' }], pantry: R1.pantry() });
ok(Array.isArray(payload0.shopping) && payload0.shopping.length === 1 && Array.isArray(payload0.pantry), 'sharePayload 可附带待买清单与冰箱库存');
var R2 = new C.Repository();
var impRes = R2.importSharePayload(C.decodeShareCode(C.encodeShareCode(payload0)));
ok(impRes.shopping === 1 && R2.familyShopping().length === 1 && R2.familyShopping()[0].name === '鸡蛋', '导入分享码后待买清单进入家人清单', impRes);
ok(R1.sharePayload().shopping === undefined && R1.sharePayload().pantry === undefined, '不传选项时不附带清单字段（向后兼容）');

// export / import / merge / clear 覆盖新字段
R1.recordBackup();
R1.setIngredientPrice('鸡蛋', 1.2);
R1.setWidgetConfig({ style: 'quick' });
R2.clearAll();
var dump1 = R1.exportData();
ok(R2.importData(dump1) >= 1, '导出数据可被新仓库覆盖恢复');
ok(R2.ingredientPrices().length === 1 && R2.ingredientPrices()[0].name === '鸡蛋', '导出/恢复包含食材单价');
ok(R2.healthDay(TODAY) && R2.healthDay(TODAY).steps === 8000 && R2.healthEnabled() === false, '导出/恢复包含健康天数与开关');
ok(R2.widgetConfig().style === 'quick' && R2.backupMeta().lastExportAt.length > 0, '导出/恢复包含小组件配置与备份时间');
var R3 = new C.Repository();
ok(R3.mergeData(dump1) > 0 && R3.ingredientPrices().length === 1 && R3.healthDay(TODAY).steps === 8000, '合并导入补齐单价与健康数据');
R3.clearAll();
ok(R3.ingredientPrices().length === 0 && Object.keys(R3.healthLog()).length === 0 && R3.backupMeta().lastExportAt === '' && R3.widgetConfig().style === 'nutrition', '清空全部数据同时清除新字段');

/* ================= CDP 驱动 ================= */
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
    for (var k = 0; k < 40; k++) { if ((await ev('!!window.__recipeApp')) === true) return; await sleep(250); }
    throw new Error('页面未就绪');
  }
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 900, deviceScaleFactor: 2, mobile: true });

  async function reset() {
    await send('Page.navigate', { url: URL }); await sleep(1000);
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
  async function txt(sel) { var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");return el?el.textContent:'';})()"); return typeof r === 'string' ? r : ''; }
  async function toast() { return (await ev("(document.querySelector('#toast')||{}).textContent||''")) || ''; }
  async function sheetTitle() { return (await ev("(function(){var s=document.querySelector('#sheet .st');return s?s.textContent:'';})()")) || ''; }
  async function sheetCls() { return (await ev("(document.querySelector('#sheet')||{}).className||''")) || ''; }
  async function closeSheet() { await ev('window.__recipeApp.closeSheet()'); await sleep(120); }
  async function tab(name) { await click('[data-tab="' + name + '"]', 260); }
  async function confirmYes() { await click('#sheet [data-act="confirm-yes"]', 420); }
  async function checkSheet(label, opts) {
    await sleep(130);
    var m = await ev(MEASURE);
    if (!m || m.__err) { ok(false, label + '：弹层已打开', m); return null; }
    ok(m.top >= 0 && m.left >= 0 && m.right <= m.vw + 0.5 && m.bottom <= m.vh + 0.5,
      label + '：外框完整落在视口内（top ' + m.top + ' / bottom ' + m.bottom + ' / vh ' + m.vh + '）', m);
    ok(m.outerOver <= 1, label + '：整层无需滚动', { over: m.outerOver });
    ok(m.headTop >= 0 && m.closeTop >= 0 && m.closeBottom <= m.vh + 0.5,
      label + '：标题与关闭按钮始终在视口内', { headTop: m.headTop, closeTop: m.closeTop, closeBottom: m.closeBottom });
    ok(m.hOver <= 1 && m.docHOver <= 1, label + '：无横向溢出', { sheet: m.hOver, doc: m.docHOver });
    if (opts && opts.noBodyScroll) ok(m.bodyOver <= 1, label + '：弹层内容一屏显示无需内部滚动', { bodyOver: m.bodyOver });
    return m;
  }

  /* ============================================================
   * 1. 食材单价与成本统计
   * ============================================================ */
  console.log('\n▸ 食材单价与成本统计');
  await reset();
  await ev("(function(){var a=window.__recipeApp;a.repo.clearAll();a.repo.addDish(a.state.date,'hongshaorou',1,'LUNCH');a.state.date=" + JSON.stringify(TODAY) + ";a.renderAll();return true;})()");
  await tab('manage');
  ok(await ev("!!document.querySelector('#pricePanel')") === true, '管理页有「食材单价与成本」面板');
  ok(await ev("!!document.querySelector('#pricePanel #priceName') && !!document.querySelector('#pricePanel #priceValue') && !!document.querySelector('#pricePanel [data-act=price-add]')") === true, '管理页提供食材名、单价输入与保存按钮');
  await setInput('#priceName', '五花肉'); await setInput('#priceValue', '18');
  await click('#pricePanel [data-act="price-add"]', 320);
  ok((await toast()).indexOf('已保存「五花肉」单价 ¥18') >= 0, '保存五花肉单价提示：' + await toast());
  ok(await ev("window.__recipeApp.repo.ingredientPrices().length") === 1, '单价写入本地存储');
  await setInput('#priceName', '生抽'); await setInput('#priceValue', '10');
  await click('#pricePanel [data-act="price-add"]', 320);
  ok((await txt('#pricePanel .price-row')).indexOf('五花肉') >= 0 && (await ev("document.querySelectorAll('#pricePanel .price-row').length")) === 2, '单价列表显示 2 条记录');
  var prow = await ev("(function(){var rows=[].slice.call(document.querySelectorAll('#pricePanel .price-row'));var r=rows.filter(function(x){return x.textContent.indexOf('五花肉')>=0;})[0];return r?r.textContent:'';})()");
  ok((prow || '').indexOf('元/500g') >= 0 && (prow || '').indexOf('¥18') >= 0, '单价列表显示计价单位与价格：' + prow);
  // 无效输入
  await setInput('#priceName', '白糖'); await setInput('#priceValue', '0');
  await click('#pricePanel [data-act="price-add"]', 280);
  ok((await toast()).indexOf('请输入大于 0 的单价') >= 0 && await ev("window.__recipeApp.repo.ingredientPrices().length") === 2, '单价 <= 0 被拒绝且不写入');

  // 食谱卡片成本
  await tab('recipe');
  var cardMeta = await txt('#recipeBody .dish .meta');
  ok(cardMeta.indexOf('约 ¥5.70') >= 0, '食谱卡片显示单份成本约 ¥5.70：' + cardMeta.slice(0, 80), cardMeta);
  ok((await txt('#shopCost')).indexOf('待买估算 ¥5.70') >= 0, '采购清单显示待买估算 ¥5.70：' + await txt('#shopCost'));

  // 统计页成本面板
  await tab('stats');
  ok(await ev("!!document.querySelector('#costPanel')") === true, '统计页有「今日成本估算」面板');
  ok((await txt('#costPanel .cost-num')) === '¥5.70', '统计页今日成本 ¥5.70：' + await txt('#costPanel .cost-num'));
  ok((await txt('#costPanel .cost-sub')).indexOf('2 / 6 种食材已填单价') >= 0, '成本面板显示单价覆盖进度：' + await txt('#costPanel .cost-sub'));
  ok((await txt('#costPanel .cost-list')).indexOf('红烧肉') >= 0, '成本面板列出最贵菜品（红烧肉）');

  // 移除单价
  await tab('manage');
  await click('#pricePanel [data-act="price-remove"][data-name="生抽"]', 320);
  ok((await toast()).indexOf('已移除单价') >= 0 && await ev("window.__recipeApp.repo.ingredientPrices().length") === 1, '可移除已保存的单价');
  await tab('stats');
  ok((await txt('#costPanel .cost-num')) === '¥5.40', '移除生抽后成本更新为 ¥5.40：' + await txt('#costPanel .cost-num'));

  /* ============================================================
   * 2. 文字 / 小票识餐
   * ============================================================ */
  console.log('\n▸ 文字 / 小票识餐');
  await reset();
  ok(await ev("!!document.querySelector('#recipeBody [data-act=open-recognize]')") === true, '食谱页有「🍽️ 识餐」入口');
  await click('#recipeBody [data-act="open-recognize"]', 360);
  ok((await sheetCls()).indexOf('recog-sheet') >= 0 && (await sheetTitle()).indexOf('识餐') >= 0, '打开识餐弹层（recog-sheet）：' + await sheetTitle());
  ok(await ev("!!document.querySelector('#recogText') && !!document.querySelector('#recogPhoto') && !!document.querySelector('#recogOcrBtn') && document.querySelector('#recogOcrBtn').disabled===true") === true, '识餐弹层有文本输入、照片选择与默认禁用的照片识别按钮');
  await click('#sheet [data-act="recog-parse"]', 260);
  ok((await toast()).indexOf('请先输入或粘贴') >= 0, '空文本识别给出提示');
  await setInput('#recogText', '1. 红烧肉x2 28元\n宫保鸡丁 1份\n番茄炒蛋\n可乐鸡翅 ￥12\n合计 56元');
  await click('#sheet [data-act="recog-parse"]', 320);
  ok(await ev("document.querySelectorAll('#recogResult .recog-item').length") === 4, '识别出 4 道菜');
  var recogHead = await txt('#recogResult .group-label');
  ok(recogHead.indexOf('匹配到 4 道菜（共 5 份）') >= 0, '识别结果汇总 4 道菜共 5 份：' + recogHead);
  var hsrRow = await ev("(function(){var rows=[].slice.call(document.querySelectorAll('#recogResult .recog-item'));var r=rows.filter(function(x){return x.textContent.indexOf('红烧肉')>=0;})[0];return r?r.textContent:'';})()");
  ok((hsrRow || '').indexOf('×2') >= 0 && (hsrRow || '').indexOf('1360 kcal') >= 0, '红烧肉显示 ×2 份与 1360 kcal', hsrRow);
  await click('#sheet [data-act="recog-remove"][data-id="hongshaorou"]', 260);
  ok(await ev("document.querySelectorAll('#recogResult .recog-item').length") === 3, '可移除识别结果里的菜');
  await click('#sheet [data-act="recog-meal"][data-meal="DINNER"]', 250);
  ok(await ev("window.__recipeApp.recogState.meal") === 'DINNER', '可切换记入餐次为晚餐');
  ok((await txt('#recogResult [data-act="recog-add"]')).indexOf('记入晚餐（3 道）') >= 0, '记入按钮随餐次与菜数更新：' + await txt('#recogResult [data-act="recog-add"]'));
  var beforeDinner = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ").filter(function(e){return e.mealType==='DINNER';}).length");
  await click('#recogResult [data-act="recog-add"]', 450);
  ok((await toast()).indexOf('已记入 3 道菜') >= 0 && (await toast()).indexOf('晚餐') >= 0, '识别结果一键记入晚餐：' + await toast());
  ok(await ev("document.querySelector('#sheetBackdrop').classList.contains('open')") === false, '记入后自动关闭弹层');
  var dinnerAfter = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ").filter(function(e){return e.mealType==='DINNER';})");
  ok(dinnerAfter.length === beforeDinner + 3 && dinnerAfter.some(function (e) { return e.dishId === 'gongbaojiding' && e.servings === 1; }), '3 道识别菜品已写入当天晚餐记录', dinnerAfter);
  // 未知菜提示
  await click('#recipeBody [data-act="open-recognize"]', 360);
  await setInput('#recogText', '神秘料理、红烧肉');
  await click('#sheet [data-act="recog-parse"]', 320);
  ok((await txt('#recogResult .recog-unmatched')).indexOf('神秘料理') >= 0 && await ev("document.querySelectorAll('#recogResult .recog-item').length") === 1, '未匹配文字单独提示，只记入匹配到的菜');
  await closeSheet();

  /* ============================================================
   * 3. 营养趋势图（7 / 30 天）
   * ============================================================ */
  console.log('\n▸ 营养趋势图');
  await reset();
  await tab('stats');
  ok(await ev("!!document.querySelector('#trendPanel')") === true, '统计页有「营养趋势」面板');
  ok(await ev("document.querySelectorAll('#trendMetrics .glass-btn').length") === 4, '趋势图提供 4 个指标（蛋白 / 纤维 / 钠 / 热量）');
  ok((await txt('#trendMetrics .glass-btn.on')).indexOf('蛋白质') >= 0, '默认指标为蛋白质');
  ok(await ev("!!document.querySelector('#trendPanel svg.trend-svg')") === true, '示例数据下渲染折线图 SVG');
  ok(await ev("document.querySelectorAll('#trendPanel svg.trend-svg circle').length") >= 7, '7 天示例数据绘制 ≥7 个记录点');
  ok((await txt('#trendPanel .trend-sum')).indexOf('有记录 7 天') >= 0, '趋势汇总显示有记录 7 天：' + await txt('#trendPanel .trend-sum'));
  await click('#trendPanel [data-act="trend-metric"][data-metric="fiber"]', 300);
  ok(await ev("window.__recipeApp.trendState.metric") === 'fiber' && (await txt('#trendMetrics .glass-btn.on')).indexOf('膳食纤维') >= 0, '可切换指标到膳食纤维');
  ok((await txt('#trendPanel .hint')).indexOf('每日膳食纤维摄入') >= 0, '趋势说明随指标更新');
  await click('#trendPanel [data-act="trend-metric"][data-metric="sodium"]', 280);
  ok((await txt('#trendPanel .hint')).indexOf('虚线为上限') >= 0 && await ev("!!document.querySelector('#trendPanel svg line[stroke-dasharray]')") === true, '钠指标显示上限虚线');
  await click('#trendPanel [data-act="trend-range"][data-range="30"]', 300);
  ok(await ev("window.__recipeApp.trendState.range") === 30 && (await txt('#trendRange button.on')).indexOf('30 天') >= 0, '可切换 30 天范围');
  ok((await txt('#trendPanel .hint')).indexOf('近 30 天') >= 0 && (await txt('#trendPanel .trend-sum')).indexOf('有记录 7 天') >= 0, '30 天范围下仍统计 7 个有记录日');
  await click('#trendPanel [data-act="trend-range"][data-range="7"]', 260);
  ok(await ev("window.__recipeApp.trendState.range") === 7, '可切回 7 天范围');
  // 无记录日期：仍显示空态趋势面板
  await ev("(function(){var a=window.__recipeApp;a.state.date='2020-01-01';a.renderAll();return true;})()");
  ok(await ev("!!document.querySelector('#trendPanel .ws-empty') && !!document.querySelector('#weightPanel') && !!document.querySelector('#healthPanel')") === true, '无记录日期仍显示趋势空态、体重与健康面板');
  await ev("(function(){var a=window.__recipeApp;a.state.date=" + JSON.stringify(TODAY) + ";a.renderAll();return true;})()");

  /* ============================================================
   * 4. 健康数据同步
   * ============================================================ */
  console.log('\n▸ 健康数据同步');
  await reset();
  await tab('stats');
  ok(await ev("!!document.querySelector('#healthPanel')") === true, '统计页有「健康数据同步」面板');
  ok((await txt('#healthPanel [data-act="health-toggle"]')).indexOf('健康同步：关') >= 0, '默认未开启健康同步');
  await click('#healthPanel [data-act="health-toggle"]', 300);
  ok(await ev("window.__recipeApp.repo.healthEnabled()") === true && (await toast()).indexOf('已开启健康数据同步') >= 0, '可开启健康数据同步');
  await click('#healthPanel [data-act="health-sync"]', 360);
  ok((await sheetCls()).indexOf('health-sheet') >= 0 && (await sheetTitle()).indexOf('同步健康数据') >= 0, '打开同步健康数据弹层（health-sheet）');
  await click('#sheet [data-act="health-save"]', 280);
  ok((await toast()).indexOf('请至少填写步数或活动消耗') >= 0 && (await sheetCls()).indexOf('health-sheet') >= 0, '步数与活动消耗都为空时给出提示且不关闭弹层');
  await setInput('#hc-steps', '8000'); await setInput('#hc-active', '320'); await setInput('#hc-weight', '62.5');
  await click('#sheet [data-act="health-save"]', 420);
  ok((await toast()).indexOf('已同步') >= 0 && (await toast()).indexOf('62.5 kg') >= 0, '保存同步提示包含步数 / 活动消耗 / 体重：' + await toast());
  var hday = await ev("window.__recipeApp.repo.healthDay(" + JSON.stringify(TODAY) + ")");
  ok(hday && hday.steps === 8000 && hday.activeKcal === 320, '健康数据按日期保存', hday);
  ok(await ev("(function(){var w=window.__recipeApp.repo.latestWeight();return w&&w.weight===62.5&&w.date===" + JSON.stringify(TODAY) + ";})()") === true, '同步时填写的体重记入体重记录');
  ok(await ev("window.__recipeApp.repo.effectiveCalorieTarget(" + JSON.stringify(TODAY) + ")") === 2320, '当天建议摄入 = 基础目标 + 活动消耗（2320）');
  ok((await txt('#healthPanel')).indexOf('8000 步') >= 0 && (await txt('#healthPanel')).indexOf('320 kcal') >= 0 && await ev("!!document.querySelector('#healthPanel svg[data-icon=footprints]') && !!document.querySelector('#healthPanel svg[data-icon=flame]')") === true, '健康面板显示步数与活动消耗（脚印 / 火焰 SVG 图标）');
  ok((await txt('#healthPanel .health-eff')).indexOf('2320 kcal') >= 0 && (await txt('#healthPanel .health-eff')).indexOf('2000 + 活动 320') >= 0, '健康面板显示建议摄入计算式：' + await txt('#healthPanel .health-eff'));
  ok((await txt('#statsBody .hero .hint')).indexOf('2320 kcal') >= 0, '统计页热量目标联动活动消耗：' + (await txt('#statsBody .hero .hint')).slice(0, 70));
  ok((await txt('#weightPanel .wt-num')) === '62.5', '体重面板同步显示最新体重 62.5');
  await click('#healthPanel [data-act="health-toggle"]', 300);
  ok(await ev("window.__recipeApp.repo.healthEnabled()") === false && await ev("window.__recipeApp.repo.effectiveCalorieTarget(" + JSON.stringify(TODAY) + ")") === 2000, '关闭同步后建议摄入恢复为基础目标');
  ok((await txt('#healthPanel .health-eff')).indexOf('当前未开启') >= 0, '关闭同步后显示未开启说明');

  /* ============================================================
   * 5. 备份提醒
   * ============================================================ */
  console.log('\n▸ 备份提醒与上次导出时间');
  await reset();
  await tab('manage');
  ok(await ev("!!document.querySelector('#backupBanner')") === true, '从未导出时管理页顶部出现备份提醒');
  ok((await txt('#backupBanner')).indexOf('还没有导出过备份') >= 0, '备份提醒提示从未导出');
  await tab('settings');
  ok(await ev("!!document.querySelector('#backupSettings')") === true, '设置页备份面板存在');
  ok((await txt('#backupSettings')).indexOf('还没有导出过备份') >= 0, '设置页显示尚未导出');
  ok((await txt('#backupSettings [data-act="backup-remind-toggle"]')).indexOf('备份提醒：开') >= 0, '备份提醒默认开启');
  await click('#backupSettings [data-act="export"]', 360);
  ok((await sheetTitle()).indexOf('导出数据') >= 0, '备份面板可打开导出弹层');
  await click('#sheet [data-act="copy-export"]', 520);
  ok((await toast()).indexOf('备份文本已复制') >= 0, '复制备份文本成功提示');
  ok(await ev("window.__recipeApp.repo.backupDaysSince(" + JSON.stringify(TODAY) + ")") === 0, '导出后记录当日为上次备份时间');
  await closeSheet();
  ok((await txt('#backupSettings')).indexOf('上次导出：今天') >= 0, '设置页显示上次导出：今天');
  await tab('manage');
  ok(await ev("!document.querySelector('#backupBanner')") === true, '近期已备份后不再显示提醒');
  // 模拟超过 7 天未备份
  await ev("(function(){var a=window.__recipeApp;a.repo.storage.setItem('_backup_meta',JSON.stringify({lastExportAt:new Date(" + JSON.stringify(shiftNode(TODAY, -10)) + " + 'T08:00:00').toISOString()}));a.renderAll();return true;})()");
  await tab('settings');
  ok((await txt('#backupSettings')).indexOf('上次导出：10 天前') >= 0, '设置页显示上次导出：10 天前');
  await tab('manage');
  ok(await ev("!!document.querySelector('#backupBanner')") === true && (await txt('#backupBanner')).indexOf('距上次导出已 10 天') >= 0, '超过 7 天未导出重新出现提醒：' + await txt('#backupBanner'));
  await tab('settings');
  await click('#backupSettings [data-act="backup-remind-toggle"]', 300);
  ok(await ev("window.__recipeApp.repo.backupRemindEnabled()") === false && (await toast()).indexOf('已关闭备份提醒') >= 0, '可关闭备份提醒');
  await tab('manage');
  ok(await ev("!document.querySelector('#backupBanner')") === true, '关闭提醒后不再显示备份横幅');

  /* ============================================================
   * 6. 常买食材模板与批量补货
   * ============================================================ */
  console.log('\n▸ 常买食材模板与批量补货');
  await reset();
  await ev("(function(){var a=window.__recipeApp;a.repo.addPantryItem({name:'鸡蛋',amount:5,unit:'个'});a.renderAll();return true;})()");
  await tab('manage');
  ok(await ev("!!document.querySelector('#pantryPanel [data-act=pantry-template-open]')") === true, '冰箱库存面板有「📦 常买一键补齐」入口');
  await click('#pantryPanel [data-act="pantry-template-open"]', 360);
  ok((await sheetCls()).indexOf('template-sheet') >= 0 && (await sheetTitle()).indexOf('常买食材') >= 0, '打开常买食材弹层（template-sheet）');
  ok(await ev("document.querySelectorAll('#sheet .tpl-item').length") === 12 && await ev("document.querySelectorAll('#sheet .tpl-item.on').length") === 12, '模板包含 12 种常买食材且默认全选');
  ok(await ev("(function(){var rows=[].slice.call(document.querySelectorAll('#sheet .tpl-item'));var r=rows.filter(function(x){return x.textContent.indexOf('鸡蛋')>=0;})[0];return r&&r.classList.contains('have')&&r.textContent.indexOf('已有')>=0;})()") === true, '已有食材在模板里标「已有」');
  await click('#sheet [data-act="tpl-none"]', 280);
  ok(await ev("document.querySelectorAll('#sheet .tpl-item.on').length") === 0, '可一键全不选');
  await click('#sheet [data-act="tpl-restock"]', 280);
  ok((await toast()).indexOf('请先勾选要补齐的食材') >= 0 && (await sheetCls()).indexOf('template-sheet') >= 0, '未勾选时提示且不关闭弹层');
  await click('#sheet [data-act="tpl-toggle"][data-name="鸡蛋"]', 240);
  await click('#sheet [data-act="tpl-toggle"][data-name="牛奶"]', 240);
  await click('#sheet [data-act="tpl-restock"]', 450);
  ok((await toast()).indexOf('已补齐 1 项到冰箱库存') >= 0 && (await toast()).indexOf('1 项已有，未覆盖') >= 0, '只补缺失项并提示跳过已有：' + await toast());
  var pEgg = await ev("(function(){var r=window.__recipeApp.repo;return {egg:r.pantry().filter(function(p){return p.name==='鸡蛋';})[0],milk:r.pantry().filter(function(p){return p.name==='牛奶';})[0],n:r.pantry().length};})()");
  ok(pEgg.egg && pEgg.egg.amount === 5, '已有鸡蛋数量 5 未被覆盖', pEgg.egg);
  ok(pEgg.milk && pEgg.milk.amount === 2 && pEgg.milk.unit === '盒' && pEgg.milk.expire === shiftNode(TODAY, 7), '缺失的牛奶按模板补齐为 2 盒并写入 7 天保质期', pEgg.milk);
  // 全部补齐
  await click('#pantryPanel [data-act="pantry-template-open"]', 360);
  ok(await ev("document.querySelectorAll('#sheet .tpl-item.have').length") === 2, '再次打开模板显示 2 项已有');
  await click('#sheet [data-act="tpl-all"]', 260);
  await click('#sheet [data-act="tpl-restock"]', 450);
  ok((await toast()).indexOf('已补齐 10 项到冰箱库存') >= 0 && (await toast()).indexOf('2 项已有') >= 0, '全选补齐剩余 10 项：' + await toast());
  ok(await ev("window.__recipeApp.repo.pantry().length") === 12, '补齐后冰箱库存共 12 项');
  var tplExp = await ev("window.__recipeApp.repo.pantry().filter(function(p){return p.name==='大米';})[0]");
  ok(tplExp && tplExp.amount === 2000 && tplExp.unit === 'g' && tplExp.expire === shiftNode(TODAY, 180), '批量补齐同时写入保质期（大米 180 天）', tplExp);

  /* ============================================================
   * 7. 采购清单到家入库
   * ============================================================ */
  console.log('\n▸ 采购清单到家入库');
  await reset();
  await ev("(function(){var a=window.__recipeApp;a.repo.clearAll();a.repo.addDish(" + JSON.stringify(TODAY) + ",'hongshaorou',1,'LUNCH');a.repo.addPantryItem({name:'姜',amount:0,unit:'g'});a.state.date=" + JSON.stringify(TODAY) + ";a.renderAll();return true;})()");
  await tab('recipe');
  ok(await ev("document.querySelectorAll('#recipeBody .ing-row.have').length") === 1, '已有食材（姜）在采购清单中标「已有」');
  await click('#recipeBody [data-act="shop-all"]', 320);
  ok(await ev("window.__recipeApp.repo.shoppingChecked(" + JSON.stringify(TODAY) + ").length") === 5, '全部勾选后 5 项待买食材标记已备');
  ok(await ev("!!document.querySelector('#recipeBody [data-act=shop-to-pantry]')") === true, '勾选后出现「📥 已买入库」按钮');
  await click('#recipeBody [data-act="shop-to-pantry"]', 360);
  ok((await sheetTitle()).indexOf('已买入库') >= 0, '打开入库确认弹层');
  var invMsg = await txt('#sheet .confirm-msg');
  ok(invMsg.indexOf('已勾选的 5 项食材') >= 0 && invMsg.indexOf('五花肉 150g') >= 0 && invMsg.indexOf('姜') < 0, '入库确认只包含待买的 5 项：' + invMsg, invMsg);
  await confirmYes();
  ok((await toast()).indexOf('已将 5 项食材入库到冰箱库存') >= 0, '入库完成提示：' + await toast());
  var afterInv = await ev("(function(){var p=window.__recipeApp.repo.pantry();var m={};p.forEach(function(x){m[x.name]=x;});return {n:p.length, pork:m['五花肉'], soy:m['生抽'], lao:m['老抽'], egg:m['姜'], checked:window.__recipeApp.repo.shoppingChecked(" + JSON.stringify(TODAY) + ").length};})()");
  ok(afterInv.n === 6 && afterInv.pork && afterInv.pork.amount === 150 && afterInv.pork.unit === 'g', '五花肉 150g 入库且保留原有姜（共 6 项）', afterInv);
  ok(afterInv.pork && afterInv.pork.expire === shiftNode(TODAY, 3), '入库时按常买模板写入保质期（五花肉 3 天）', afterInv.pork);
  ok(afterInv.soy && afterInv.soy.expire === shiftNode(TODAY, 365), '生抽按模板写入 365 天保质期', afterInv.soy);
  ok(afterInv.lao && !afterInv.lao.expire, '不在模板里的食材不写保质期', afterInv.lao);
  ok(afterInv.checked === 0, '入库后清除已勾选标记');
  ok(await ev("document.querySelectorAll('#recipeBody .ing-row.have').length") === 6 && await ev("!document.querySelector('#recipeBody [data-act=shop-to-pantry]')") === true, '入库后清单全部显示「已有」且入库按钮消失');

  /* ============================================================
   * 8. 家庭共享（分享码带清单 / 库存 + 二维码 + 导入合并）
   * ============================================================ */
  console.log('\n▸ 家庭共享：分享码带采购清单 / 库存 / 二维码');
  await ev("(function(){var a=window.__recipeApp;a.repo.addDish(" + JSON.stringify(TODAY) + ",'gongbaojiding',1,'DINNER');a.renderAll();return true;})()");
  var expNeed = await ev("(function(){var a=window.__recipeApp,C=window.RecipeCore;var cat=a.repo.dishCatalog();var es=a.repo.getDay(a.state.date);var ing=C.aggregatedIngredients(es,cat);var p=a.repo.pantry();return ing.filter(function(x){return !C.pantryCovers(p,x.name,x.amount,x.unit);}).length;})()");
  var expPantry = await ev("window.__recipeApp.repo.pantry().length");
  ok(expNeed > 0 && expPantry === 6, '测试数据准备：待买 ' + expNeed + ' 项、库存 ' + expPantry + ' 项');
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-gen"]', 400);
  ok((await txt('#sheet .hint')).indexOf('自定义菜 0 道、菜单计划 0 天') >= 0 && (await txt('#sheet .hint')).indexOf('待买清单') < 0, '默认分享码只含自定义菜与菜单计划');
  ok(await ev("!!document.querySelector('#sheet [data-act=share-opt][data-opt=shopping]') && !!document.querySelector('#sheet [data-act=share-opt][data-opt=pantry]')") === true, '分享码弹层提供「带上待买清单 / 带上冰箱库存」选项');
  var baseCode = await ev("document.querySelector('#shareCodeOut').value");
  ok(await ev("!!document.querySelector('#sheet .qr-wrap img')") === true && (await ev("document.querySelector('#sheet .qr-wrap img').getAttribute('src')||''")).indexOf('data:image') === 0, '内容不长时生成二维码图片');
  ok(!!C.decodeShareCode(baseCode) && C.decodeShareCode(baseCode).shopping === undefined, '默认分享码不含清单字段');
  await click('#sheet [data-act="share-opt"][data-opt="shopping"]', 320);
  ok((await txt('#sheet .hint')).indexOf('待买清单 ' + expNeed + ' 项') >= 0, '勾选带上待买清单后说明更新：' + (await txt('#sheet .hint')).slice(0, 80));
  await click('#sheet [data-act="share-opt"][data-opt="pantry"]', 320);
  var hintFull = await txt('#sheet .hint');
  ok(hintFull.indexOf('冰箱库存 ' + expPantry + ' 项') >= 0 && hintFull.indexOf('待买清单 ' + expNeed + ' 项') >= 0, '勾选带上冰箱库存后说明更新：' + hintFull.slice(0, 100));
  var fullCode = await ev("document.querySelector('#shareCodeOut').value");
  var decodedFull = C.decodeShareCode(fullCode);
  ok(!!decodedFull && decodedFull.shopping && decodedFull.shopping.length === expNeed && decodedFull.pantry && decodedFull.pantry.length === expPantry, '分享码可解码出待买清单与冰箱库存', decodedFull && { s: decodedFull.shopping && decodedFull.shopping.length, p: decodedFull.pantry && decodedFull.pantry.length });
  ok(await ev("document.querySelectorAll('#sheet [data-act=share-opt].on').length") === 2, '两个选项按钮均显示选中态');
  await click('#sheet [data-act="share-code-copy"]', 450);
  ok((await toast()).indexOf('分享码已复制') >= 0, '复制带清单的分享码');

  // 新设备导入
  await reset();
  await tab('manage');
  ok(await ev("!document.querySelector('#familyListPanel')") === true, '没有家人清单时不显示该面板');
  await click('#shareCodePanel [data-act="share-code-import"]', 380);
  ok(await ev("!!document.querySelector('#shareCodeIn') && !!document.querySelector('#shareQrFile')") === true, '导入分享码弹层提供粘贴框与二维码图片选择');
  await setInput('#shareCodeIn', fullCode);
  await click('#sheet [data-act="share-code-do-import"]', 380);
  var famMsg = await txt('#sheet .confirm-msg');
  ok(famMsg.indexOf('将导入 0 道自定义菜和 0 天菜单计划') >= 0 && famMsg.indexOf(expNeed + ' 项采购清单') >= 0 && famMsg.indexOf(expPantry + ' 项冰箱库存') >= 0, '导入确认列出采购清单与库存数量：' + famMsg, famMsg);
  await confirmYes();
  ok((await toast()).indexOf('采购清单') >= 0 && (await toast()).indexOf('冰箱库存 ' + expPantry + ' 项') >= 0, '导入完成提示包含家人清单与库存：' + await toast());
  var fam1 = await ev("window.__recipeApp.repo.familyShopping()");
  ok(fam1 && fam1.length === expNeed && fam1.some(function (x) { return x.name === '鸡胸肉' || x.name === '花生米'; }), '导入后家人采购清单写入本机（' + (fam1 ? fam1.length : 0) + ' 项）', fam1 && fam1.slice(0, 3));
  ok(await ev("window.__recipeApp.repo.pantry().length") === expPantry, '导入后冰箱库存合并到空库存（' + expPantry + ' 项）');
  ok(await ev("!!document.querySelector('#familyListPanel')") === true && (await txt('#familyListPanel .panel-title')).indexOf('家人分享的采购清单 (' + expNeed + ')') >= 0, '管理页显示家人分享的采购清单面板');
  ok(await ev("document.querySelectorAll('#familyListPanel .shop-sec').length") >= 2, '家人清单也按超市分区展示');
  await click('#familyListPanel [data-act="family-copy"]', 420);
  ok((await toast()).indexOf('家人采购清单已复制') >= 0, '可复制家人采购清单文本');
  await click('#familyListPanel [data-act="family-to-pantry"]', 360);
  ok((await sheetTitle()).indexOf('全部入库到冰箱') >= 0 && (await txt('#sheet .confirm-msg')).indexOf(expNeed + ' 项食材') >= 0, '家人清单一键入库前二次确认');
  await confirmYes();
  ok((await toast()).indexOf('已入库 ' + expNeed + ' 项到冰箱库存') >= 0, '家人清单全部入库提示：' + await toast());
  ok(await ev("window.__recipeApp.repo.familyShopping().length") === 0 && await ev("!document.querySelector('#familyListPanel')") === true, '入库后家人清单清空、面板隐藏');
  var panAfterFam = await ev("window.__recipeApp.repo.pantry().length");
  ok(panAfterFam === expPantry + expNeed - 1, '入库后冰箱库存合并同名食材（生抽）= 原有 ' + expPantry + ' + 家人清单 ' + expNeed + ' - 1 = ' + panAfterFam, panAfterFam);
  var famToPan = await ev("(function(){var p=window.__recipeApp.repo.pantry();var m={};p.forEach(function(x){m[x.name]=x;});return {chicken:m['鸡胸肉'],peanut:m['花生米']};})()");
  ok(famToPan.chicken && famToPan.chicken.amount === 130 && famToPan.peanut && famToPan.peanut.amount === 25, '家人清单食材已按用量进入冰箱库存（鸡胸肉 130g、花生米 25g）', famToPan);

  // 再次导入同一份分享码：合并幂等，不翻倍
  await click('#shareCodePanel [data-act="share-code-import"]', 360);
  await setInput('#shareCodeIn', fullCode);
  await click('#sheet [data-act="share-code-do-import"]', 360);
  await confirmYes();
  ok((await toast()).indexOf('已导入') >= 0 && await ev("window.__recipeApp.repo.pantry().length") === panAfterFam, '重复导入同一份分享码不会翻倍库存');
  ok(await ev("window.__recipeApp.repo.familyShopping().length") === 0, '重复导入不会重复添加已入库的清单');

  /* ============================================================
   * 9. 桌面小组件与快捷方式
   * ============================================================ */
  console.log('\n▸ 桌面小组件与快捷方式');
  await reset();
  await tab('manage');
  ok(await ev("!!document.querySelector('#widgetPanel [data-act=widget-preview]')") === true, '管理页有「桌面小组件与快捷方式」入口');
  await click('#widgetPanel [data-act="widget-preview"]', 380);
  ok((await sheetCls()).indexOf('widget-sheet') >= 0 && (await sheetTitle()).indexOf('桌面小组件') >= 0, '打开桌面小组件弹层（widget-sheet）');
  ok(await ev("document.querySelectorAll('#sheet .wg-tabs .glass-btn').length") === 3, '小组件提供三种样式');
  ok(await ev("!!document.querySelector('#widgetPreview .wg-card.wg-nutrition')") === true, '默认展示「今日营养」小组件');
  var wgNut = await txt('#widgetPreview .wg-card');
  ok(wgNut.indexOf('今日营养') >= 0 && wgNut.indexOf('kcal') >= 0 && wgNut.indexOf('营养评分') >= 0, '今日营养小组件显示热量与营养评分：' + wgNut.slice(0, 70));
  await click('#sheet [data-act="widget-style"][data-style="shopping"]', 360);
  ok((await sheetCls()).indexOf('widget-sheet') >= 0 && await ev("!!document.querySelector('#widgetPreview .wg-card.wg-shopping')") === true, '可切换「待买清单」小组件');
  ok(await ev("window.__recipeApp.repo.widgetConfig().style") === 'shopping', '小组件样式写入配置');
  var wgShop = await txt('#widgetPreview .wg-card');
  ok(wgShop.indexOf('今日待买') >= 0 && /\d+ 项/.test(wgShop) && wgShop.indexOf('今日') >= 0, '待买清单小组件显示待买数量与食材：' + wgShop.slice(0, 70));
  await click('#sheet [data-act="widget-style"][data-style="quick"]', 360);
  ok(await ev("!!document.querySelector('#widgetPreview .wg-card.wg-quick') && document.querySelectorAll('#widgetPreview .wg-qrow').length>=1") === true, '可切换「常吃一键记」小组件');
  var quickId = await ev("document.querySelector('#widgetPreview [data-act=widget-quick-add]').getAttribute('data-id')");
  var lunchBefore = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ").filter(function(e){return e.mealType==='LUNCH'&&e.dishId===" + JSON.stringify(quickId) + ";}).reduce(function(s,e){return s+e.servings;},0)");
  await click('#widgetPreview [data-act="widget-quick-add"]', 420);
  var lunchAfter = await ev("window.__recipeApp.repo.getDay(" + JSON.stringify(TODAY) + ").filter(function(e){return e.mealType==='LUNCH'&&e.dishId===" + JSON.stringify(quickId) + ";}).reduce(function(s,e){return s+e.servings;},0)");
  ok(lunchAfter === lunchBefore + 1 && (await toast()).indexOf('已记入今天午餐') >= 0, '常吃一键记：点一下给今天午餐 +1 份（' + lunchBefore + ' → ' + lunchAfter + '）：' + await toast());
  ok(await ev("!!document.querySelector('#widgetPreview .wg-card.wg-quick') && !!document.querySelector('#sheetBackdrop.open')") === true, '一键记后小组件预览保持打开并刷新');
  await closeSheet();

  /* ============================================================
   * 10. 新弹层 × 3 视口 × 4 主题 一屏检查
   * ============================================================ */
  var VIEWS = [[430, 900], [430, 740], [430, 667]];
  var THEMES = ['glass', 'memphis', 'korean', 'cute'];
  for (var vi = 0; vi < VIEWS.length; vi++) {
    for (var ti = 0; ti < THEMES.length; ti++) {
      var w = VIEWS[vi][0], h = VIEWS[vi][1], th = THEMES[ti];
      console.log('\n▸ 新弹层一屏检查 · ' + w + '×' + h + ' · ' + th);
      await resetView(w, h);
      await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th) + ', true)'); await sleep(350);
      ok(await ev("document.documentElement.scrollWidth-window.innerWidth") <= 1, th + ' · 首页无横向溢出');

      // 识餐（打开 + 识别结果）
      await click('#recipeBody [data-act="open-recognize"]', 340);
      await checkSheet(th + ' · 识餐弹层', { noBodyScroll: true });
      await setInput('#recogText', '红烧肉x2、宫保鸡丁 1份、番茄炒蛋');
      await click('#sheet [data-act="recog-parse"]', 340);
      await checkSheet(th + ' · 识餐识别结果', { noBodyScroll: true });
      await closeSheet();

      // 统计页：趋势 / 体重 / 健康
      await tab('stats');
      ok(await ev("!!document.querySelector('#trendPanel') && !!document.querySelector('#weightPanel') && !!document.querySelector('#healthPanel')") === true, th + ' · 统计页趋势 / 体重 / 健康面板齐全');
      ok(await ev("document.documentElement.scrollWidth-window.innerWidth") <= 1, th + ' · 统计页无横向溢出');
      await click('#healthPanel [data-act="health-sync"]', 340);
      await checkSheet(th + ' · 同步健康数据', { noBodyScroll: true });
      await closeSheet();

      // 管理页：面板齐全 / 小组件 / 常买模板
      await tab('manage');
      ok(await ev("!!document.querySelector('#pricePanel')&&!!document.querySelector('#widgetPanel')&&!!document.querySelector('#backupBanner')") === true, th + ' · 管理页价格 / 小组件 / 备份提醒面板齐全');
      ok(await ev("document.documentElement.scrollWidth-window.innerWidth") <= 1, th + ' · 管理页无横向溢出');
      await click('#widgetPanel [data-act="widget-preview"]', 340);
      await checkSheet(th + ' · 桌面小组件', { noBodyScroll: true });
      await closeSheet();
      await click('#pantryPanel [data-act="pantry-template-open"]', 340);
      await checkSheet(th + ' · 常买食材', { noBodyScroll: true });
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
