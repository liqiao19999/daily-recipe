/*
 * 双设备实时同步端到端验收：两个独立浏览器 profile，A 可编辑 / B 只读
 * 前置：
 *   1) node build-preview.js
 *   2) 用 workbuddy_sites_deploy 发布 web/ 目录
 *   3) 启动两个调试浏览器（端口 9331 / 9332，各自独立 user-data-dir）：
 *      msedge.exe --headless=new --disable-gpu --disable-extensions \
 *        --remote-debugging-port=9331 --user-data-dir=<独立目录> --no-first-run about:blank
 *      （9332 同理，换 user-data-dir）
 *   4) SITE_URL=<发布地址> node verify-two-device-sync.js
 *      发布地址必须是完整分享链接（带 sharecode 参数），否则网关会拦截
 */
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function pass(n, ok, msg) { console.log((ok ? '✓' : '✗') + ' ' + n + ' ' + msg); if (!ok) process.exitCode = 1; }

var URL = process.env.SITE_URL || 'https://daily-recipe-12229.app.workbuddy.host/?sharecode=ODWETA66EV';
var ports = [9331, 9332];
if (!/sharecode=/.test(URL)) { console.error('SITE_URL 必须是完整分享链接（带 sharecode 参数）'); process.exit(1); }

async function connect(port) {
  var targets = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
  var page = targets.filter(function (t) { return t.type === 'page'; })[0];
  var ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });
  var seq = 0, pending = {};
  ws.onmessage = function (ev) { var m = JSON.parse(ev.data); if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; } };
  function send(m, p) { return new Promise(function (res) { var id = ++seq; pending[id] = res; ws.send(JSON.stringify({ id: id, method: m, params: p || {} })); }); }
  async function js(e) {
    var r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) return { __err: JSON.stringify(r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text) };
    return r.result && r.result.result && r.result.result.value;
  }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  return { ws: ws, js: js, send: send };
}

async function ready(ctx, label) {
  for (var k = 0; k < 30; k++) {
    var r = await ctx.js('({app:!!window.__recipeApp,state:document.readyState,href:location.href})');
    if (r && r.app) return r;
    await sleep(500);
  }
  throw new Error(label + ' 页面始终未就绪: ' + JSON.stringify(r));
}

async function main() {
  var A = await connect(9331), B = await connect(9332);
  try {
    await A.send('Page.navigate', { url: URL });
    await B.send('Page.navigate', { url: URL });
    var ra = await ready(A, 'A'), rb = await ready(B, 'B');
    pass('0 两个设备页面加载', !ra.__err && !rb.__err, '');

    var date = '2026-12-18';
    var dishId = await A.js('window.RecipeCore.BUILTIN_DISHES[0].id');
    var dish2 = await A.js('window.RecipeCore.BUILTIN_DISHES[1].id');

    // A 清空本地 → 刷新 → 加一道菜 → 创建房间
    await A.js('localStorage.clear();location.reload()');
    await ready(A, 'A-reload');
    await A.js('(function(){var a=window.__recipeApp;a.repo.addDish(' + JSON.stringify(date) + ',' + JSON.stringify(dishId) + ',2,"LUNCH");a.renderAll();})()');
    var created = await A.js('window.__recipeApp.SHARE.createRoom().then(function(r){return {code:r.room_code,keyLen:(r.room_key||"").length};},function(e){return {err:String(e&&e.message||e)};})');
    pass('1 A 创建房间', !!(created && created.code && created.keyLen === 64), JSON.stringify(created));
    await sleep(1800); // 等自动推送

    // B 清空本地 → 刷新 → 用房间码只读加入
    await B.js('localStorage.clear();location.reload()');
    await ready(B, 'B-reload');
    var joined = await B.js('window.__recipeApp.SHARE.join(' + JSON.stringify(created.code) + ').then(function(){return {ok:true};},function(e){return {ok:false,err:String(e&&e.message||e)};})');
    pass('2 B 只读加入', joined && joined.ok === true, JSON.stringify(joined));
    var bState = await B.js('window.__recipeApp.SHARE.state()');
    pass('3 B 无编辑密钥', bState && bState.session && !bState.session.key, 'key=' + (bState && bState.session && bState.session.key));
    var bPlan = await B.js('(function(){var x=window.__recipeApp.repo.getDay(' + JSON.stringify(date) + ');return {n:x.length,first:x[0]&&x[0].dishId};})()');
    pass('4 B 同步到 A 的菜', bPlan && bPlan.n >= 1 && bPlan.first === dishId, JSON.stringify(bPlan));

    // B 无密钥不能推送（前端直接返回）
    await B.js('window.__recipeApp.SHARE.push()');
    await sleep(1200);
    var bState2 = await B.js('window.__recipeApp.SHARE.state()');
    pass('5 B 无密钥不推送', bState2 && bState2.status !== 'syncing' && !bState2.error, JSON.stringify({ status: bState2 && bState2.status, error: bState2 && bState2.error }));

    // A 再加一道菜，等 B 轮询同步
    await A.js('(function(){var a=window.__recipeApp;a.repo.addDish(' + JSON.stringify(date) + ',' + JSON.stringify(dish2) + ',1,"DINNER");a.renderAll();})()');
    await sleep(2500);
    var aCount = await A.js('window.__recipeApp.repo.getDay(' + JSON.stringify(date) + ').length');
    pass('6 A 端已有 2 道以上', aCount >= 2, 'count=' + aCount);
    var bCount = 0;
    for (var t = 0; t < 14; t++) {
      await sleep(1000);
      bCount = await B.js('window.__recipeApp.repo.getDay(' + JSON.stringify(date) + ').length');
      if (bCount >= 2) break;
    }
    pass('7 B 自动轮询同步到新菜', bCount >= 2, 'B count=' + bCount);

    var links = await A.js('({read:window.__recipeApp.SHARE.readLink(),editLen:(window.__recipeApp.SHARE.editLink()||"").length})');
    pass('8 只读链接含 room 不含 key', links && /room=/.test(links.read) && !/key=/.test(links.read) && links.editLen > 0, JSON.stringify(links));

    await A.js('window.__recipeApp.SHARE.leave()');
    console.log('\n测试房间码:', created.code);
  } finally {
    A.ws.close(); B.ws.close();
  }
}
main().catch(function (e) { console.error('FAIL', e); process.exit(1); });
