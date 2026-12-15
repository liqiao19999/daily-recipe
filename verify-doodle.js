/* 手绘涂鸦风验收：风格切换、持久化、变量差异、图表配色、功能无损、无 JS 异常。
 * 前置：node build-preview.js + node serve.js（8733）+ 调试浏览器 9223
 */
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var passN = 0, failN = 0;
function ok(cond, label, extra) {
  if (cond) { passN++; console.log('  ✓ ' + label); }
  else { failN++; console.log('  ✗ ' + label + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
}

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
  // 取计算样式
  async function css(sel, prop) {
    return ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");" +
      "return e?getComputedStyle(e).getPropertyValue(" + JSON.stringify(prop) + ").trim():null;})()");
  }
  async function ready() {
    for (var k = 0; k < 30; k++) {
      var r = await ev('!!window.__recipeApp');
      if (r === true) return;
      await sleep(300);
    }
    throw new Error('页面未就绪');
  }

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.01.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1400);
  await ready();

  console.log('\n▸ 默认是玻璃拟态');
  ok(await ev('window.__recipeApp.getTheme()') === 'glass', '默认主题为 glass');
  ok(await ev("!document.body.classList.contains('theme-doodle')") === true, 'body 无 theme-doodle 类');
  ok(/玻璃拟态/.test(await ev('document.title')), '标题为玻璃拟态');
  var glassRadius = await css('.datebar', 'border-radius');
  var glassBorder = await css('.datebar', 'border-top-style');

  console.log('\n▸ 顶栏快捷切换');
  await ev("document.querySelector('[data-act=toggle-theme]').click()");
  await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'doodle', '点击后切到 doodle');
  ok(await ev("document.body.classList.contains('theme-doodle')") === true, 'body 加上 theme-doodle 类');
  ok(/涂鸦/.test(await ev('document.title')), '标题切换为涂鸦风');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#fffef5', '主题色 meta 更新');

  console.log('\n▸ 涂鸦风视觉规范');
  ok(await css('body', 'background-color') === 'rgb(255, 254, 245)', '页面底色奶白 #fffef5');
  ok(await css('body', 'color') === 'rgb(44, 44, 44)', '正文墨黑 #2c2c2c');
  var doodleBorder = await css('.datebar', 'border-top-style');
  ok(doodleBorder === 'dashed', '卡片边框为虚线', doodleBorder + ' / 原:' + glassBorder);
  var bw = await css('.datebar', 'border-top-width');
  ok(parseFloat(bw) >= 2, '边框宽度 ≥2px', bw);
  var shadow = await css('.datebar', 'box-shadow');
  ok(/255, 217, 61|255, 107, 107/.test(shadow), '阴影为彩色实色偏移', shadow);
  ok(await css('.datebar', 'border-radius') === '2px', '圆角为 2px', await css('.datebar', 'border-radius') + ' / 原:' + glassRadius);
  var font = await css('body', 'font-family');
  ok(/Nunito|Comic Sans|Trebuchet/.test(font) && !/mono/i.test(font), '无衬线字体，无等宽', font);
  var titleFont = await css('.brand-title', 'font-family');
  ok(/Baloo|Comic Sans|Trebuchet/.test(titleFont), '标题用展示字体', titleFont);
  var trans = await css('.glass-btn', 'transition-duration');
  ok(/0\.15s|150ms/.test(trans), '过渡 150ms', trans);

  console.log('\n▸ 装饰与斜切');
  var tape = await ev("(function(){var e=document.querySelector('.datebar');return e?getComputedStyle(e,'::before').content:null;})()");
  ok(tape && tape !== 'none', '日期条有胶带装饰伪元素', tape);
  var brandTilt = await ev("getComputedStyle(document.querySelector('.brand-title')).transform");
  ok(brandTilt && /matrix/.test(brandTilt), '品牌标题有旋转斜切', brandTilt);

  console.log('\n▸ 设置页切换按钮');
  await ev("document.querySelector('[data-tab=settings]').click()");
  await sleep(300);
  var tilt = await ev("(function(){var e=document.querySelector('#page-settings .sec-title');return e?getComputedStyle(e).transform:null;})()");
  ok(tilt && tilt !== 'none' && /matrix/.test(tilt), '区块标题有旋转斜切', tilt);
  ok(await ev("!!document.querySelector('[data-act=set-theme][data-theme=doodle]')") === true, '设置页有涂鸦风选项');
  ok(await ev("document.querySelector('[data-act=set-theme][data-theme=doodle]').classList.contains('on')") === true, '当前项高亮');
  // 切回玻璃
  await ev("document.querySelector('[data-act=set-theme][data-theme=glass]').click()");
  await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'glass', '设置页可切回玻璃');
  ok(await css('.datebar', 'border-radius') === '24px', '玻璃拟态样式恢复', await css('.datebar', 'border-radius'));
  // 再切回涂鸦验证持久化
  await ev("document.querySelector('[data-act=set-theme][data-theme=doodle]').click()");
  await sleep(300);
  await send('Page.reload'); await sleep(1400); await ready();
  ok(await ev('window.__recipeApp.getTheme()') === 'doodle', '刷新后主题保持');
  ok(await ev("document.body.classList.contains('theme-doodle')") === true, '刷新后 body 类保持');

  console.log('\n▸ 图表配色随主题');
  await ev("document.querySelector('[data-tab=stats]').click()");
  await sleep(400);
  var svgStroke = await ev("(function(){var e=document.querySelector('.chart-row svg circle[stroke]');return e?e.getAttribute('stroke'):null;})()");
  ok(/var\(--chart-/.test(svgStroke || ''), '图表用主题变量配色', svgStroke);
  var chartVal = await ev("getComputedStyle(document.body).getPropertyValue('--chart-protein').trim()");
  ok(chartVal === '#ff6b6b', '涂鸦风图表色为标记红', chartVal);

  console.log('\n▸ 功能无损');
  await ev("document.querySelector('[data-tab=recipe]').click()");
  await sleep(300);
  ok(await ev("document.querySelectorAll('.dish').length") >= 1, '菜品列表仍渲染');
  await ev("document.querySelector('[data-act=pick-date]').click()");
  await sleep(400);
  ok(await ev("!!document.querySelector('.date-sheet')") === true, '日历弹层仍可打开');
  var sheetBorder = await css('.sheet', 'border-top-style');
  ok(sheetBorder === 'dashed', '涂鸦风弹层为虚线边框', sheetBorder);
  await ev("document.querySelector('[data-act=close-sheet]').click()");
  await sleep(200);

  console.log('\n▸ 异常检查');
  ok(errs.length === 0, '无 JS 异常', errs.slice(0, 3));
  await ev('localStorage.clear()');

  console.log('\n结果: ' + passN + ' 通过 / ' + failN + ' 失败');
  ws.close();
  if (failN) process.exitCode = 1;
}
main().catch(function (e) { console.error('FAIL', e); process.exit(1); });
