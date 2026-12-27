/* 韩式极简 / 可爱极简 主题验收：切换循环、持久化、变量差异、组件规范、功能无损、无 JS 异常。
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
  async function setTheme(name) {
    await ev("document.querySelector('[data-tab=settings]').click()");
    await sleep(250);
    await ev("(function(){var b=document.querySelector('[data-act=set-theme][data-theme=" + name + "]');if(b)b.click();})()");
    await sleep(750);
  }
  async function hasCssRule(substr) {
    return ev("(function(){var s=document.styleSheets;for(var i=0;i<s.length;i++){var r;try{r=s[i].cssRules}catch(e){continue}for(var j=0;j<r.length;j++){if(r[j].cssText.indexOf(" + JSON.stringify(substr) + ")>=0)return true;}}return false;})()");
  }

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.08.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1400);
  await ready();

  console.log('\n▸ 顶栏按钮六主题循环（玻璃 → 柔和 → 孟菲斯 → 韩式 → 可爱 → 夜间 → 玻璃）');
  ok(await ev('window.__recipeApp.getTheme()') === 'glass', '默认 glass');
  await ev("document.querySelector('[data-act=toggle-theme]').click()"); await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'soft', '第 1 次 → soft');
  ok(await ev("document.body.classList.contains('theme-soft')") === true, 'body 加上 theme-soft');
  ok(/柔和界面风/.test(await ev('document.title')), '标题切为柔和界面风');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#f1f5f9', '主题色 meta #f1f5f9');
  await ev("document.querySelector('[data-act=toggle-theme]').click()"); await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'memphis', '第 2 次 → memphis');
  ok(await ev("document.body.classList.contains('theme-memphis')") === true, 'body 加上 theme-memphis');
  ok(/孟菲斯风/.test(await ev('document.title')), '标题切为孟菲斯风');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#fdf6e3', '主题色 meta #fdf6e3');
  await ev("document.querySelector('[data-act=toggle-theme]').click()"); await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'korean', '第 3 次 → korean');
  ok(await ev("document.body.classList.contains('theme-korean')") === true, 'body 加上 theme-korean');
  ok(/韩式极简/.test(await ev('document.title')), '标题切为韩式极简');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#faf9f7', '主题色 meta #faf9f7');
  await ev("document.querySelector('[data-act=toggle-theme]').click()"); await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'cute', '第 4 次 → cute');
  await ev("document.querySelector('[data-act=toggle-theme]').click()"); await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'night', '第 5 次 → night');
  ok(await ev("document.body.classList.contains('theme-night')") === true, 'body 加上 theme-night');
  ok(/夜间深色/.test(await ev('document.title')), '标题切为夜间深色');
  ok(await ev("document.querySelector('meta[name=theme-color]').content") === '#0a0c10', '主题色 meta #0a0c10');
  await ev("document.querySelector('[data-act=toggle-theme]').click()"); await sleep(300);
  ok(await ev('window.__recipeApp.getTheme()') === 'glass', '第 6 次回到 glass');

  console.log('\n▸ 设置页六选项');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  for (var nm of ['glass', 'soft', 'memphis', 'korean', 'cute', 'night']) {
    ok(await ev("!!document.querySelector('[data-act=set-theme][data-theme=" + nm + "]')") === true, '有 ' + nm + ' 选项');
  }
  ok(await ev("document.querySelectorAll('#page-settings .theme-pick .glass-btn').length") === 6, '设置页外观风格共 6 个按钮');
  ok(await ev("!document.querySelector('[data-act=set-theme][data-theme=doodle]')") === true, '旧的涂鸦选项已替换为孟菲斯');

  /* ===================== 韩式极简 ===================== */
  console.log('\n▸ 韩式极简视觉规范');
  await setTheme('korean');
  ok(await css('body', 'background-color') === 'rgb(250, 249, 247)', '画布暖白 #faf9f7', await css('body', 'background-color'));
  ok(await css('body', 'color') === 'rgb(61, 74, 92)', '主文字石板蓝 #3d4a5c', await css('body', 'color'));
  ok(await css('.datebar', 'background-color') === 'rgb(255, 255, 255)', '卡片纯白 #ffffff', await css('.datebar', 'background-color'));
  ok(await css('.datebar', 'border-radius') === '24px', '卡片圆角 24px', await css('.datebar', 'border-radius'));
  ok(await css('.datebar', 'border-top-width') === '1px', '边框 1px', await css('.datebar', 'border-top-width'));
  ok(/rgba\(61, 74, 92, 0\.1\)/.test(await css('.datebar', 'border-top-color')), '边框为石板蓝 10%', await css('.datebar', 'border-top-color'));
  var kShadow = await css('.datebar', 'box-shadow');
  ok(/rgba\(61, 74, 92, 0\.04\)/.test(kShadow), '阴影 0 2px 8px 石板蓝 4%', kShadow);
  ok(await css('.datebar', 'backdrop-filter') === 'none', '无玻璃模糊', await css('.datebar', 'backdrop-filter'));
  var kFont = await css('body', 'font-family');
  ok(/Pretendard|Apple SD Gothic|PingFang|system-ui/i.test(kFont), '字体 Pretendard 回退栈', kFont);
  ok(await css('.sec-title', 'font-weight') === '400', '标题字重 400（不加粗）', await css('.sec-title', 'font-weight'));
  var kLs = await css('.sec-title', 'letter-spacing');
  ok(kLs === 'normal' || parseFloat(kLs) === 0, '标题字距为 0（不宽字距）', kLs);
  var kBtnBg = await css('.cta-primary', 'background-color');
  ok(kBtnBg === 'rgb(61, 74, 92)', '主按钮石板蓝填充', kBtnBg);
  ok(await css('.cta-primary', 'border-radius') === '16px', '主按钮圆角 16px', await css('.cta-primary', 'border-radius'));
  ok(await css('.cta-primary', 'color') === 'rgb(250, 249, 247)', '主按钮文字暖白', await css('.cta-primary', 'color'));
  var kDur = await css('.cta-primary', 'transition-duration');
  ok(/0\.4s|400ms/.test(kDur), '过渡 400ms', kDur);
  ok(await css('.glass-btn', 'border-radius') === '16px', '次级按钮圆角 16px', await css('.glass-btn', 'border-radius'));
  ok(await hasCssRule('scale(0.99)'), '按下有 scale(0.99) 反馈');
  var kInputBg = await css('#targetInput', 'background-color');
  var kInputR = await css('#targetInput', 'border-radius');
  ok(kInputBg === 'rgb(255, 255, 255)' && kInputR === '16px', '输入框白底 16px 圆角', kInputBg + ' / ' + kInputR);
  await ev("document.querySelector('#targetInput').focus()");
  await sleep(550);
  var kFocus = await css('#targetInput', 'box-shadow');
  ok(/rgba\(212, 165, 165, 0\.15\)/.test(kFocus), '聚焦有藕粉 15% 外环', kFocus);
  await ev("document.querySelector('#targetInput').blur()");
  ok(await cssVar('--chart-protein') === '#d4a5a5', '图表强调色为藕粉', await cssVar('--chart-protein'));
  ok(await cssVar('--chart-fat') === '#a8c5b8', '图表第二色为鼠尾草绿', await cssVar('--chart-fat'));
  var kGlow = await ev("(function(){var e=document.querySelector('.ambient');return e?getComputedStyle(e).display:null;})()");
  ok(kGlow === 'none', '隐藏夜景光斑');
  var kOverflow = await ev('document.documentElement.scrollWidth <= window.innerWidth + 1');
  ok(kOverflow === true, '窄屏无横向溢出');

  console.log('\n▸ 韩式极简 · 组件与功能');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(350);
  ok(await ev("document.querySelectorAll('.dish').length") >= 1, '菜品列表仍渲染');
  var pillR = await css('.pill', 'border-radius');
  ok(pillR === '999px', '胶囊标签全圆角', pillR);
  await ev("document.querySelector('[data-act=pick-date]').click()"); await sleep(450);
  ok(await ev("!!document.querySelector('.date-sheet')") === true, '日历弹层可打开');
  ok(await css('.sheet', 'background-color') === 'rgb(255, 255, 255)', '弹层白底', await css('.sheet', 'background-color'));
  ok(await css('.sheet', 'border-top-left-radius') === '24px', '弹层顶部圆角 24px', await css('.sheet', 'border-top-left-radius'));
  ok(await css('.sheet', 'border-top-style') === 'solid', '弹层细实线边框（非虚线）', await css('.sheet', 'border-top-style'));
  // 日视图选中态
  await ev("document.querySelector('[data-act=close-sheet]').click()"); await sleep(250);

  console.log('\n▸ 韩式极简 · 持久化');
  await send('Page.reload'); await sleep(1400); await ready();
  ok(await ev('window.__recipeApp.getTheme()') === 'korean', '刷新后仍是 korean');
  ok(await ev("document.body.classList.contains('theme-korean')") === true, '刷新后类保持');

  /* ===================== 可爱极简 ===================== */
  console.log('\n▸ 可爱极简视觉规范');
  await setTheme('cute');
  ok(await css('body', 'background-color') === 'rgb(255, 247, 237)', '画布暖白 #fff7ed', await css('body', 'background-color'));
  ok(await css('body', 'color') === 'rgb(87, 83, 78)', '正文暖灰 #57534e', await css('body', 'color'));
  var cFont = await css('body', 'font-family');
  ok(/Nunito|Segoe UI|PingFang/i.test(cFont), '圆润字体栈', cFont);
  ok(await css('.datebar', 'background-color') === 'rgb(255, 255, 255)', '卡片白底');
  ok(await css('.datebar', 'border-radius') === '24px', '卡片圆角 24px', await css('.datebar', 'border-radius'));
  ok(/rgb\(251, 207, 232\)/.test(await css('.datebar', 'border-top-color')), '边框 #fbcfe8', await css('.datebar', 'border-top-color'));
  var cShadow = await css('.datebar', 'box-shadow');
  ok(/rgba\(249, 168, 212, 0\.18\)/.test(cShadow), '柔粉阴影 4 12 粉 18%', cShadow);
  var cBtnBg = await css('.cta-primary', 'background-color');
  ok(cBtnBg === 'rgb(249, 168, 212)', '主按钮粉 #f9a8d4', cBtnBg);
  ok(await css('.cta-primary', 'border-radius') === '999px', '主按钮全圆角药丸', await css('.cta-primary', 'border-radius'));
  ok(await css('.cta-primary', 'color') === 'rgb(255, 255, 255)', '主按钮白字');
  ok(await css('.cta-primary', 'font-weight') === '700', '主按钮字重 700', await css('.cta-primary', 'font-weight'));
  var cDur = await css('.cta-primary', 'transition-duration');
  ok(/0\.2s|200ms/.test(cDur), '过渡 200ms', cDur);
  var cEase = await css('.cta-primary', 'transition-timing-function');
  ok(/cubic-bezier\(0\.34, 1\.56, 0\.64, 1\)/.test(cEase), '回弹曲线 cubic-bezier(0.34,1.56,0.64,1)', cEase);
  ok(await hasCssRule('scale(1.05)'), 'hover 有 scale(1.05) 弹跳');
  ok(await hasCssRule('scale(0.95)'), 'active 有 scale(0.95) 弹跳');
  ok(await css('.sec-title', 'font-weight') === '700', '区块标题加粗 700', await css('.sec-title', 'font-weight'));
  var cInputBg = await css('#targetInput', 'background-color');
  var cInputR = await css('#targetInput', 'border-radius');
  ok(cInputBg === 'rgb(255, 255, 255)' && cInputR === '999px', '输入框白底全圆角', cInputBg + ' / ' + cInputR);
  await ev("document.querySelector('#targetInput').focus()");
  await sleep(350);
  var cFocus = await css('#targetInput', 'box-shadow');
  ok(/rgba\(249, 168, 212, 0\.2\)/.test(cFocus), '聚焦有粉 20% 外环', cFocus);
  await ev("document.querySelector('#targetInput').blur()");
  ok(await cssVar('--chart-protein') === '#f9a8d4', '图表强调色粉', await cssVar('--chart-protein'));
  ok(await cssVar('--chart-fat') === '#a78bfa', '图表第二色薰衣草', await cssVar('--chart-fat'));
  var cGlow = await ev("(function(){var e=document.querySelector('.ambient');return e?getComputedStyle(e).display:null;})()");
  ok(cGlow === 'none', '隐藏夜景光斑');
  var cOverflow = await ev('document.documentElement.scrollWidth <= window.innerWidth + 1');
  ok(cOverflow === true, '窄屏无横向溢出');

  console.log('\n▸ 可爱极简 · 组件与功能');
  await ev("document.querySelector('[data-tab=recipe]').click()"); await sleep(350);
  ok(await ev("document.querySelectorAll('.dish').length") >= 1, '菜品列表仍渲染');
  var cpillR = await css('.pill', 'border-radius');
  ok(cpillR === '999px', '胶囊标签全圆角', cpillR);
  await ev("document.querySelector('[data-act=pick-date]').click()"); await sleep(450);
  ok(await ev("!!document.querySelector('.date-sheet')") === true, '日历弹层可打开');
  ok(await css('.sheet', 'background-color') === 'rgb(255, 255, 255)', '弹层白底');
  ok(await css('.sheet', 'border-top-left-radius') === '32px', '弹层顶部圆角 32px', await css('.sheet', 'border-top-left-radius'));
  await ev("document.querySelector('[data-act=close-sheet]').click()"); await sleep(250);

  console.log('\n▸ 可爱极简 · 持久化');
  await send('Page.reload'); await sleep(1400); await ready();
  ok(await ev('window.__recipeApp.getTheme()') === 'cute', '刷新后仍是 cute');
  ok(await ev("document.body.classList.contains('theme-cute')") === true, '刷新后类保持');
  ok(await ev("!document.body.classList.contains('theme-korean')") === true, '不会残留 korean 类');

  console.log('\n▸ 六主题互不残留');
  await setTheme('korean'); await sleep(200);
  ok(await ev("!document.body.classList.contains('theme-cute')") === true, '切到 korean 时清掉 cute 类');
  await setTheme('memphis'); await sleep(200);
  ok(await ev("!document.body.classList.contains('theme-korean') && document.body.classList.contains('theme-memphis')") === true, '切到 memphis 时清掉 korean 类');
  ok(await ev("!document.body.classList.contains('theme-soft')") === true, 'memphis 下无 soft 类');
  await setTheme('soft'); await sleep(200);
  ok(await ev("document.body.classList.contains('theme-soft') && !document.body.classList.contains('theme-memphis')") === true, '切到 soft 时清掉 memphis 类');
  await setTheme('night'); await sleep(200);
  ok(await ev("document.body.classList.contains('theme-night') && !document.body.classList.contains('theme-soft')") === true, '切到 night 时清掉 soft 类');
  ok(await css('body', 'background-color') === 'rgb(10, 12, 16)', '夜间深色画布 #0a0c10', await css('body', 'background-color'));
  ok(await css('.datebar', 'background-color') === 'rgb(20, 24, 33)', '夜间深色面板 #141821', await css('.datebar', 'background-color'));
  await setTheme('glass'); await sleep(200);
  ok(await ev("!document.body.classList.contains('theme-korean') && !document.body.classList.contains('theme-cute') && !document.body.classList.contains('theme-soft') && !document.body.classList.contains('theme-memphis') && !document.body.classList.contains('theme-night')") === true, '切回 glass 时清掉所有主题类');
  ok(await css('.datebar', 'border-radius') === '24px', '玻璃拟态回归正常');

  console.log('\n▸ 异常检查');
  ok(errs.length === 0, '无 JS 异常', errs.slice(0, 3));
  await ev('localStorage.clear()');

  console.log('\n结果: ' + passN + ' 通过 / ' + failN + ' 失败');
  ws.close();
  if (failN) process.exitCode = 1;
}
main().catch(function (e) { console.error('FAIL', e); process.exit(1); });
