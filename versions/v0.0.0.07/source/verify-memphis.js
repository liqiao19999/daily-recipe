/* 孟菲斯风验收（替代原手绘涂鸦风）：旧值 doodle 迁移、切换、持久化、变量差异、
 * 几何装饰 hover 各自乱动、4px 黑边 / 零圆角 / 硬偏移阴影 / 按下位移归零、
 * 组件规范、图表配色、功能无损、小屏无溢出、无 JS 异常。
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
  async function css(sel, prop) {
    return ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");" +
      "return e?getComputedStyle(e).getPropertyValue(" + JSON.stringify(prop) + ").trim():null;})()");
  }
  async function cssVar(name) {
    return ev("getComputedStyle(document.body).getPropertyValue(" + JSON.stringify(name) + ").trim()");
  }
  async function pseudo(sel, which, prop) {
    return ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");" +
      "return e?getComputedStyle(e," + JSON.stringify(which) + ").getPropertyValue(" + JSON.stringify(prop) + ").trim():null;})()");
  }
  async function ready() {
    for (var k = 0; k < 30; k++) {
      var r = await ev('!!window.__recipeApp');
      if (r === true) return;
      await sleep(300);
    }
    throw new Error('页面未就绪');
  }
  async function setTheme(name) {
    await ev("document.querySelector('[data-tab=settings]').click()");
    await sleep(250);
    await ev("(function(){var b=document.querySelector('[data-act=set-theme][data-theme=" + name + "]');if(b)b.click();})()");
    await sleep(550);
  }
  async function hasCssRule(substr) {
    return ev("(function(){var s=document.styleSheets;for(var i=0;i<s.length;i++){var r;try{r=s[i].cssRules}catch(e){continue}for(var j=0;j<r.length;j++){if(r[j].cssText.indexOf(" + JSON.stringify(substr) + ")>=0)return true;}}return false;})()");
  }
  async function resetView(w, h) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await sleep(420);
  }

  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
  await sleep(1500);
  await ev('localStorage.clear();location.reload()');
  await sleep(1500);
  await ready();

  console.log('\n▸ 设置页与切换');
  ok(await ev('window.__recipeApp.getTheme()') === 'glass', '默认主题为 glass');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  ok(await ev("!!document.querySelector('[data-act=set-theme][data-theme=memphis]')") === true, '设置页有孟菲斯选项');
  ok(await ev("!document.querySelector('[data-act=set-theme][data-theme=doodle]')") === true, '不再有手绘涂鸦选项');
  await ev("document.querySelector('[data-act=set-theme][data-theme=memphis]').click()");
  await sleep(450);
  ok(await ev('window.__recipeApp.getTheme()') === 'memphis', '点击后切到 memphis');
  ok(await ev("document.body.classList.contains('theme-memphis')") === true, 'body 加上 theme-memphis 类');
  ok(/孟菲斯风/.test(await ev('document.title')), '标题切换为孟菲斯风');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#fdf6e3', '主题色 meta 更新为 #fdf6e3');

  console.log('\n▸ 孟菲斯色彩与字体规范');
  ok(await cssVar('--color-coral') === '#ff6b6b', '珊瑚 #ff6b6b');
  ok(await cssVar('--color-honey') === '#feca57', '蜜黄 #feca57');
  ok(await cssVar('--color-blue') === '#48dbfb', '电蓝 #48dbfb');
  ok(await cssVar('--color-bubblegum') === '#ff9ff3', '泡泡糖 #ff9ff3');
  ok(await cssVar('--color-mint') === '#1dd1a1', '薄荷 #1dd1a1');
  ok(await cssVar('--color-grape') === '#5f27cd', '葡萄紫 #5f27cd');
  ok(await css('body', 'background-color') === 'rgb(253, 246, 227)', '页面底色纸白 #fdf6e3', await css('body', 'background-color'));
  ok(await css('body', 'color') === 'rgb(0, 0, 0)', '正文纯黑 #000', await css('body', 'color'));
  var font = await css('body', 'font-family');
  ok(/Inter|Arial|Helvetica/i.test(font), '字体 Inter（回退 Arial Black / Helvetica）', font);
  ok(await css('body', 'font-weight') === '700', '正文基础字重 700', await css('body', 'font-weight'));

  console.log('\n▸ Playground Card：4px 黑边 / 零圆角 / 6px 硬阴影');
  var dateBorderW = await css('.datebar', 'border-top-width');
  var dateBorderS = await css('.datebar', 'border-top-style');
  var dateBorderC = await css('.datebar', 'border-top-color');
  ok(dateBorderW === '4px' && dateBorderS === 'solid' && dateBorderC === 'rgb(0, 0, 0)', '卡片 4px 纯黑实线描边', { w: dateBorderW, s: dateBorderS, c: dateBorderC });
  ok(await css('.datebar', 'border-radius') === '0px', '卡片零圆角', await css('.datebar', 'border-radius'));
  var dateBg = await css('.datebar', 'background-color');
  ok(dateBg === 'rgb(255, 253, 246)', '卡片暖白填充 #fffdf6', dateBg);
  var dateShadow = await css('.datebar', 'box-shadow');
  ok(/rgb\(0, 0, 0\) 6px 6px 0px/.test(dateShadow), '阴影为 6px 6px 硬偏移纯黑', dateShadow);
  ok(await css('.datebar', 'backdrop-filter') === 'none', '无玻璃模糊', await css('.datebar', 'backdrop-filter'));
  ok(await css('.panel-title', 'font-weight') === '900', '面板标题字重 900', await css('.panel-title', 'font-weight'));
  ok(await css('.sec-title', 'font-weight') === '900', '区块标题字重 900', await css('.sec-title', 'font-weight'));
  ok(await css('.label', 'text-transform') === 'uppercase', '标签全大写', await css('.label', 'text-transform'));
  var ls = await css('.label', 'letter-spacing');
  ok(parseFloat(ls) > 0.2, '标签宽字距 0.06em', ls);

  console.log('\n▸ Pop Button：珊瑚填充 / 4px 黑边 / 硬阴影 / 颜色硬切');
  var ctaBg = await css('.cta-primary', 'background-color');
  ok(ctaBg === 'rgb(255, 107, 107)', '主按钮珊瑚填充 #ff6b6b', ctaBg);
  ok(await css('.cta-primary', 'color') === 'rgb(255, 255, 255)', '主按钮白字');
  ok(await css('.cta-primary', 'border-top-width') === '4px' && await css('.cta-primary', 'border-top-color') === 'rgb(0, 0, 0)', '主按钮 4px 纯黑描边');
  ok(await css('.cta-primary', 'border-radius') === '0px', '主按钮零圆角');
  var ctaShadow = await css('.cta-primary', 'box-shadow');
  ok(/rgb\(0, 0, 0\) 6px 6px 0px/.test(ctaShadow), '主按钮阴影 6px 6px 0 #000', ctaShadow);
  ok(await css('.cta-primary', 'font-weight') === '700', '主按钮字重 700');
  var ctaLetter = await css('.cta-primary', 'letter-spacing');
  ok(parseFloat(ctaLetter) > 0.5, '主按钮字距 0.06em', ctaLetter);
  var dur = await css('.cta-primary', 'transition-duration');
  ok(/0\.15s|150ms/.test(dur), '过渡 150ms', dur);
  ok(await hasCssRule('background: rgb(254, 202, 87)') || await hasCssRule('background-color: rgb(254, 202, 87)') || await hasCssRule('#feca57'), 'hover 颜色硬切到蜜黄');
  ok(await hasCssRule('10px 10px 0px rgb(0, 0, 0)') || await hasCssRule('10px 10px 0 #000') || await hasCssRule('10px 10px 0px #000'), 'hover 阴影扩到 10px 10px');
  ok(await hasCssRule('translate(6px, 6px)') || await hasCssRule('translate(6px,6px)'), '按下位移 6px 6px');
  ok(await hasCssRule('body.theme-memphis .cta-primary:active'), '按下态阴影归零规则存在');
  ok(await css('.glass-btn', 'border-radius') === '0px' && await css('.glass-btn', 'border-top-width') === '3px', '次级按钮零圆角 + 3px 黑边');
  ok(await css('.glass-btn', 'box-shadow').then(function (s) { return /rgb\(0, 0, 0\) 4px 4px 0px/.test(s); }), '次级按钮 4px 4px 硬阴影');

  console.log('\n▸ 几何装饰存在且 hover 各自乱动');
  ok(await pseudo('.datebar', '::before', 'content') !== 'none', '日期条有圆形几何装饰');
  ok(await pseudo('.datebar', '::before', 'background-color') === 'rgb(255, 107, 107)', '日期条圆形为珊瑚色');
  ok(await pseudo('.datebar', '::before', 'border-top-width') === '3px', '装饰带 3px 黑描边');
  ok(await pseudo('.datebar', '::after', 'border-bottom-color') === 'rgb(254, 202, 87)', '日期条三角为蜜黄色');
  ok(await pseudo('.datebar', '::before', 'pointer-events') === 'none', '装饰不拦截点击');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(350);
  ok(await ev("!!document.querySelector('#gapPanel')") === true, '今日营养缺口卡片显示');
  ok(await pseudo('#gapPanel', '::before', 'background-color') === 'rgb(255, 159, 243)', '卡片圆形装饰为泡泡糖色');
  ok(await pseudo('#gapPanel', '::after', 'border-bottom-color') === 'rgb(72, 219, 251)', '卡片三角装饰为电蓝色');
  ok(await hasCssRule('body.theme-memphis .glass-panel:hover::before') && await hasCssRule('rotate(18deg)'), '圆形装饰 hover 有独立位移与旋转规则');
  ok(await hasCssRule('body.theme-memphis .glass-panel:hover::after') && await hasCssRule('rotate(-16deg)'), '三角装饰 hover 朝反方向移动旋转');
  ok(await hasCssRule('body.theme-memphis .glass-panel:hover .panel-title'), 'hover 时标题颜色硬切（Pop Swap）规则存在');
  // 真 hover：把鼠标移到缺口卡片上，读取伪元素 transform 与标题颜色
  await ev("(function(){var e=document.querySelector('#gapPanel');if(e)e.scrollIntoView({block:'center'});})()");
  await sleep(350);
  var rect = await ev("(function(){var e=document.querySelector('#gapPanel');if(!e)return null;var r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+34)};})()");
  if (rect) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y, button: 'none' });
    await sleep(300);
    var beforeTf = await pseudo('#gapPanel', '::before', 'transform');
    var afterTf = await pseudo('#gapPanel', '::after', 'transform');
    var titleColor = await css('#gapPanel .panel-title', 'color');
    ok(beforeTf && beforeTf !== 'none' && /matrix/.test(beforeTf), 'hover 时圆形装饰位移旋转', beforeTf);
    ok(afterTf && afterTf !== 'none' && /matrix/.test(afterTf) && afterTf !== beforeTf, 'hover 时三角装饰反向位移旋转', afterTf);
    ok(titleColor === 'rgb(255, 107, 107)', 'hover 时卡片标题硬切为珊瑚色', titleColor);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2, button: 'none' });
    await sleep(250);
    var titleBack = await css('#gapPanel .panel-title', 'color');
    ok(titleBack === 'rgb(0, 0, 0)', '移开鼠标后标题恢复黑色', titleBack);
  } else { ok(false, '未找到 #gapPanel，无法 hover 检查'); }

  console.log('\n▸ 胶囊标签 / 图表配色');
  var pillBg = await css('#recipeBody .pill', 'background-color');
  ok(pillBg === 'rgb(254, 202, 87)', '胶囊标签蜜黄底', pillBg);
  ok(await css('#recipeBody .pill', 'border-top-width') === '3px' && await css('#recipeBody .pill', 'border-top-color') === 'rgb(0, 0, 0)', '胶囊 3px 黑边');
  ok(await css('#recipeBody .pill', 'border-radius') === '0px', '胶囊零圆角');
  ok(await cssVar('--chart-protein') === '#ff6b6b', '图表强调色珊瑚');
  ok(await cssVar('--chart-fat') === '#48dbfb', '图表第二色电蓝');
  ok(await cssVar('--chart-carb') === '#feca57', '图表第三色蜜黄');
  var glow = await ev("(function(){var e=document.querySelector('.ambient');return e?getComputedStyle(e).display:null;})()");
  ok(glow === 'none', '隐藏夜景光斑');

  console.log('\n▸ Memphis Input');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  ok(await css('#targetInput', 'background-color') === 'rgb(255, 255, 255)', '输入框白底');
  ok(await css('#targetInput', 'border-top-width') === '4px' && await css('#targetInput', 'border-top-color') === 'rgb(0, 0, 0)', '输入框 4px 纯黑描边');
  ok(await css('#targetInput', 'border-radius') === '0px', '输入框零圆角');
  await ev("document.querySelector('#targetInput').focus()"); await sleep(300);
  ok(await css('#targetInput', 'border-top-color') === 'rgb(72, 219, 251)', '聚焦描边硬切为电蓝', await css('#targetInput', 'border-top-color'));
  var inShadow = await css('#targetInput', 'box-shadow');
  ok(/rgb\(254, 202, 87\) 4px 4px 0px/.test(inShadow), '聚焦加 4px 蜜黄硬阴影', inShadow);
  await ev("document.querySelector('#targetInput').blur()");

  console.log('\n▸ 弹层');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(300);
  await ev("document.querySelector('[data-act=pick-date]').click()"); await sleep(450);
  ok(await ev("!!document.querySelector('.date-sheet')") === true, '日历弹层可打开');
  var sheetBg = await css('.date-sheet', 'background-color');
  ok(sheetBg === 'rgb(255, 253, 246)', '弹层暖白底', sheetBg);
  ok(await css('.date-sheet', 'border-top-width') === '4px' && await css('.date-sheet', 'border-top-color') === 'rgb(0, 0, 0)', '弹层 4px 纯黑描边');
  ok(await css('.date-sheet', 'border-top-left-radius') === '0px', '弹层零圆角');
  var sheetShadow = await css('.date-sheet', 'box-shadow');
  ok(/rgb\(254, 202, 87\) 0px -6px 0px/.test(sheetShadow), '弹层顶部蜜黄硬阴影', sheetShadow);
  ok(await css('.sheet-head .st', 'font-weight') === '900', '弹层标题字重 900');
  ok(await css('.sheet-head', 'background-color') === 'rgb(253, 246, 227)', '弹层标题栏纸白底');
  await ev("document.querySelector('[data-act=close-sheet]').click()"); await sleep(250);

  console.log('\n▸ 持久化与旧值迁移');
  await ev('window.__recipeApp.applyTheme("memphis", false)'); await sleep(250);
  await send('Page.reload'); await sleep(1500); await ready();
  ok(await ev('window.__recipeApp.getTheme()') === 'memphis', '刷新后仍是 memphis');
  ok(await ev("document.body.classList.contains('theme-memphis')") === true, '刷新后 body 类保持');
  await ev("localStorage.setItem('recipe_theme_v1','doodle');location.reload()");
  await sleep(1600); await ready();
  ok(await ev('window.__recipeApp.getTheme()') === 'memphis', '旧值 doodle 自动迁移为 memphis');
  ok(await ev("document.body.classList.contains('theme-memphis') && !document.body.classList.contains('theme-doodle')") === true, '迁移后挂 theme-memphis 且不残留 theme-doodle');

  console.log('\n▸ 功能无损与小屏无溢出');
  ok(await ev("document.querySelectorAll('#recipeBody .dish').length") >= 1, '食谱菜品列表正常渲染');
  await ev("document.querySelector('[data-tab=stats]').click()"); await sleep(400);
  var svgStroke = await ev("(function(){var e=document.querySelector('.chart-row svg circle[stroke]');return e?e.getAttribute('stroke'):'';})()");
  ok(/var\(--chart-/.test(svgStroke || ''), '图表用主题变量配色', svgStroke);
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(250);
  for (var vi = 0; vi < 3; vi++) {
    var vp = [[430, 844], [360, 640], [320, 568]][vi];
    await resetView(vp[0], vp[1]);
    var okv = true, detail = {};
    for (var ti = 0; ti < 3; ti++) {
      var tab = ['recipeBody', 'statsBody', 'settingsBody'][ti];
      await ev("document.querySelector('[data-tab=" + ['recipe', 'stats', 'settings'][ti] + "]').click()");
      await sleep(300);
      var ov = await ev("document.documentElement.scrollWidth - window.innerWidth");
      detail[tab] = ov;
      if (ov > 1) okv = false;
    }
    ok(okv, vp[0] + '×' + vp[1] + ' 食谱/统计/设置页无横向溢出', detail);
  }
  // 小屏打开记一餐弹层检查无横向溢出
  await resetView(360, 640);
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(250);
  await ev("document.querySelector('[data-act=add]').click()"); await sleep(500);
  var sheetOv = await ev("(function(){var s=document.querySelector('#sheet');if(!s)return 999;return s.scrollWidth-s.clientWidth;})()");
  ok(sheetOv <= 1, '360×640 记一餐弹层无横向溢出', sheetOv);
  await ev("window.__recipeApp.closeSheet()"); await sleep(200);
  await resetView(430, 844);

  console.log('\n▸ 异常检查');
  ok(errs.length === 0, '无 JS 异常', errs.slice(0, 3));
  await ev('localStorage.clear()');

  console.log('\n结果: ' + passN + ' 通过 / ' + failN + ' 失败');
  ws.close();
  if (failN) process.exitCode = 1;
}
main().catch(function (e) { console.error('FAIL', e); process.exit(1); });
