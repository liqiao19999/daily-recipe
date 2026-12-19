/* 柔和界面风验收：切换、持久化、变量差异、24px 圆角云白卡片 / 彩色柔光阴影 /
 * 靛蓝主按钮 hover 上浮 / 雾灰输入框聚焦白底 + 外环 / 300–500ms 缓动 /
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
  async function ready() {
    for (var k = 0; k < 30; k++) {
      var r = await ev('!!window.__recipeApp');
      if (r === true) return;
      await sleep(300);
    }
    throw new Error('页面未就绪');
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
  ok(await ev("!!document.querySelector('[data-act=set-theme][data-theme=soft]')") === true, '设置页有柔和界面选项');
  await ev("document.querySelector('[data-act=set-theme][data-theme=soft]').click()");
  await sleep(900);
  ok(await ev('window.__recipeApp.getTheme()') === 'soft', '点击后切到 soft');
  ok(await ev("document.body.classList.contains('theme-soft')") === true, 'body 加上 theme-soft 类');
  ok(/柔和界面风/.test(await ev('document.title')), '标题切换为柔和界面风');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#f1f5f9', '主题色 meta 更新为 #f1f5f9');
  ok(await ev("document.querySelector('[data-act=set-theme][data-theme=soft]').classList.contains('on')") === true, '当前选项高亮');

  console.log('\n▸ 柔和色彩与字体规范');
  ok(await cssVar('--color-indigo') === '#6366f1', '靛蓝 #6366f1');
  ok(await cssVar('--color-mist') === '#f1f5f9', '雾灰 #f1f5f9');
  ok(await cssVar('--color-cloud') === '#ffffff', '云白 #ffffff');
  ok(await cssVar('--color-blossom') === '#ec4899', '情绪粉 #ec4899');
  ok(await cssVar('--color-mint') === '#10b981', '薄荷绿 #10b981');
  ok(await cssVar('--color-amber') === '#f59e0b', '琥珀 #f59e0b');
  ok(await css('body', 'background-color') === 'rgb(241, 245, 249)', '页面画布雾灰 #f1f5f9', await css('body', 'background-color'));
  ok(await css('body', 'color') === 'rgb(31, 41, 55)', '正文深灰蓝 #1f2937', await css('body', 'color'));
  var font = await css('body', 'font-family');
  ok(/Inter/i.test(font), '字体 Inter', font);
  var glow = await ev("(function(){var e=document.querySelector('.ambient');return e?getComputedStyle(e).display:null;})()");
  ok(glow === 'none', '隐藏夜景光斑');

  console.log('\n▸ Soft Card：云白 / 24px 圆角 / 彩色柔光阴影 / hover 上浮');
  var dateBg = await css('.datebar', 'background-color');
  ok(dateBg === 'rgb(255, 255, 255)', '卡片云白填充 #ffffff', dateBg);
  ok(await css('.datebar', 'border-top-left-radius') === '24px', '卡片圆角 24px', await css('.datebar', 'border-top-left-radius'));
  ok(await css('.datebar', 'border-top-width') === '0px', '卡片无描边', await css('.datebar', 'border-top-width'));
  var dateShadow = await css('.datebar', 'box-shadow');
  ok(/rgba\(148, 163, 184, 0\.25\) 0px 12px 32px/.test(dateShadow), '阴影 0 12px 32px 石板灰 25%', dateShadow);
  ok(await css('.datebar', 'backdrop-filter') === 'none', '无玻璃模糊', await css('.datebar', 'backdrop-filter'));
  ok(await hasCssRule('body.theme-soft .glass-panel:hover') && await hasCssRule('translateY(-6px)') && await hasCssRule('rgba(99, 102, 241, 0.2) 0px 24px 48px'), '卡片 hover 上浮 + 靛蓝柔光阴影规则');
  ok(await hasCssRule('500ms ease-in-out'), '卡片过渡 500ms ease-in-out');
  ok(await css('.panel-title', 'font-weight') === '600', '面板标题字重 600', await css('.panel-title', 'font-weight'));
  ok(await css('.sec-title', 'font-weight') === '600', '区块标题字重 600', await css('.sec-title', 'font-weight'));
  ok(await css('.label', 'font-size') === '12px', '标签字号 12px', await css('.label', 'font-size'));
  ok(await css('.label', 'text-transform') === 'uppercase', '标签全大写');
  var ls = await css('.label', 'letter-spacing');
  ok(parseFloat(ls) > 0.1 && parseFloat(ls) < 0.5, '标签字距 0.02em（约 0.24px）', ls);
  ok(await css('.hint', 'color') === 'rgb(100, 116, 139)', '辅助文字 #64748b', await css('.hint', 'color'));

  console.log('\n▸ Soft Button：靛蓝填充 / 16px 圆角 / hover 上浮 4px / 按下内凹缩放');
  var ctaBg = await css('.cta-primary', 'background-color');
  ok(ctaBg === 'rgb(99, 102, 241)', '主按钮靛蓝填充 #6366f1', ctaBg);
  ok(await css('.cta-primary', 'color') === 'rgb(255, 255, 255)', '主按钮白字');
  ok(await css('.cta-primary', 'border-top-left-radius') === '16px', '主按钮圆角 16px');
  ok(await css('.cta-primary', 'border-top-width') === '0px', '主按钮无描边');
  ok(await css('.cta-primary', 'font-weight') === '500', '主按钮字重 500');
  ok(await css('.cta-primary', 'font-size') === '16px', '主按钮字级 16px', await css('.cta-primary', 'font-size'));
  var ctaShadow = await css('.cta-primary', 'box-shadow');
  ok(/rgba\(99, 102, 241, 0\.25\) 0px 10px 24px/.test(ctaShadow), '静态阴影 0 10px 24px 靛蓝 25%', ctaShadow);
  var dur = await css('.cta-primary', 'transition-duration');
  ok(/0\.3s/.test(dur), '过渡 300ms', dur);
  ok(await hasCssRule('translateY(-4px)'), 'hover 上浮 4px 规则存在');
  ok(await hasCssRule('rgba(99, 102, 241, 0.35) 0px 18px 32px') || await hasCssRule('rgba(99, 102, 241, 0.35) 18px 32px') || await hasCssRule('0 18px 32px rgba(99, 102, 241, 0.35)') || await hasCssRule('0 18px 32px rgba(99,102,241,0.35)'), 'hover 阴影扩到 18px 32px 35%');
  ok(await hasCssRule('inset 0 4px 10px rgba(67, 56, 202, 0.28)') || await hasCssRule('rgba(67, 56, 202, 0.28) 0px 4px 10px inset') || await hasCssRule('rgba(67,56,202,0.28)'), '按下内凹阴影规则存在');
  ok(await hasCssRule('scale(0.96)'), '按下缩放 0.96');
  var gbRadius = await css('#page-settings .set-block .glass-btn:not(.on)', 'border-top-left-radius');
  ok(gbRadius === '16px', '次级按钮圆角 16px', gbRadius);
  var gbBorder = await css('#page-settings .set-block .glass-btn:not(.on)', 'border-top-width');
  ok(gbBorder === '0px', '次级按钮无描边（靠柔光阴影区分）', gbBorder);
  var gbShadow = await css('#page-settings .set-block .glass-btn:not(.on)', 'box-shadow');
  ok(/rgba\(148, 163, 184, 0\.2\) 0px 6px 16px/.test(gbShadow), '次级按钮柔光阴影', gbShadow);
  // Icon Chip：主题切换按钮 40px 圆形 主色 10% 底
  ok(await css('.theme-toggle', 'border-top-left-radius') === '999px', '图标芯片全圆角');
  ok(await css('.theme-toggle', 'background-color') === 'rgba(99, 102, 241, 0.1)', '图标芯片靛蓝 10% 底', await css('.theme-toggle', 'background-color'));
  ok(await css('.theme-toggle', 'color') === 'rgb(99, 102, 241)', '图标用主色本身');
  ok(await css('.theme-toggle', 'border-top-width') === '0px' && await css('.theme-toggle', 'box-shadow') === 'none', '图标芯片无边框无阴影');

  console.log('\n▸ 图表配色');
  ok(await cssVar('--chart-protein') === '#6366f1', '图表强调色靛蓝');
  ok(await cssVar('--chart-fat') === '#ec4899', '图表第二色粉');
  ok(await cssVar('--chart-carb') === '#10b981', '图表第三色薄荷绿');

  console.log('\n▸ Soft Input：雾灰底 / 16px 圆角 / 聚焦转白 + 4px 外环 + 柔光');
  ok(await css('#targetInput', 'background-color') === 'rgb(241, 245, 249)', '输入框雾灰底', await css('#targetInput', 'background-color'));
  ok(await css('#targetInput', 'border-top-left-radius') === '16px', '输入框圆角 16px');
  ok(await css('#targetInput', 'border-top-width') === '0px', '输入框无描边');
  var padL = await css('#targetInput', 'padding-left');
  ok(padL === '20px', '输入框左右内边距 20px', padL);
  await ev("document.querySelector('#targetInput').focus()"); await sleep(350);
  ok(await css('#targetInput', 'background-color') === 'rgb(255, 255, 255)', '聚焦底色转白');
  var inShadow = await css('#targetInput', 'box-shadow');
  ok(/rgba\(99, 102, 241, 0\.2\) 0px 0px 0px 4px/.test(inShadow), '聚焦 4px 靛蓝 20% 外环', inShadow);
  ok(/rgba\(99, 102, 241, 0\.14\) 0px 10px 26px/.test(inShadow), '聚焦 0 10px 26px 靛蓝 14% 柔光', inShadow);
  await ev("document.querySelector('#targetInput').blur()");

  console.log('\n▸ 真实 hover：卡片上浮 + 阴影转靛蓝');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(350);
  await ev("(function(){var e=document.querySelector('#gapPanel');if(e)e.scrollIntoView({block:'center'});})()");
  await sleep(350);
  var rect = await ev("(function(){var e=document.querySelector('#gapPanel');if(!e)return null;var r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+34)};})()");
  if (rect) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y, button: 'none' });
    await sleep(700);
    var hShadow = await css('#gapPanel', 'box-shadow');
    var hTf = await css('#gapPanel', 'transform');
    ok(/rgba\(99, 102, 241, 0\.2\) 0px 24px 48px/.test(hShadow), 'hover 时阴影转 0 24px 48px 靛蓝 20%', hShadow);
    ok(hTf && hTf !== 'none' && /matrix/.test(hTf), 'hover 时卡片上浮（transform）', hTf);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2, button: 'none' });
    await sleep(650);
  } else { ok(false, '未找到 #gapPanel，无法 hover 检查'); }

  console.log('\n▸ 胶囊标签与弹层');
  var pillBg = await css('#recipeBody .pill', 'background-color');
  ok(pillBg === 'rgba(99, 102, 241, 0.1)', '胶囊靛蓝 10% 底', pillBg);
  ok(await css('#recipeBody .pill', 'border-top-left-radius') === '999px', '胶囊全圆角');
  ok(await css('#recipeBody .pill', 'border-top-width') === '0px', '胶囊无边框');
  await ev("document.querySelector('[data-act=pick-date]').click()"); await sleep(450);
  ok(await ev("!!document.querySelector('.date-sheet')") === true, '日历弹层可打开');
  ok(await css('.date-sheet', 'background-color') === 'rgb(255, 255, 255)', '弹层云白底');
  ok(await css('.date-sheet', 'border-top-left-radius') === '24px', '弹层顶部圆角 24px');
  ok(await css('.date-sheet', 'border-top-width') === '0px', '弹层无描边');
  var sheetShadow = await css('.date-sheet', 'box-shadow');
  ok(/rgba\(99, 102, 241, 0\.16\) 0px -12px 40px/.test(sheetShadow), '弹层向上靛蓝柔光阴影', sheetShadow);
  ok(await css('.sheet-head .st', 'font-weight') === '600', '弹层标题字重 600');
  await ev("document.querySelector('[data-act=close-sheet]').click()"); await sleep(250);

  console.log('\n▸ 持久化与功能无损');
  await send('Page.reload'); await sleep(1500); await ready();
  ok(await ev('window.__recipeApp.getTheme()') === 'soft', '刷新后仍是 soft');
  ok(await ev("document.body.classList.contains('theme-soft')") === true, '刷新后 body 类保持');
  ok(await ev("document.querySelectorAll('#recipeBody .dish').length") >= 1, '食谱菜品列表正常渲染');
  await ev("document.querySelector('[data-tab=stats]').click()"); await sleep(400);
  var svgStroke = await ev("(function(){var e=document.querySelector('.chart-row svg circle[stroke]');return e?e.getAttribute('stroke'):'';})()");
  ok(/var\(--chart-/.test(svgStroke || ''), '图表用主题变量配色', svgStroke);

  console.log('\n▸ 小屏无溢出');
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
