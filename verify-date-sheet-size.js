/*
 * 日期选择弹层「固定尺寸」验收：CDP 驱动无头 Edge
 * 前置：http://127.0.0.1:8733 已启动，Edge 已带 --remote-debugging-port=9223 启动
 * 断言：年/月/日三视图、不同月份（28/29/30/31 天）、切换年份后，弹层宽高与底边位置完全不变
 */
var WS_HOST = '127.0.0.1:9223';

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  var targets = await (await fetch('http://' + WS_HOST + '/json')).json();
  var page = targets.filter(function (t) { return t.type === 'page'; })[0];
  if (!page) throw new Error('没有可用的 page target');
  var ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });

  var seq = 0, pending = {};
  ws.onmessage = function (ev) {
    var msg = JSON.parse(ev.data);
    if (msg.id && pending[msg.id]) { pending[msg.id](msg); delete pending[msg.id]; }
  };
  function send(method, params) {
    return new Promise(function (res) {
      var id = ++seq; pending[id] = res;
      ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    });
  }
  async function evalJs(expr) {
    var r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) throw new Error('JS 异常: ' + expr + ' → ' + r.result.exceptionDetails.text);
    return r.result && r.result.result && r.result.result.value;
  }

  var pass = 0, fail = 0;
  function ok(cond, name, detail) {
    if (cond) { pass++; console.log('  ✓ ' + name); }
    else { fail++; console.error('  ✗ ' + name + (detail ? ' → ' + detail : '')); }
  }

  await send('Runtime.enable');
  await send('Page.enable');

  var MEASURE = '(function(){var s=document.querySelector("#sheet"),b=document.querySelector(".dp-body");' +
    'if(!s)return null;' +
    'return {w:s.offsetWidth,h:s.offsetHeight,top:s.offsetTop,bottom:s.offsetTop+s.offsetHeight,' +
    'bodyScroll:b?b.scrollHeight:0,bodyClient:b?b.clientHeight:0,' +
    'rows:document.querySelectorAll(".cal-grid > *").length};})()';

  async function openCal() {
    await evalJs("document.querySelector('[data-act=pick-date]').click()");
    await sleep(120);
    return await evalJs(MEASURE);
  }
  async function closeCal() {
    await evalJs("document.querySelector('[data-act=close-sheet]').click()");
    await sleep(80);
  }
  function sameSize(a, b, tol) {
    tol = tol || 0.5;
    return Math.abs(a.w - b.w) <= tol && Math.abs(a.h - b.h) <= tol && Math.abs(a.bottom - b.bottom) <= tol;
  }
  function fmt(m) { return m.w + '×' + m.h + ' (bottom ' + m.bottom + ')'; }

  // 手机视口：430 × 844
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.06.html' });
  await sleep(900);
  await evalJs('localStorage.clear()');
  await send('Page.reload');
  await sleep(1200);

  console.log('\n▸ 基线：日视图外框');
  var base = await openCal();
  ok(base.w === 430, '弹层宽度铺满手机视口 ' + base.w + 'px');
  ok(base.h === Math.min(844 * 0.88, 720), '弹层高度由视口决定、与内容无关 ' + base.h + 'px');
  ok(base.rows >= 42, '日历固定渲染 42 格（6 行） ' + base.rows + ' 格');
  ok(base.bodyScroll <= base.bodyClient + 1, '日视图内容未被截断（无需内部滚动）', base.bodyScroll + ' > ' + base.bodyClient);

  console.log('\n▸ 逐月切换（28/29/30/31 天）外框不变');
  var months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  var prev = base, changed = [];
  for (var i = 0; i < 12; i++) {
    await evalJs("document.querySelector('[data-act=cal-month-next]').click()");
    await sleep(90);
    var m = await evalJs(MEASURE);
    if (!sameSize(prev, m)) changed.push(months[(i + 1) % 12] + ' ' + fmt(m));
    ok(m.bodyScroll <= m.bodyClient + 1, months[(i + 1) % 12] + ' 内容完整渲染', m.bodyScroll + ' > ' + m.bodyClient);
    prev = m;
  }
  ok(changed.length === 0, '12 个月来回切换，弹层宽/高/底边始终一致', changed.join(' | '));

  console.log('\n▸ 年 / 月 / 日 三级视图外框一致');
  await evalJs("document.querySelector('[data-act=cal-level][data-level=year]').click()");
  await sleep(90);
  var vy = await evalJs(MEASURE);
  ok(sameSize(base, vy), '年份视图与日视图同尺寸 ' + fmt(vy));
  ok((await evalJs("document.querySelectorAll('.year-cell').length")) === 9, '年份视图仍渲染 9 年');
  await evalJs("document.querySelector('[data-act=cal-level][data-level=month]').click()");
  await sleep(90);
  var vm = await evalJs(MEASURE);
  ok(sameSize(base, vm), '月份视图与日视图同尺寸 ' + fmt(vm));
  ok((await evalJs("document.querySelectorAll('.month-cell').length")) === 12, '月份视图仍渲染 12 个月');
  await evalJs("document.querySelector('[data-act=cal-level][data-level=day]').click()");
  await sleep(90);
  ok(sameSize(base, await evalJs(MEASURE)), '切回日视图尺寸不变');

  console.log('\n▸ 年份翻页后尺寸不变');
  await evalJs("document.querySelector('[data-act=cal-level][data-level=year]').click()");
  await sleep(60);
  for (var k = 0; k < 3; k++) { await evalJs("document.querySelector('[data-act=cal-year-next]').click()"); await sleep(60); }
  ok(sameSize(base, await evalJs(MEASURE)), '年份前后翻页（跨 27 年）尺寸不变');
  for (var k2 = 0; k2 < 3; k2++) { await evalJs("document.querySelector('[data-act=cal-year-prev]').click()"); await sleep(60); }

  console.log('\n▸ 换日期重开弹层尺寸不变（含 2 月 / 12 月）');
  var dates = ['2026-02-01', '2026-02-15', '2026-12-31', '2027-02-28', '2024-02-29', '2025-12-01'];
  for (var di = 0; di < dates.length; di++) {
    await evalJs('window.__recipeApp.state.date="' + dates[di] + '";window.__recipeApp.renderAll()');
    var mo2 = await openCal();
    ok(sameSize(base, mo2), '日期 ' + dates[di] + ' 对应弹层尺寸一致 ' + fmt(mo2));
    await closeCal();
  }

  console.log('\n▸ 记录状态变化不改变尺寸');
  await evalJs('window.__recipeApp.state.date="2026-12-13";window.__recipeApp.renderAll()');
  var before = await openCal();
  await closeCal();
  // 给该日加一条记录，再打开
  await evalJs('window.__recipeApp.repo.addDish("2026-12-13", window.RecipeCore.BUILTIN_DISHES[0].id, 1, "LUNCH")');
  await sleep(100);
  var after = await openCal();
  ok(sameSize(before, after), '「有记录 / 暂无记录」文案切换尺寸不变 ' + fmt(after));
  ok((await evalJs("(document.querySelector('.cal-summary .cs-s')||{}).textContent||''")).indexOf('已有记录') >= 0,
    '摘要正确显示「这一天已有记录」');
  await closeCal();

  console.log('\n▸ 小屏（360×640）外框依然恒定');
  await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 2, mobile: true });
  await sleep(200);
  var small = await openCal();
  var smallChanged = 0;
  for (var si = 0; si < 12; si++) {
    await evalJs("document.querySelector('[data-act=cal-month-next]').click()");
    await sleep(70);
    if (!sameSize(small, await evalJs(MEASURE))) smallChanged++;
  }
  ok(smallChanged === 0, '360×640 下 12 个月切换尺寸不变 ' + fmt(small));
  await closeCal();

  console.log('\n' + (fail === 0 ? '✅ 日期选择弹层尺寸稳定：' : '❌ 存在尺寸变化：') + pass + ' 通过 / ' + fail + ' 失败');
  ws.close();
  process.exit(fail === 0 ? 0 : 1);
}

main().catch(function (e) { console.error('运行失败:', e); process.exit(1); });
