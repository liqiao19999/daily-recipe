/* v0.0.0.07 补充修订验收：所有弹层一屏显示（版本号保持 v0.0.0.07 不变）
 *   1) 版本未变：VERSION / 页面标题 / 核心 APP_VERSION 仍为 v0.0.0.07
 *   2) 弹层骨架：openSheet 统一产出 .sheet-head + .sheet-body，外框固定不滚动
 *   3) 多视口（430×900 / 430×740 / 430×667）逐个打开全部 20 个弹层：
 *      外框完整落在视口内、无越界、无整层滚动、标题与关闭按钮可见、无横向溢出
 *   4) 长列表只在内部滚动：记一餐 pick-list / 按周汇总 week-list / 食材营养库 / 菜谱明细 / 菜谱食材行
 *   5) 四套主题下关键弹层同样一屏显示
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

console.log('\n▸ 版本与静态检查（版本号保持不变）');
ok(fs.readFileSync('VERSION', 'utf8').trim() === '0.0.0.07', 'VERSION 保持 0.0.0.07');
ok(C.APP_VERSION === 'v0.0.0.07', '核心 APP_VERSION 保持 v0.0.0.07', C.APP_VERSION);
var htmlSrc = fs.readFileSync('preview-v0.0.0.07.html', 'utf8');
ok(htmlSrc.indexOf('每日食谱 v0.0.0.07') >= 0, '构建产物标题版本为 v0.0.0.07');
ok(htmlSrc.indexOf('class="sheet-body"') >= 0 && htmlSrc.indexOf('.sheet-body{') >= 0, '弹层采用统一的 .sheet-body 滚动区结构');
ok(/\.sheet\{[^}]*max-height:92vh/.test(htmlSrc) && /\.sheet\{[^}]*overflow:hidden/.test(htmlSrc), '弹层外框最大 92vh 且不整层滚动');
['add-sheet', 'week-sheet', 'we-sheet', 'ing-sheet', 'dish-sheet', 'detail-sheet', 'editor-sheet', 'reco-sheet'].forEach(function (cls) {
  ok(htmlSrc.indexOf(cls) >= 0, '弹层布局类存在：' + cls);
});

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
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text };
    return r.result && r.result.result && r.result.result.value;
  }
  async function ready() {
    for (var k = 0; k < 30; k++) { if ((await ev('!!window.__recipeApp')) === true) return; await sleep(250); }
    throw new Error('页面未就绪');
  }

  await send('Runtime.enable');
  await send('Page.enable');

  var MEASURE = "(function(){var s=document.querySelector('#sheet');if(!s||!s.offsetParent||!document.querySelector('#sheetBackdrop').classList.contains('open'))return null;" +
    "var r=s.getBoundingClientRect();var b=s.querySelector('.sheet-body');var hd=s.querySelector('.sheet-head');" +
    "var cl=s.querySelector('.sheet-close');var cr=cl?cl.getBoundingClientRect():null;var hr=hd?hd.getBoundingClientRect():null;" +
    "var scrollEls=[];[].slice.call(s.querySelectorAll('.sheet-body, .sheet-body *')).forEach(function(el){" +
    "if(el.scrollHeight-el.clientHeight>2){var cs=getComputedStyle(el);if(cs.overflowY==='auto'||cs.overflowY==='scroll'){scrollEls.push((el.id||el.className||el.tagName)+':'+(el.scrollHeight-el.clientHeight));}}});" +
    "return {title:(s.querySelector('.st')||{}).textContent,top:Math.round(r.top*10)/10,bottom:Math.round(r.bottom*10)/10,left:Math.round(r.left*10)/10,right:Math.round(r.right*10)/10," +
    "h:Math.round(r.height),vh:window.innerHeight,vw:window.innerWidth,outerOver:s.scrollHeight-s.clientHeight,bodyOver:b?b.scrollHeight-b.clientHeight:0," +
    "headTop:hr?Math.round(hr.top):-1,headBottom:hr?Math.round(hr.bottom):-1,closeBottom:cr?Math.round(cr.bottom):-1,closeTop:cr?Math.round(cr.top):-1," +
    "hOver:s.scrollWidth-s.clientWidth,docHOver:document.documentElement.scrollWidth-window.innerWidth,scrollEls:scrollEls,"+
    "boxes:[].slice.call(s.querySelectorAll(\x27.pick-list,.week-list,.we-list,.ing-lib-list,#dishIngList,#ingList\x27)).map(function(el){var cs=getComputedStyle(el);return {id:el.id||el.className,over:el.scrollHeight-el.clientHeight,oy:cs.overflowY};})};})()";

  async function check(label, opts) {
    opts = opts || {};
    await sleep(120);
    var m = await ev(MEASURE);
    if (!m) { ok(false, label + '：弹层已打开', m); return null; }
    ok(m.top >= 0 && m.left >= 0 && m.right <= m.vw + 0.5 && m.bottom <= m.vh + 0.5,
      label + '：外框完整落在视口内（top ' + m.top + ' / bottom ' + m.bottom + ' / vh ' + m.vh + '）', m);
    ok(m.outerOver <= 1, label + '：整层无需滚动（内容由内部区域承接）', { over: m.outerOver });
    ok(m.headTop >= 0 && m.closeTop >= 0 && m.closeBottom <= m.vh + 0.5,
      label + '：标题与关闭按钮始终在视口内', { headTop: m.headTop, closeTop: m.closeTop, closeBottom: m.closeBottom });
    ok(m.hOver <= 1 && m.docHOver <= 1, label + '：无横向溢出', { sheet: m.hOver, doc: m.docHOver });
    if (opts.noBodyScroll) ok(m.bodyOver <= 1, label + '：固定内容一屏显示完（无需内部滚动）', { bodyOver: m.bodyOver });
    if (opts.innerScroll) { var idMap = { 'pick-list': 'pickList', 'ing-lib-list': 'ingLibList' }; var want = idMap[opts.innerScroll] || opts.innerScroll; var box = (m.boxes || []).filter(function (b) { return String(b.id).indexOf(want) >= 0; })[0]; ok(box && (box.oy === 'auto' || box.oy === 'scroll'), label + '：长列表由内部容器滚动（' + opts.innerScroll + '）', box); }
    return m;
  }

  async function resetViewport(w, h) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
    await sleep(1200);
    await ev('localStorage.clear();location.reload()');
    await sleep(1300);
    await ready();
    await send('Page.bringToFront');
  }

  async function runAllSheets(w, h) {
    console.log('\n▸ 视口 ' + w + '×' + h + '：逐个打开全部弹层');
    await resetViewport(w, h);

    // 1 记一餐
    await ev("document.querySelector('[data-act=add]').click()"); await sleep(400);
    await check('记一餐', { innerScroll: 'pick-list' });
    var listH = await ev("(function(){var p=document.querySelector('#pickList');return p?p.clientHeight:0;})()");
    ok(listH >= 90, '记一餐菜品列表仍有可用高度（' + listH + 'px）', listH);
    // 2 今天吃什么
    await ev("document.querySelector('#sheet [data-act=what-eat]').click()"); await sleep(400);
    await check('今天吃什么', { innerScroll: 'we-list' });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 3 日期选择
    await ev("document.querySelector('[data-act=pick-date]').click()"); await sleep(400);
    await check('日期选择');
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 4 复制本餐
    await ev("document.querySelector('.copy-meal-btn').click()"); await sleep(400);
    await check('复制本餐', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 5 按周汇总
    await ev("document.querySelector('.summary-panel .shop-week').click()"); await sleep(400);
    await check('按周汇总', { innerScroll: 'week-list' });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 6 食材构成
    await ev("document.querySelector('[data-act=dish-detail]').click()"); await sleep(400);
    await check('食材构成', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 7 移动餐次
    await ev("document.querySelector('[data-act=move]').click()"); await sleep(350);
    await check('移动餐次', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);

    // 8 热量推荐
    await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(250);
    await ev("document.querySelector('[data-act=open-cal-reco]').click()"); await sleep(450);
    var reco = await check('热量推荐');
    if (reco) ok(reco.bodyOver <= 1 || h <= 667, '热量推荐在常见视口一屏显示完（溢出 ' + reco.bodyOver + 'px）', { bodyOver: reco.bodyOver });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 9 食材营养库（管理页内）
    await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(220);
    await ev("document.querySelector('#ingNutriPanel [data-act=ing-lib]').click()"); await sleep(450);
    await check('食材营养库', { innerScroll: 'ing-lib-list' });
    // 10 编辑食材
    await ev("document.querySelector('#ingLibList [data-act=ing-edit]').click()"); await sleep(400);
    await check('编辑食材', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 11 新增食材
    await ev("document.querySelector('#ingNutriPanel [data-act=ing-lib]').click()"); await sleep(400);
    await ev("document.querySelector('#sheet [data-act=ing-add]').click()"); await sleep(400);
    await check('新增食材', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 12 导入食材营养
    await ev("document.querySelector('#ingNutriPanel [data-act=ing-import]').click()"); await sleep(400);
    await check('导入食材营养', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 13 导出食材营养
    await ev("document.querySelector('#ingNutriPanel [data-act=ing-lib]').click()"); await sleep(400);
    await ev("document.querySelector('#sheet [data-act=ing-export]').click()"); await sleep(400);
    await check('导出食材营养', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);

    // 14 菜谱明细管理
    await ev("document.querySelector('#dishManagePanel [data-act=dish-lib]').click()"); await sleep(450);
    await check('菜谱明细管理', { innerScroll: 'dishLibList' });
    // 15 编辑菜谱明细：再追加多行食材，确认仍一屏且只滚动食材区
    await ev("document.querySelector('#dishLibList [data-act=dish-edit]').click()"); await sleep(400);
    await check('编辑菜谱明细', { noBodyScroll: true });
    await ev("(function(){for(var i=0;i<10;i++)document.querySelector('[data-act=add-ing]').click();})()"); await sleep(250);
    var many = await ev(MEASURE);
    ok(many && many.bottom <= many.vh + 0.5 && many.outerOver <= 1 && many.scrollEls.some(function (x) { return x.indexOf('dishIngList') >= 0; }),
      '编辑菜谱明细：追加 10 行食材后仍一屏显示，仅食材区内部滚动', many);
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 16 新建自定义菜（同样追加多行食材）
    await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(250);
    await ev("document.querySelector('#dishManagePanel [data-act=new-custom]').click()"); await sleep(400);
    await check('新建自定义菜', { noBodyScroll: true });
    await ev("(function(){for(var i=0;i<10;i++)document.querySelector('[data-act=add-ing]').click();})()"); await sleep(250);
    var many2 = await ev(MEASURE);
    ok(many2 && many2.bottom <= many2.vh + 0.5 && many2.outerOver <= 1 && many2.scrollEls.some(function (x) { return x.indexOf('ingList') >= 0; }),
      '新建自定义菜：追加 10 行食材后仍一屏显示，仅食材区内部滚动', many2);
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);

    // 17 导出数据
    await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(250);
    await ev("document.querySelector('#page-settings [data-act=export]').click()"); await sleep(400);
    await check('导出数据', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 18 恢复或合并数据
    await ev("document.querySelector('#page-settings [data-act=import]').click()"); await sleep(400);
    await check('恢复或合并数据', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 19 加入共享房间
    await ev("document.querySelector('[data-act=share-join]').click()"); await sleep(400);
    await check('加入共享房间', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    // 20 确认弹窗
    await ev("document.querySelector('#page-settings [data-act=clear-all]').click()"); await sleep(400);
    await check('确认弹窗', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
  }

  await runAllSheets(430, 900);
  await runAllSheets(430, 740);
  await runAllSheets(430, 667);

  console.log('\n▸ 四主题下关键弹层同样一屏显示（430×900）');
  await resetViewport(430, 900);
  await ev("window.__recipeApp.repo.addPantryItem({name:'五花肉',amount:0});window.__recipeApp.repo.addPantryItem({name:'鸡蛋',amount:3,unit:'个'});window.__recipeApp.renderAll();");
  await sleep(250);
  var themes = ['glass', 'memphis', 'korean', 'cute'];
  for (var ti = 0; ti < themes.length; ti++) {
    var th = themes[ti];
    await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th) + ', true)'); await sleep(420);
    await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(200);
    await ev("document.querySelector('[data-act=add]').click()"); await sleep(560);
    var a = await check(th + ' · 记一餐', { innerScroll: 'pick-list' });
    if (a) ok(a.h >= a.vh * 0.7, th + ' · 记一餐充分占满一屏但不越界', { h: a.h, vh: a.vh });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    await ev("document.querySelector('.summary-panel .shop-week').click()"); await sleep(540);
    await check(th + ' · 按周汇总', { innerScroll: 'week-list' });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(220);
    await ev("document.querySelector('#page-settings [data-act=open-cal-reco]').click()"); await sleep(540);
    await check(th + ' · 热量推荐', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(220);
    await ev("document.querySelector('#ingNutriPanel [data-act=ing-lib]').click()"); await sleep(540);
    await check(th + ' · 食材营养库', { innerScroll: 'ing-lib-list' });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
    await ev("document.querySelector('#dishManagePanel [data-act=dish-lib]').click()"); await sleep(540);
    await check(th + ' · 菜谱明细管理', { innerScroll: 'dishLibList' });
    await ev("document.querySelector('#dishLibList [data-act=dish-edit]').click()"); await sleep(540);
    await check(th + ' · 编辑菜谱明细', { noBodyScroll: true });
    await ev("window.__recipeApp.closeSheet()"); await sleep(150);
  }
  await ev('window.__recipeApp.applyTheme("glass", true)'); await sleep(200);

  ok(errs.length === 0, '全程无未捕获 JS 异常', errs.slice(0, 3));
  console.log('\n' + '─'.repeat(28));
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  ws.close();
  process.exit(failN ? 1 : 0);
})().catch(function (e) { console.error('运行失败：', e); process.exit(1); });
