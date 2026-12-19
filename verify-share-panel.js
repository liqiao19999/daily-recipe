/* 共享面板 UI 验收（本地原型）：面板结构、内置配置免填写、两态切换、无 JS 异常。
 * 真正的云端读写由 verify-two-device-sync.js 在线上验收。
 * 前置：node build-preview.js + node serve.js（8733）
 */
var fs = require('fs');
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
      var txt = (d.exception && d.exception.description) || d.text || '';
      if (d.url && /workbuddy\.host|supabase/.test(d.url)) return; // 忽略云端网络异步异常
      errs.push('EXC ' + txt);
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      var c = m.params.args.map(function (a) { return a.value || a.description; }).join(' ');
      if (/Failed to load resource|net::ERR/.test(c)) return;
      errs.push('CON ' + c);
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

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });

  console.log('\n▸ 未加入状态');
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1400);
  await ev("document.querySelector('[data-tab=settings]').click()");
  await sleep(400);
  ok(await ev("!!document.querySelector('#sharePanel')") === true, '共享面板存在');
  var title = await ev("document.querySelector('#sharePanel .panel-title').textContent");
  ok(/一起记/.test(title || ''), '标题正确', title);
  ok(await ev("!!document.querySelector('[data-act=share-create]')") === true, '有「创建共享房间」按钮');
  ok(await ev("!!document.querySelector('[data-act=share-join]')") === true, '有「输入房间码加入」按钮');
  ok(await ev("!document.querySelector('#shareUrlInput') && !document.querySelector('#shareKeyInput')") === true, '内置配置：无 URL/key 输入框');
  ok(await ev("!document.querySelector('[data-act=share-save-cfg]')") === true, '内置配置：无「保存配置」按钮');
  ok(await ev("window.__recipeApp.SHARE.state().cfg && window.__recipeApp.SHARE.state().cfg.endpoint.indexOf('workbuddy.host')>0") === true, '云端 endpoint 已内置');
  var st0 = await ev("document.querySelector('#shareStatusLine')&&document.querySelector('#shareStatusLine').textContent");
  ok(/未加入|未配置/.test(st0 || ''), '状态行显示未加入', st0);

  console.log('\n▸ 加入弹层与无效码提示');
  await ev("document.querySelector('[data-act=share-join]').click()");
  await sleep(400);
  ok(await ev("!!document.querySelector('#joinCode')") === true, '弹出房间码输入层');
  ok(await ev("!!document.querySelector('#joinKey')") === true, '附带密钥输入框（只读可留空）');
  var sheetTitle = await ev("document.querySelector('#sheet .st').textContent");
  ok(/加入共享房间/.test(sheetTitle || ''), '弹层标题正确', sheetTitle);
  await ev("document.querySelector('[data-act=close-sheet]').click()");
  await sleep(300);
  var badJoin = await ev("window.__recipeApp.SHARE.join('ZZZZZZ','').then(function(){return 'ok';},function(e){return 'rejected:'+e.message;})");
  ok(/rejected/.test(String(badJoin)), '不存在的房间码被拒绝', badJoin);

  console.log('\n▸ 已加入状态（注入会话，测 UI 分支）');
  await ev("localStorage.setItem('recipe_share_session_v1',JSON.stringify({code:'ABC123',key:'k'.repeat(64),rev:1}))");
  await send('Page.reload'); await sleep(1500);
  await ev("document.querySelector('[data-tab=settings]').click()");
  await sleep(400);
  var codeTxt = await ev("document.querySelector('#sharePanel .share-code')&&document.querySelector('#sharePanel .share-code').textContent");
  ok(codeTxt === 'ABC123', '显示 6 位房间码', codeTxt);
  ok(await ev("!!document.querySelector('[data-act=share-copy-read]') && !!document.querySelector('[data-act=share-copy-edit]')") === true, '有复制只读/编辑链接按钮');
  ok(await ev("!!document.querySelector('[data-act=share-pull]') && !!document.querySelector('[data-act=share-leave]')") === true, '有立即同步/退出共享按钮');
  ok(await ev("!/只读模式/.test(document.querySelector('#sharePanel').textContent)") === true, '有编辑密钥时不显示只读警告');

  console.log('\n▸ 只读状态');
  await ev("localStorage.setItem('recipe_share_session_v1',JSON.stringify({code:'ABC123',key:'',rev:1}))");
  await send('Page.reload'); await sleep(1500);
  await ev("document.querySelector('[data-tab=settings]').click()");
  await sleep(400);
  ok(await ev("/只读模式/.test(document.querySelector('#sharePanel').textContent)") === true, '无密钥时显示只读警告');

  console.log('\n▸ 截图与异常检查');
  var r = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('shot-share-panel.png', Buffer.from(r.result.data, 'base64'));
  ok(errs.length === 0, '无 JS 异常', errs.slice(0, 3));
  await ev('localStorage.clear()');

  console.log('\n结果: ' + passN + ' 通过 / ' + failN + ' 失败');
  ws.close();
  if (failN) process.exitCode = 1;
}
main().catch(function (e) { console.error('FAIL', e); process.exit(1); });
