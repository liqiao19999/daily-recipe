/* 「记一餐」日期选择验收：选择记录日期、返回/取消、写入正确日期、主日期选择不受影响、四主题样式。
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
  async function text(sel) {
    return ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");return e?e.textContent.trim():null;})()");
  }
  async function ready() {
    for (var k = 0; k < 30; k++) {
      var r = await ev('!!window.__recipeApp');
      if (r === true) return;
      await sleep(300);
    }
    throw new Error('页面未就绪');
  }
  async function click(sel) {
    await ev("(function(){var e=document.querySelector(" + JSON.stringify(sel) + ");if(e)e.click();})()");
  }

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1400);
  await ready();

  var ctx = await ev("(function(){var C=window.RecipeCore;var t=C.todayStr();var d=C.parseDate(t);var day=d.getDate()===1?2:1;var p=String(day);if(p.length<2)p='0'+p;var target=t.slice(0,8)+p;return {today:t,target:target,todayLabel:C.formatDate(t),targetLabel:C.formatDate(target),targetFull:C.formatFullDate(target),todayCount:window.__recipeApp.repo.getDay(t).length,todayHasRec:window.__recipeApp.repo.recordedDates().indexOf(t)>=0};})()");
  console.log('\n▸ 测试日期：今天 ' + ctx.today + '，目标 ' + ctx.target);

  console.log('\n▸ 打开「记一餐」默认日期');
  await click('[data-act=add]');
  await sleep(350);
  ok(await ev('!!document.querySelector(".sheet .add-date-btn")') === true, '记一餐弹层出现记录日期按钮');
  ok(await text('.add-date-btn .adb-main') === ctx.todayLabel, '默认显示当前查看日期', await text('.add-date-btn .adb-main'));
  var sub0 = await text('.add-date-btn .adb-sub') || '';
  ok(sub0.indexOf('今天') >= 0 && sub0.indexOf('当前查看的日期') >= 0 && sub0.indexOf('点击更换日期') >= 0, '副标题提示今天/当前查看日期/可更换', sub0);
  ok(await ev('window.__recipeApp.state.addDate') === ctx.today, 'state.addDate 初始为今天');
  ok(await css('.add-date-btn', 'width') === '374px' || (await css('.add-date-btn', 'display')) === 'flex', '按钮为整行弹性布局');

  console.log('\n▸ 从记一餐进入日期选择器');
  await click('.add-date-btn');
  await sleep(350);
  ok(await ev('!!document.querySelector(".date-sheet")') === true, '打开日期选择弹层');
  ok(await text('.date-sheet .st') === '选择记录日期', '标题为「选择记录日期」', await text('.date-sheet .st'));
  var sum = await text('.cal-summary .cs-s') || '';
  ok(sum.indexOf('将记入这一天') >= 0, '摘要提示将记入这一天', sum);
  ok(await ev('(function(){var s=document.querySelector(".cal-cell.sel");return s?s.getAttribute("data-date"):null;})()') === ctx.today, '当前选中今天');
  ok(await ev('!!document.querySelector(".cal-foot [data-act=add-date-cancel]")') === true, '底部为「返回记一餐」而非取消');
  ok(await css('.date-sheet', 'height') !== 'auto', '日期弹层保持固定高度');

  console.log('\n▸ 选择目标日期');
  await click('.cal-cell[data-act=cal-pick-day][data-date="' + ctx.target + '"]');
  await sleep(350);
  ok(await ev('!!document.querySelector(".sheet .pick-list")') === true, '选完日期回到记一餐弹层');
  ok(await ev('window.__recipeApp.state.addDate') === ctx.target, 'state.addDate 更新为目标日期');
  ok(await ev('window.__recipeApp.state.date') === ctx.today, '主查看日期未被改动');
  ok(await text('.add-date-btn .adb-main') === ctx.targetLabel, '按钮主文本显示目标日期', await text('.add-date-btn .adb-main'));
  var sub1 = await text('.add-date-btn .adb-sub') || '';
  ok(sub1.indexOf('今天') < 0 && sub1.indexOf('点击更换日期') >= 0, '副标题不再含「今天」', sub1);

  console.log('\n▸ 返回记一餐 / 取消不丢失日期');
  await click('.add-date-btn');
  await sleep(300);
  await click('[data-act=add-date-cancel]');
  await sleep(300);
  ok(await ev('!!document.querySelector(".sheet .pick-list")') === true, '点「返回记一餐」回到记一餐弹层');
  ok(await ev('window.__recipeApp.state.addDate') === ctx.target, '返回后已选日期保留');

  console.log('\n▸ 选完餐次再重开弹层，日期仍保持');
  await click('[data-act=pick-meal][data-meal=DINNER]');
  await sleep(250);
  ok(await ev('window.__recipeApp.state.addMeal') === 'DINNER', '餐次切到晚餐');
  ok(await ev('window.__recipeApp.state.addDate') === ctx.target, '重开弹层后日期未被重置');
  ok(await text('.add-date-btn .adb-main') === ctx.targetLabel, '按钮仍显示目标日期');

  console.log('\n▸ 添加到所选日期');
  var firstDish = await ev('(function(){var e=document.querySelector(".pick");return e?{id:e.getAttribute("data-id"),name:(e.querySelector(".pn b")||{}).textContent}:null;})()');
  ok(!!firstDish && !!firstDish.id, '菜品列表有可选项', firstDish);
  await click('.pick');
  await sleep(450);
  ok(await ev('window.__recipeApp.state.date') === ctx.target, '添加后主视图切到目标日期');
  ok(await ev('(function(){var g=window.__recipeApp.repo.getDay(arguments[0]||"' + ctx.target + '");return g.length;})()') >= 1, '目标日期写入 1 条记录');
  ok(await ev('window.__recipeApp.repo.getDay("' + ctx.today + '").length') === ctx.todayCount, '今天记录数未变化', { now: await ev('window.__recipeApp.repo.getDay("' + ctx.today + '").length'), before: ctx.todayCount });
  var dayEntry = await ev('(function(){var g=window.__recipeApp.repo.getDay("' + ctx.target + '");return g[0];})()');
  ok(dayEntry && dayEntry.mealType === 'DINNER', '记录的餐次为晚餐', dayEntry && dayEntry.mealType);
  var toast1 = await text('#toast') || '';
  ok(toast1.indexOf('已添加到') >= 0 && toast1.indexOf(ctx.targetLabel) >= 0, '提示语含目标日期', toast1);
  ok((await text('#dateMain')) === ctx.targetFull, '日期条更新为目标日期', await text('#dateMain'));
  ok(await ev('!!document.querySelector(".date-sheet")') === false && await ev('!!document.querySelector("#sheetBackdrop.open")') === false, '弹层已关闭');

  console.log('\n▸ 不更换日期直接添加，记到当前查看日期');
  await click('[data-act=add]');
  await sleep(300);
  ok(await ev('window.__recipeApp.state.addDate') === ctx.target, '再次打开记一餐，默认日期跟随当前查看日期');
  await click('[data-act=pick-meal][data-meal=LUNCH]');
  await sleep(250);
  var before = await ev('window.__recipeApp.repo.getDay("' + ctx.target + '").length');
  await click('.pick');
  await sleep(400);
  ok(await ev('window.__recipeApp.repo.getDay("' + ctx.target + '").length') === before + 1, '直接添加记到当前查看日期（目标日期）');
  ok(await ev('window.__recipeApp.repo.getDay("' + ctx.today + '").length') === ctx.todayCount, '今天记录数仍未变化');

  console.log('\n▸ 「回到今天」在记一餐模式下生效');
  await click('[data-act=add]');
  await sleep(300);
  await click('.add-date-btn');
  await sleep(300);
  await click('[data-act=cal-today]');
  await sleep(300);
  ok(await ev('!!document.querySelector(".sheet .pick-list")') === true, '点回到今天后返回记一餐弹层');
  ok(await ev('window.__recipeApp.state.addDate') === ctx.today, 'state.addDate 变为今天');
  ok((await text('.add-date-btn .adb-main')) === ctx.todayLabel, '按钮显示今天');
  var subT = await text('.add-date-btn .adb-sub') || '';
  var expectSubT = ['今天', ctx.todayHasRec ? '已有记录' : null, '点击更换日期'].filter(Boolean).join(' · ');
  ok(subT === expectSubT, '副标题正确反映今天与记录状态', { got: subT, want: expectSubT });
  await click('[data-act=close-sheet]');
  await sleep(250);

  console.log('\n▸ 全局日期条的选择器不受影响');
  await click('[data-act=pick-date]');
  await sleep(350);
  ok((await text('.date-sheet .st')) === '选择日期', '全局日期选择器标题仍为「选择日期」');
  ok(await ev('!!document.querySelector(".cal-foot [data-act=close-sheet]")') === true, '全局日期选择器保留「取消」按钮');
  await click('.cal-cell[data-act=cal-pick-day][data-date="' + ctx.today + '"]');
  await sleep(350);
  ok(await ev('window.__recipeApp.state.date') === ctx.today, '全局选日期切换主视图到所选日');
  ok(await ev('!!document.querySelector("#sheetBackdrop.open")') === false, '全局选日期后弹层关闭');
  ok(await ev('window.__recipeApp.state.addDate') === ctx.today, '全局选日期不改动记一餐日期');

  console.log('\n▸ 四主题下的记录日期按钮样式');
  await click('[data-act=add]');
  await sleep(300);
  var styles = {};
  var themes = ['glass', 'soft', 'memphis', 'korean', 'cute'];
  for (var i = 0; i < themes.length; i++) {
    await ev('window.__recipeApp.applyTheme("' + themes[i] + '", false)');
    await sleep(600);
    styles[themes[i]] = {
      radius: await css('.add-date-btn', 'border-radius'),
      bg: await css('.add-date-btn', 'background-color'),
      borderStyle: await css('.add-date-btn', 'border-top-style'),
      borderColor: await css('.add-date-btn', 'border-top-color'),
      borderWidth: await css('.add-date-btn', 'border-top-width'),
      mainColor: await css('.add-date-btn .adb-main', 'color')
    };
  }
  console.log('    样式:', JSON.stringify(styles));
  ok(styles.soft.radius === '16px' && styles.soft.bg === 'rgb(255, 255, 255)' && styles.soft.borderStyle === 'none' && styles.soft.mainColor === 'rgb(31, 41, 55)', '柔和主题：白底 + 16px 圆角 + 无边框 + 深灰文字');
  ok(styles.memphis.borderStyle === 'solid' && parseFloat(styles.memphis.borderWidth) >= 3 && styles.memphis.radius === '0px' && styles.memphis.borderColor === 'rgb(0, 0, 0)' && styles.memphis.bg === 'rgb(255, 253, 246)', '孟菲斯主题：3px 实线黑边 + 0 圆角 + 暖白底');
  ok(styles.korean.radius === '16px' && styles.korean.bg === 'rgb(255, 255, 255)', '韩式主题：白底 + 16px 圆角');
  ok(styles.cute.radius === '18px' && styles.cute.bg === 'rgb(255, 255, 255)' && styles.cute.borderColor === 'rgb(251, 207, 232)', '可爱主题：白底 + 18px 圆角 + 粉边');
  ok(styles.glass.radius === '16px' && styles.glass.bg !== styles.korean.bg, '玻璃主题：半透明底 + 16px 圆角');
  await ev('window.__recipeApp.applyTheme("glass", false)');
  await sleep(300);
  await click('[data-act=close-sheet]');
  await sleep(200);

  ok(errs.length === 0, '全程无 JS 异常', errs.slice(0, 2));

  console.log('\n结果：通过 ' + passN + ' 项，失败 ' + failN + ' 项');
  ws.close();
  process.exit(failN ? 1 : 0);
}
main().catch(function (e) { console.error('脚本失败:', e); process.exit(2); });
