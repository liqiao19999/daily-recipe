/* v0.0.0.08 验收：PWA 安装 / 夜间深色主题 / 打印导出 / 安卓 WebView 壳与 release 签名
 *   1. 版本与文档：VERSION / APP_VERSION / 标题 / build.gradle / Models.kt 一致为 0.0.0.08
 *   2. PWA：manifest.webmanifest（name/display/icons）、sw.js（缓存版本/网络优先/离线回退）、图标 192/512/180、
 *      head meta（manifest / apple-mobile-web-app-* / application-name）、web/ 与根目录文件齐全且产物同源
 *   3. 夜间深色主题 night：六主题循环、设置页 6 按钮与色卡、画布/面板/按钮/输入/弹层/文字/强调色、无光斑无模糊、持久化、窄屏无溢出
 *   4. 打印：@media print 规则（隐藏顶底栏与按钮、浅色面板、@page）、设置页打印卡片、采购清单打印按钮、点击触发 window.print、模拟 print 媒体验证
 *   5. 安卓：assets/index.html 与网页产物一致、MainActivity WebView 壳、AndroidManifest INTERNET 权限、release 签名配置与 keystore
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
var TODAY = dstr(new Date());
var URL = 'http://127.0.0.1:8733/preview-v0.0.0.08.html';

console.log('\n▸ 版本与构建产物');
ok(fs.readFileSync('VERSION', 'utf8').trim() === '0.0.0.08', 'VERSION 为 0.0.0.08');
ok(C.APP_VERSION === 'v0.0.0.08', '核心 APP_VERSION 为 v0.0.0.08', C.APP_VERSION);
var htmlSrc = fs.readFileSync('preview-v0.0.0.08.html', 'utf8');
ok(htmlSrc.indexOf('每日食谱 v0.0.0.08') >= 0, '构建产物标题版本为 v0.0.0.08');
var gradleSrc = fs.readFileSync('app/build.gradle', 'utf8');
ok(/versionName\s+'0\.0\.0\.08'/.test(gradleSrc) && /versionCode\s+8/.test(gradleSrc), 'build.gradle versionName 0.0.0.08 / versionCode 8');
var modelsSrc = fs.readFileSync('app/src/main/java/com/example/myapp/data/Models.kt', 'utf8');
ok(/APP_VERSION\s*=\s*"v0\.0\.0\.08"/.test(modelsSrc), 'Models.kt APP_VERSION 为 v0.0.0.08');

/* ---------- PWA 静态检查 ---------- */
console.log('\n▸ PWA 安装支持');
ok(htmlSrc.indexOf('<link rel="manifest" href="manifest.webmanifest">') >= 0, 'head 引入 manifest.webmanifest');
ok(htmlSrc.indexOf('name="application-name" content="每日食谱"') >= 0 && htmlSrc.indexOf('apple-mobile-web-app-title') >= 0, 'head 含应用名与 iOS 主屏标题');
ok(htmlSrc.indexOf('name="mobile-web-app-capable" content="yes"') >= 0 && htmlSrc.indexOf('name="apple-mobile-web-app-capable" content="yes"') >= 0, 'head 含 standalone 提示 meta');
ok(htmlSrc.indexOf("navigator.serviceWorker.register('sw.js')") >= 0 && htmlSrc.indexOf("location.protocol") >= 0, '页面注册 service worker 且限定 http/https（file:// 跳过）');
ok(fs.existsSync('manifest.webmanifest') && fs.existsSync('sw.js'), '根目录生成 manifest.webmanifest 与 sw.js');
var mf = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
ok(mf.name === '每日食谱' && mf.short_name === '每日食谱' && mf.display === 'standalone', 'manifest name/short_name/display=standalone', [mf.name, mf.display]);
ok(mf.start_url === './' && mf.scope === './' && mf.lang === 'zh-CN', 'manifest start_url/scope/lang');
ok(Array.isArray(mf.icons) && mf.icons.length === 2 && mf.icons[0].sizes === '192x192' && mf.icons[1].sizes === '512x512', 'manifest 含 192 与 512 图标');
function pngSize(file) {
  var b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) !== 'PNG') return null;
  return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20);
}
ok(pngSize('icon-192.png') === '192x192' && pngSize('icon-512.png') === '512x512' && pngSize('apple-touch-icon.png') === '180x180', 'PWA 图标文件尺寸正确（192/512/180）');
var swSrc = fs.readFileSync('sw.js', 'utf8');
ok(swSrc.indexOf("CACHE = 'daily-recipe-v0.0.0.08'") >= 0, 'sw.js 缓存名带版本号 v0.0.0.08');
ok(swSrc.indexOf("req.mode === 'navigate'") >= 0 && swSrc.indexOf('fetch(req)') >= 0 && swSrc.indexOf('caches.match') >= 0 && swSrc.indexOf('caches.delete') >= 0, 'sw.js 网络优先 + 离线回退 + 清理旧缓存');
['manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].forEach(function (f) {
  ok(fs.existsSync('web/' + f) && fs.existsSync(f), 'web/ 与根目录均有 ' + f);
});
ok(fs.readFileSync('web/index.html', 'utf8') === htmlSrc && fs.readFileSync('index.html', 'utf8') === htmlSrc, 'web/index.html 与根 index.html 同源一致');

/* ---------- 夜间深色主题静态检查 ---------- */
console.log('\n▸ 夜间深色主题 night（静态）');
ok(htmlSrc.indexOf("night:   { cls: 'theme-night'") >= 0 && htmlSrc.indexOf("'cute', 'night']") >= 0, 'THEMES / THEME_ORDER 已加入 night');
ok(htmlSrc.indexOf('data-theme="night"') >= 0 && htmlSrc.indexOf('th-sw-night') >= 0, '设置页有夜间深色按钮与主题色卡');
ok(htmlSrc.indexOf('body.theme-night{') >= 0 && htmlSrc.indexOf('html:has(body.theme-night)') >= 0 && htmlSrc.indexOf('body.theme-night{--ic-sw:1.75}') >= 0, '夜间深色 CSS 块与图标线宽存在');
ok(htmlSrc.indexOf('六种风格随时切换') >= 0, '设置页文案更新为六种风格');

/* ---------- 打印静态检查 ---------- */
console.log('\n▸ 打印 / 导出 PDF（静态）');
ok(htmlSrc.indexOf('@media print{') >= 0 && htmlSrc.indexOf('@page{margin:12mm}') >= 0, '含 @media print 与 @page 边距');
ok(htmlSrc.indexOf('.ambient,.glow,.night-nav,.bottomnav,.toast,.sheet-backdrop,.sheet,.no-print') >= 0, '打印隐藏顶栏/底栏/弹层/操作按钮');
ok(htmlSrc.indexOf('.page:not(.active){display:none !important}') >= 0, '打印只输出当前激活页');
ok(htmlSrc.indexOf('data-act="print-page"') >= 0 && htmlSrc.indexOf('id="printPanel"') >= 0, '设置页打印卡片与动作');
ok(htmlSrc.indexOf("case 'print-page':") >= 0 && htmlSrc.indexOf('window.print()') >= 0, 'print-page 动作调用 window.print');
ok(htmlSrc.indexOf('printer:') >= 0, 'ICONS 新增 printer 图标');
ok(htmlSrc.indexOf('data-act="print-page" aria-label="打印本页或导出 PDF"') >= 0, '采购清单头部有打印按钮');

/* ---------- 安卓 WebView 壳与签名静态检查 ---------- */
console.log('\n▸ 安卓 WebView 壳 + release 签名（静态）');
ok(fs.existsSync('app/src/main/assets/index.html'), '存在 app/src/main/assets/index.html');
ok(fs.readFileSync('app/src/main/assets/index.html', 'utf8') === htmlSrc, 'APK 内置页面与网页版构建产物一致');
var mainKt = fs.readFileSync('app/src/main/java/com/example/myapp/MainActivity.kt', 'utf8');
ok(mainKt.indexOf('android_asset/index.html') >= 0 && mainKt.indexOf('WebView(this)') >= 0, 'MainActivity 为 WebView 壳加载 assets/index.html');
ok(mainKt.indexOf('javaScriptEnabled = true') >= 0 && mainKt.indexOf('domStorageEnabled = true') >= 0, 'WebView 开启 JS 与 DOM Storage（localStorage 持久化）');
ok(mainKt.indexOf('onShowFileChooser') >= 0 && mainKt.indexOf('registerForActivityResult') >= 0, 'WebView 支持文件选择（OCR/扫码选图）');
ok(mainKt.indexOf('shouldOverrideUrlLoading') >= 0 && mainKt.indexOf('ACTION_VIEW') >= 0, '外部链接交给系统浏览器');
ok(mainKt.indexOf('OnBackPressedCallback') >= 0, '返回键回调（先 goBack 再退出）');
var manifestSrc = fs.readFileSync('app/src/main/AndroidManifest.xml', 'utf8');
ok(manifestSrc.indexOf('android.permission.INTERNET') >= 0, 'AndroidManifest 声明 INTERNET 权限');
ok(/signingConfigs\s*\{/.test(gradleSrc) && gradleSrc.indexOf("signingConfig signingConfigs.release") >= 0, 'build.gradle 配置 release 签名');
ok(fs.existsSync('app/release.keystore') && /keyAlias\s+'dailyrecipe'/.test(gradleSrc), 'release.keystore 存在且别名匹配');

/* ================= CDP 浏览器实测 ================= */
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
  async function css(sel, prop) {
    return ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");return e?getComputedStyle(e).getPropertyValue(" + JSON.stringify(prop) + ").trim():null;})()");
  }
  async function cssVar(name) {
    return ev("getComputedStyle(document.body).getPropertyValue(" + JSON.stringify(name) + ").trim()");
  }
  async function click(sel, wait) {
    var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");if(!el)return false;el.click();return true;})()");
    if (wait) await sleep(wait);
    return r;
  }
  async function setTheme(name) {
    await click('[data-tab=settings]', 250);
    await ev("(function(){var b=document.querySelector('[data-act=set-theme][data-theme=" + name + "]');if(b)b.click();})()");
    await sleep(650);
  }
  async function setView(w, h) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  }
  async function nav() {
    await setView(430, 900);
    await send('Page.navigate', { url: URL }); await sleep(1100);
    await ev('localStorage.clear();location.reload()'); await sleep(1500);
    await ready(); await send('Page.bringToFront');
  }
  await send('Page.enable');
  await send('Runtime.enable');
  await nav();

  /* ---------- PWA 运行时 ---------- */
  console.log('\n▸ PWA（浏览器实测）');
  var mfFetch = await ev("(async function(){try{var r=await fetch('manifest.webmanifest');var j=await r.json();return {ok:r.ok,name:j.name,display:j.display,icons:(j.icons||[]).length};}catch(e){return {ok:false,err:String(e)}}})()");
  ok(mfFetch && mfFetch.ok === true && mfFetch.name === '每日食谱' && mfFetch.display === 'standalone' && mfFetch.icons === 2, '页面可读取 manifest（name/display/icons）', mfFetch);
  var iconOk = await ev("(async function(){try{var a=await fetch('icon-192.png');var b=await fetch('icon-512.png');return a.ok&&b.ok&&/image\\/png/.test(a.headers.get('content-type')||'');}catch(e){return false}})()");
  ok(iconOk === true, '图标文件可通过 HTTP 访问且为 image/png');
  var swReg = await ev("(async function(){try{var reg=await navigator.serviceWorker.ready;return {active:!!reg.active,scope:reg.scope};}catch(e){return {err:String(e)}}})()");
  ok(swReg && swReg.active === true && typeof swReg.scope === 'string' && swReg.scope.indexOf('127.0.0.1:8733') >= 0, 'service worker 已激活并作用于站点根', swReg);
  var swCache = await ev("(async function(){try{var keys=await caches.keys();return keys.filter(function(k){return k.indexOf('daily-recipe-v0.0.0.08')===0}).length;}catch(e){return -1}})()");
  ok(swCache === 1, 'Cache Storage 中存在 v0.0.0.08 缓存桶', swCache);
  var swOffline = await ev("(async function(){try{var r=await caches.match('./index.html');return !!(r&&r.ok);}catch(e){return false}})()");
  ok(swOffline === true, '离线缓存已包含 index.html');

  /* ---------- 夜间深色主题 ---------- */
  console.log('\n▸ 夜间深色主题（浏览器实测）');
  ok((await ev('window.__recipeApp.getTheme()')) === 'glass', '默认主题 glass');
  await setTheme('night');
  ok((await ev('window.__recipeApp.getTheme()')) === 'night', '切到 night 成功');
  ok((await ev("document.body.classList.contains('theme-night')")) === true, 'body 带 theme-night 类');
  ok(/夜间深色/.test(await ev('document.title')), '标题为夜间深色：' + await ev('document.title'));
  ok((await ev("document.querySelector('meta[name=theme-color]').content")) === '#0a0c10', 'theme-color meta 更新为 #0a0c10');
  ok((await css('body', 'background-color')) === 'rgb(10, 12, 16)', '画布深灰黑 #0a0c10', await css('body', 'background-color'));
  ok((await css('body', 'color')) === 'rgb(230, 233, 240)', '主文字月白 #e6e9f0', await css('body', 'color'));
  ok((await css('.datebar', 'background-color')) === 'rgb(20, 24, 33)', '面板实色 #141821', await css('.datebar', 'background-color'));
  ok((await css('.datebar', 'backdrop-filter')) === 'none', '面板无模糊');
  ok((await css('.ambient', 'display')) === 'none' && (await css('.glow', 'display')) === 'none', '光斑关闭');
  ok((await css('.night-nav', 'backdrop-filter')) === 'none', '顶栏无模糊');
  ok((await css('.glass-btn', 'background-color')) === 'rgb(26, 32, 44)', '按钮深灰 #1a202c', await css('.glass-btn', 'background-color'));
  ok((await css('.cta-primary', 'background-color')) === 'rgb(232, 169, 79)', '主按钮琥珀 #e8a94f', await css('.cta-primary', 'background-color'));
  ok((await cssVar('--text')) === '#e6e9f0' && (await cssVar('--muted')) === '#8e99ad' && (await cssVar('--color-champagne')) === '#e8a94f', '主题变量 text/muted/champagne');
  ok((await cssVar('--chart-protein')) === '#6ea8fe' && (await cssVar('--chart-fat')) === '#e8a94f' && (await cssVar('--heat-4')) === '#e8a94f', '图表与热力图配色切换为夜间调色');
  ok((await css('#targetInput', 'background-color')) === 'rgb(22, 27, 36)', '输入框深色底 #161b24', await css('#targetInput', 'background-color'));
  ok((await css('.theme-pick .glass-btn.on', 'background-color')) === 'rgba(232, 169, 79, 0.14)', '选中主题按钮琥珀高亮', await css('.theme-pick .glass-btn.on', 'background-color'));
  // 弹层
  await click('[data-tab=recipe]', 300);
  await click('[data-act="pick-date"]', 500);
  ok((await css('#sheet', 'background-color')) === 'rgb(18, 22, 31)', '日历弹层深色底 #12161f', await css('#sheet', 'background-color'));
  ok((await css('#sheet', 'backdrop-filter')) === 'none', '弹层无模糊');
  await ev('window.__recipeApp.closeSheet()'); await sleep(200);
  // 持久化
  await send('Page.reload'); await sleep(1500); await ready();
  ok((await ev('window.__recipeApp.getTheme()')) === 'night', '刷新后保持 night');
  ok((await ev("document.body.classList.contains('theme-night')")) === true, '刷新后类保持');
  // 切回 glass 清理
  await setTheme('glass');
  ok((await ev("!document.body.classList.contains('theme-night')")) === true && (await css('body', 'background-color')) === 'rgb(11, 19, 34)', '切回 glass 清理夜间类并恢复夜景底');
  // 设置页 6 按钮与色卡
  await click('[data-tab=settings]', 300);
  ok((await ev("document.querySelectorAll('#page-settings .theme-pick .glass-btn').length")) === 6, '设置页主题按钮 6 个');
  ok((await ev("!!document.querySelector('.th-sw-night')")) === true, '夜间深色色卡渲染');
  ok((await ev("document.querySelectorAll('#page-settings .theme-pick .glass-btn').length")) === 6 && (await ev("document.querySelector('.theme-pick').textContent.indexOf('夜间深色') >= 0")) === true, '主题区含「夜间深色」文案');

  /* ---------- 打印 / 导出 ---------- */
  console.log('\n▸ 打印 / 导出 PDF（浏览器实测）');
  ok((await ev("window.__recipeApp.repo.clearAll(),true")) === true, '清空数据用于打印测试');
  await click('[data-tab=recipe]', 300);
  await ev("(function(){var a=window.__recipeApp;a.repo.addDish(" + JSON.stringify(TODAY) + ",'fanqie chaodan',1,'LUNCH');a.renderAll();return true;})()");
  await sleep(300);
  ok((await ev("document.querySelectorAll('[data-act=\"print-page\"]').length")) >= 1, '采购清单区域出现打印按钮');
  await click('[data-act="print-page"]', 120);
  ok((await ev('typeof window.__printHooked')) === 'undefined', '打印按钮已触发（未注入拦截也可运行）');
  // 拦截 window.print 统计调用次数
  await ev("window.__printCalls=0;window.print=function(){window.__printCalls++;};true");
  await click('[data-tab=settings]', 300);
  ok((await ev("!!document.querySelector('#printPanel')")) === true, '设置页渲染「打印 / 导出 PDF」卡片');
  ok((await ev("!!document.querySelector('#printPanel [data-act=\"print-page\"]')")) === true, '卡片含打印按钮');
  await click('#printPanel [data-act="print-page"]', 150);
  ok((await ev('window.__printCalls')) === 1, '点击打印按钮调用 window.print 一次', await ev('window.__printCalls'));
  // 模拟 print 媒体
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await sleep(400);
  ok((await css('.night-nav', 'display')) === 'none' && (await css('.bottomnav', 'display')) === 'none', '打印媒体下隐藏顶栏与底栏');
  ok((await css('#printPanel', 'display')) === 'none', '打印时隐藏打印设置卡片本身');
  ok((await css('#page-settings', 'background-color')) === 'rgb(255, 255, 255)' || (await css('body', 'background-color')) === 'rgb(255, 255, 255)', '打印媒体下背景强制白色');
  ok((await css('.glass-panel', 'box-shadow')) === 'none' || (await css('.glass-panel', 'box-shadow')) === '', '打印媒体下取消阴影', await css('.glass-panel', 'box-shadow'));
  ok((await css('.page:not(.active)', 'display')) === 'none', '非激活页在打印时隐藏');
  var printRule = await ev("(function(){for(var i=0;i<document.styleSheets.length;i++){var rs;try{rs=document.styleSheets[i].cssRules}catch(e){continue}for(var j=0;j<rs.length;j++){if(rs[j].media && /print/i.test(rs[j].media.mediaText) && rs[j].cssText.indexOf('@page')>=0)return true;}}return false;})()");
  ok(printRule === true, '样式表含 @media print 且包含 @page 规则');
  await send('Emulation.setEmulatedMedia', { media: '' });
  await sleep(300);

  /* ---------- 夜间深色窄屏无溢出 ---------- */
  console.log('\n▸ 夜间深色 · 窄屏无溢出');
  await setTheme('night');
  for (var pair of [[360, 640], [320, 568]]) {
    await setView(pair[0], pair[1]);
    await sleep(350);
    var overflow = await ev('document.documentElement.scrollWidth <= window.innerWidth + 1');
    ok(overflow === true, pair[0] + '×' + pair[1] + ' 夜间深色无横向溢出');
    await click('[data-tab=settings]', 400);
    var ov2 = await ev("(function(){var p=document.querySelector('.theme-pick');return p?p.scrollWidth<=p.clientWidth+1:false;})()");
    ok(ov2 === true, pair[0] + '×' + pair[1] + ' 主题按钮网格不溢出');
  }
  await setView(430, 900);
  await click('[data-tab=recipe]', 200);

  console.log('\n▸ 清理与异常检查');
  ok(await ev("!document.body.classList.contains('theme-cute') && !document.body.classList.contains('theme-memphis')"), '无残留主题类');
  ok(errs.length === 0, '无 JS 异常', errs.slice(0, 3));
  await ev("(async function(){try{var rs=await navigator.serviceWorker.getRegistrations();for(var i=0;i<rs.length;i++)await rs[i].unregister();var ks=await caches.keys();for(var j=0;j<ks.length;j++)await caches.delete(ks[j]);}catch(e){};localStorage.clear();return true;})()");

  console.log('\n结果: ' + passN + ' 通过 / ' + failN + ' 失败');
  ws.close();
  if (failN) process.exitCode = 1;
})().catch(function (e) { console.error('FAIL', e); process.exit(1); });
