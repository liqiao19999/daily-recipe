/* v0.0.0.07 验收：冰箱库存与菜谱管理独立为「管理」页面
 *   1) 底部新增「管理」标签（5 标签），独立页面 #page-manage，管理页不显示全局日期条
 *   2) 设置页不再显示「食材营养库」「冰箱与菜谱管理」入口卡片，两张卡片全部移入管理页
 *   3) 冰箱库存在管理页内联管理：加入 / 不限量 / 数量合并 / 刷新保持 / 二次确认移除与清空
 *   4) 菜谱管理：菜谱明细管理入口（返回管理页）、新建与删除自定义菜品、计数联动
 *   5) 食材营养库在管理页内提供查看/编辑、导入与统计口径；从营养库进入菜谱明细管理仍返回营养库
 *   6) 四主题下管理页布局正常无溢出
 * 前置：node build-preview.js + node serve.js（8733）+ 调试浏览器 9223
 */
var C = require('./recipe-core.js');
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var passN = 0, failN = 0;
function ok(cond, label, extra) {
  if (cond) { passN++; console.log('  ✓ ' + label); }
  else { failN++; console.log('  ✗ ' + label + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
}

console.log('\n▸ 版本与核心');
ok(C.APP_VERSION === 'v0.0.0.07', '核心版本为 v0.0.0.07', C.APP_VERSION);
ok(typeof C.Repository.prototype.addPantryItem === 'function' && typeof C.Repository.prototype.saveDishDetails === 'function', '核心保留冰箱库存与菜谱明细接口');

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
    if (r.result && r.result.exceptionDetails) return { __err: (r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description) || r.result.exceptionDetails.text };
    return r.result && r.result.result && r.result.result.value;
  }
  async function ready() {
    for (var k = 0; k < 30; k++) { if ((await ev('!!window.__recipeApp')) === true) return; await sleep(300); }
    throw new Error('页面未就绪');
  }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 900, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.07.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1500);
  await ready();
  ok((await ev('document.title')).indexOf('v0.0.0.07') >= 0, '页面标题版本号为 v0.0.0.07', await ev('document.title'));

  /* ---------- 导航与独立页面 ---------- */
  console.log('\n▸ 底部导航与独立管理页');
  var navInfo = await ev("(function(){var ns=[].slice.call(document.querySelectorAll('.bottomnav .nav'));return {n:ns.length,labels:ns.map(function(b){return b.getAttribute('data-tab')+':'+b.textContent.trim();}),active:document.querySelector('.nav.active').getAttribute('data-tab'),hasPage:!!document.querySelector('#page-manage'),cls:document.body.classList.contains('tab-manage')};})()");
  ok(navInfo.n === 5, '底部导航共 5 个标签', navInfo.labels);
  ok(navInfo.labels[3].indexOf('manage:') === 0 && navInfo.labels[3].indexOf('管理') >= 0 && navInfo.labels[4].indexOf('settings:') === 0, '「管理」标签位于建议与设置之间', navInfo.labels);
  ok(navInfo.hasPage && navInfo.active === 'recipe' && !navInfo.cls, '初始停留在食谱页，管理页已就绪', navInfo);

  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(350);
  var m1 = await ev("(function(){var p=document.querySelector('#page-manage');var r=p.getBoundingClientRect();return {tab:window.__recipeApp.state.tab,active:p.classList.contains('active'),activeCount:document.querySelectorAll('.page.active').length,cls:document.body.classList.contains('tab-manage'),datebar:getComputedStyle(document.querySelector('.datebar')).display,title:p.querySelector('.sec-title').textContent,pantry:!!p.querySelector('#pantryPanel #pantryName'),dish:!!p.querySelector('#dishManagePanel'),sheetOpen:document.querySelector('#sheetBackdrop').classList.contains('open'),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,w:Math.round(r.width)};})()");
  ok(m1.tab === 'manage' && m1.active && m1.activeCount === 1 && m1.cls, '点「管理」打开独立页面 #page-manage', m1);
  ok(m1.datebar === 'none', '管理页不显示全局日期条（独立页面）', m1.datebar);
  ok(m1.title === '冰箱与菜谱管理' && m1.pantry && m1.dish && !m1.sheetOpen, '管理页标题为「冰箱与菜谱管理」，含冰箱库存与菜谱管理两块且不弹层', m1);
  ok(m1.overflow <= 0 && m1.w > 250, '管理页无横向溢出', m1);

  var m2 = await ev("(function(){var p=document.querySelector('#page-manage');return {pantryTitle:p.querySelector('#pantryPanel .panel-title').textContent,empty:!!p.querySelector('#pantryPanel .ws-empty'),form:!!p.querySelector('#pantryName')&&!!p.querySelector('#pantryAmount')&&!!p.querySelector('#pantryUnit')&&!!p.querySelector('#pantryPanel [data-act=pantry-add]'),dishHint:p.querySelector('#dishManagePanel .hint').textContent,dishEntries:[].slice.call(p.querySelectorAll('#dishManagePanel .lib-entry')).map(function(e){return e.getAttribute('data-act');}),group:p.querySelector('#dishManagePanel .group-label').textContent,customHint:p.querySelector('#dishManagePanel').textContent.indexOf('还没有自定义菜品')>=0};})()");
  ok(m2.pantryTitle.indexOf('冰箱库存 (0)') >= 0 && m2.empty && m2.form, '冰箱库存区块：标题带计数、空状态提示与加入表单齐全', m2);
  ok(m2.dishHint.indexOf('441') >= 0 && m2.dishEntries.join(',') === 'dish-lib,new-custom', '菜谱管理区块：提示 441 道菜谱，提供菜谱明细管理与新建自定义菜品入口', m2);
  ok(m2.group.indexOf('自定义菜品 (0)') >= 0 && m2.customHint, '自定义菜品列表为空并给出提示', m2);

  /* ---------- 设置页不再出现这两个功能块 ---------- */
  console.log('\n▸ 设置页移除食材营养库与冰箱管理入口');
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(350);
  var s1 = await ev("(function(){var s=document.querySelector('#page-settings');return {active:s.classList.contains('active'),cls:document.body.classList.contains('tab-manage'),hasPantryInput:!!s.querySelector('#pantryName'),hasPantryOpen:!!s.querySelector('[data-act=pantry-open]'),hasNewCustom:!!s.querySelector('[data-act=new-custom]'),hasCustomRow:!!s.querySelector('.custom-row'),hasGoManage:!!s.querySelector('[data-act=go-manage]'),hasIngLib:!!s.querySelector('[data-act=ing-lib]'),hasIngImport:!!s.querySelector('[data-act=ing-import]'),hasIngMode:!!s.querySelector('[data-act=ing-mode]'),hasManageCard:s.textContent.indexOf('冰箱与菜谱管理')>=0,hasLibCard:s.textContent.indexOf('食材营养库')>=0};})()");
  ok(s1.active && !s1.cls, '切回设置页后恢复日期条显示状态', s1);
  ok(!s1.hasPantryInput && !s1.hasPantryOpen && !s1.hasNewCustom && !s1.hasCustomRow, '设置页不再内嵌冰箱库存输入与自定义菜品管理', s1);
  ok(!s1.hasGoManage && !s1.hasManageCard && !s1.hasIngLib && !s1.hasIngImport && !s1.hasIngMode && !s1.hasLibCard, '设置页不再显示「食材营养库」与「冰箱与菜谱管理」两张卡片', s1);

  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(350);
  var s2 = await ev("(function(){var p=document.querySelector('#page-manage');var sum=p.querySelector('#manageSummary');var lib=p.querySelector('#ingNutriPanel');return {tab:window.__recipeApp.state.tab,manageActive:p.classList.contains('active'),settingsActive:document.querySelector('#page-settings').classList.contains('active'),navActive:document.querySelector('.nav.active').getAttribute('data-tab'),cls:document.body.classList.contains('tab-manage'),datebar:getComputedStyle(document.querySelector('.datebar')).display,sumTxt:sum?sum.textContent:'',libBtn:[].slice.call(p.querySelectorAll('#ingNutriPanel [data-act]')).map(function(b){return b.getAttribute('data-act');}).join(','),libHint:lib?lib.textContent:''};})()");
  ok(s2.tab === 'manage' && s2.manageActive && !s2.settingsActive && s2.navActive === 'manage' && s2.cls && s2.datebar === 'none', '切到管理标签并高亮', s2);
  ok(s2.sumTxt.indexOf('冰箱与菜谱管理') >= 0 && s2.sumTxt.indexOf('冰箱库存 0 项') >= 0 && s2.sumTxt.indexOf('菜谱 441 道') >= 0 && s2.sumTxt.indexOf('自定义 0 道') >= 0 && s2.sumTxt.indexOf('进入管理页') < 0, '管理页顶部显示「冰箱与菜谱管理」概览与三项计数（无跳转按钮）', s2.sumTxt);
  ok(s2.libBtn.indexOf('ing-lib') >= 0 && s2.libBtn.indexOf('ing-import') >= 0 && s2.libBtn.indexOf('ing-mode') >= 0 && s2.libHint.indexOf('441 道内置菜') >= 0, '管理页新增「食材营养库」卡片：查看/编辑、导入与统计口径齐全', s2);

  /* ---------- 冰箱库存内联管理 ---------- */
  console.log('\n▸ 冰箱库存：管理页内联加入 / 数量 / 持久化');
  await ev("(function(){document.querySelector('#pantryName').value='五花肉';document.querySelector('#pantryAmount').value='';document.querySelector('#pantryUnit').value='g';document.querySelector('#page-manage [data-act=pantry-add]').click();})()"); await sleep(400);
  var p1 = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');var r=rows[0];return {n:rows.length,txt:r?r.textContent:'',title:document.querySelector('#pantryPanel .panel-title').textContent,reset:document.querySelector('#pantryName').value,ls:JSON.parse(localStorage.getItem('_pantry')||'[]')};})()");
  ok(p1.n === 1 && p1.txt.indexOf('五花肉') >= 0 && p1.txt.indexOf('不限量') >= 0 && p1.title.indexOf('冰箱库存 (1)') >= 0, '加入不限量食材「五花肉」并更新计数', p1);
  ok(p1.reset === '' && p1.ls.length === 1, '加入后清空输入框并写入本地存储', p1.ls);

  await ev("(function(){document.querySelector('#pantryName').value='鸡蛋';document.querySelector('#pantryAmount').value='2';document.querySelector('#pantryUnit').value='个';document.querySelector('#page-manage [data-act=pantry-add]').click();})()"); await sleep(400);
  var p2 = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');return {n:rows.length,txts:[].slice.call(rows).map(function(r){return r.textContent;}),title:document.querySelector('#pantryPanel .panel-title').textContent};})()");
  ok(p2.n === 2 && p2.txts.some(function (x) { return x.indexOf('鸡蛋') >= 0 && x.indexOf('2个') >= 0; }) && p2.title.indexOf('冰箱库存 (2)') >= 0, '带数量加入「鸡蛋 2 个」', p2);

  await ev("(function(){document.querySelector('#pantryName').value='鸡蛋';document.querySelector('#pantryAmount').value='1';document.querySelector('#pantryUnit').value='个';document.querySelector('#page-manage [data-act=pantry-add]').click();})()"); await sleep(400);
  var p3 = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');return {n:rows.length,txts:[].slice.call(rows).map(function(r){return r.textContent;})};})()");
  ok(p3.n === 2 && p3.txts.some(function (x) { return x.indexOf('鸡蛋') >= 0 && x.indexOf('3个') >= 0; }), '同名食材累加数量（2 个 + 1 个 = 3 个）', p3);

  /* 刷新保持 */
  await ev('location.reload()'); await sleep(1500); await ready();
  ok((await ev("document.querySelector('.nav.active').getAttribute('data-tab')")) === 'recipe' && (await ev("getComputedStyle(document.querySelector('.datebar')).display")) !== 'none', '刷新后回到食谱页并恢复日期条');
  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(350);
  var p4 = await ev("(function(){return {n:document.querySelectorAll('#page-manage .pantry-row').length,title:document.querySelector('#pantryPanel .panel-title').textContent};})()");
  ok(p4.n === 2 && p4.title.indexOf('冰箱库存 (2)') >= 0, '刷新后冰箱库存仍在（2 项）', p4);

  /* 移除 / 清空：二次确认，取消不生效 */
  console.log('\n▸ 冰箱库存：移除 / 清空二次确认');
  await ev("(function(){var b=[].slice.call(document.querySelectorAll('#page-manage [data-act=pantry-remove]')).filter(function(x){return x.getAttribute('data-name')==='五花肉';})[0];b.click();})()"); await sleep(350);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '移除库存食材' && await ev("!!document.querySelector('#sheet .confirm-warn')") === true, '移除食材先弹二次确认');
  await ev("document.querySelector('#sheet [data-act=close-sheet]').click()"); await sleep(300);
  ok((await ev("document.querySelectorAll('#page-manage .pantry-row').length")) === 2, '取消确认后库存不变（仍 2 项）');
  await ev("(function(){var b=[].slice.call(document.querySelectorAll('#page-manage [data-act=pantry-remove]')).filter(function(x){return x.getAttribute('data-name')==='五花肉';})[0];b.click();})()"); await sleep(350);
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(500);
  var p5 = await ev("(function(){var rows=document.querySelectorAll('#page-manage .pantry-row');return {n:rows.length,txt:rows[0]?rows[0].textContent:'',title:document.querySelector('#pantryPanel .panel-title').textContent,sheetOpen:document.querySelector('#sheetBackdrop').classList.contains('open'),tab:window.__recipeApp.state.tab};})()");
  ok(p5.n === 1 && p5.txt.indexOf('鸡蛋') >= 0 && p5.title.indexOf('冰箱库存 (1)') >= 0 && !p5.sheetOpen && p5.tab === 'manage', '确认后移除「五花肉」并留在管理页', p5);

  await ev("document.querySelector('#page-manage [data-act=pantry-clear]').click()"); await sleep(350);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '清空冰箱库存', '清空库存先弹二次确认');
  await ev("document.querySelector('#sheet [data-act=close-sheet]').click()"); await sleep(300);
  ok((await ev("document.querySelectorAll('#page-manage .pantry-row').length")) === 1, '取消清空后库存保留');
  await ev("document.querySelector('#page-manage [data-act=pantry-clear]').click()"); await sleep(350);
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(500);
  var p6 = await ev("(function(){return {n:document.querySelectorAll('#page-manage .pantry-row').length,empty:!!document.querySelector('#pantryPanel .ws-empty'),title:document.querySelector('#pantryPanel .panel-title').textContent,ls:JSON.parse(localStorage.getItem('_pantry')||'[]').length};})()");
  ok(p6.n === 0 && p6.empty && p6.title.indexOf('冰箱库存 (0)') >= 0 && p6.ls === 0, '确认后清空库存并回到空状态', p6);

  /* ---------- 菜谱管理：明细管理往返 ---------- */
  console.log('\n▸ 菜谱管理：菜谱明细管理往返');
  await ev("document.querySelector('#dishManagePanel [data-act=dish-lib]').click()"); await sleep(500);
  var d1 = await ev("(function(){var s=document.querySelector('#sheet');var back=s.querySelector('.btn-row [data-act=go-manage]');return {title:s.querySelector('.st').textContent,rows:s.querySelectorAll('#dishLibList .dish-lib-row').length,back:back?back.textContent:'',backIcon:back?back.getAttribute('data-act'):''};})()");
  ok(d1.title === '菜谱明细管理' && d1.rows === 441, '从管理页打开菜谱明细管理，列出 441 道菜谱', d1);
  ok(d1.back === '返回管理页' && d1.backIcon === 'go-manage', '从管理页进入时底部按钮为「返回管理页」', d1);

  // 筛选 + 搜索 + 编辑保存后仍保留「返回管理页」
  await ev("(function(){var i=document.querySelector('#dishLibSearch');i.value='红烧肉';i.dispatchEvent(new Event('input',{bubbles:true}));})()"); await sleep(250);
  await ev("document.querySelector('#dishLibList [data-act=dish-edit]').click()"); await sleep(450);
  ok((await ev("document.querySelector('#sheet .st').textContent")).indexOf('编辑菜谱明细') >= 0, '可进入菜谱明细编辑页');
  await ev("document.querySelector('#sheet [data-act=dish-save]').click()"); await sleep(550);
  var d2 = await ev("(function(){var s=document.querySelector('#sheet');var back=s.querySelector('.btn-row [data-act=go-manage]');return {title:s.querySelector('.st').textContent,back:back?back.textContent:''};})()");
  ok(d2.title === '菜谱明细管理' && d2.back === '返回管理页', '保存明细后回到列表且仍可返回管理页', d2);
  await ev("document.querySelector('#sheet [data-act=go-manage]').click()"); await sleep(400);
  var d3 = await ev("(function(){return {sheetOpen:document.querySelector('#sheetBackdrop').classList.contains('open'),tab:window.__recipeApp.state.tab,manageActive:document.querySelector('#page-manage').classList.contains('active'),datebar:getComputedStyle(document.querySelector('.datebar')).display};})()");
  ok(!d3.sheetOpen && d3.tab === 'manage' && d3.manageActive && d3.datebar === 'none', '点「返回管理页」关闭弹层并回到管理页面', d3);

  /* ---------- 菜谱管理：自定义菜品 ---------- */
  console.log('\n▸ 菜谱管理：新建 / 删除自定义菜品');
  await ev("document.querySelector('#dishManagePanel [data-act=new-custom]').click()"); await sleep(450);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '新建自定义菜', '管理页可打开新建自定义菜弹层');
  await ev("(function(){document.querySelector('#cd-name').value='测试管理菜';document.querySelector('#cd-cal').value='120';var r=document.querySelector('.ing-line');r.querySelector('.ing-name').value='黄瓜';r.querySelector('.ing-amount').value='100';document.querySelector('#sheet [data-act=save-custom]').click();})()"); await sleep(650);
  var c1 = await ev("(function(){var p=document.querySelector('#page-manage');var rows=p.querySelectorAll('#dishManagePanel .custom-row');return {sheetOpen:document.querySelector('#sheetBackdrop').classList.contains('open'),tab:window.__recipeApp.state.tab,active:p.classList.contains('active'),n:rows.length,txt:rows[0]?rows[0].textContent:'',group:p.querySelector('#dishManagePanel .group-label').textContent,hint:p.querySelector('#dishManagePanel .hint').textContent};})()");
  ok(!c1.sheetOpen && c1.tab === 'manage' && c1.active, '保存自定义菜后关闭弹层并留在管理页', c1);
  ok(c1.n === 1 && c1.txt.indexOf('测试管理菜') >= 0 && c1.txt.indexOf('120 kcal/份') >= 0, '自定义菜品列表显示新菜与热量', c1);
  ok(c1.group.indexOf('自定义菜品 (1)') >= 0 && c1.hint.indexOf('自定义 1 道') >= 0, '菜谱管理计数与提示更新为 1 道自定义', c1);

  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(350);
  var c2 = await ev("(function(){var b=document.querySelector('#manageSummary').textContent;return b;})()");
  ok(c2.indexOf('冰箱库存 0 项') >= 0 && c2.indexOf('自定义 1 道') >= 0 && c2.indexOf('菜谱 442 道') >= 0, '管理页概览计数同步（442 道菜谱 / 1 道自定义 / 冰箱 0 项）', c2);
  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(300);

  await ev("document.querySelector('#dishManagePanel [data-act=del-custom]').click()"); await sleep(350);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '删除自定义菜', '删除自定义菜先弹二次确认');
  await ev("document.querySelector('#sheet [data-act=close-sheet]').click()"); await sleep(300);
  ok((await ev("document.querySelectorAll('#dishManagePanel .custom-row').length")) === 1, '取消删除后自定义菜保留');
  await ev("document.querySelector('#dishManagePanel [data-act=del-custom]').click()"); await sleep(350);
  await ev("document.querySelector('#sheet [data-act=confirm-yes]').click()"); await sleep(550);
  var c3 = await ev("(function(){var p=document.querySelector('#page-manage');return {n:p.querySelectorAll('#dishManagePanel .custom-row').length,group:p.querySelector('#dishManagePanel .group-label').textContent,empty:p.querySelector('#dishManagePanel').textContent.indexOf('还没有自定义菜品')>=0,repo:window.__recipeApp.repo.customDishes().length,tab:window.__recipeApp.state.tab};})()");
  ok(c3.n === 0 && c3.group.indexOf('自定义菜品 (0)') >= 0 && c3.empty && c3.repo === 0 && c3.tab === 'manage', '确认删除后列表清空并显示空提示', c3);

  /* ---------- 食材营养库内入口保持原有返回行为 ---------- */
  console.log('\n▸ 食材营养库入口兼容');
  await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(300);
  await ev("document.querySelector('#ingNutriPanel [data-act=ing-lib]').click()"); await sleep(400);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '食材营养库', '管理页的食材营养库卡片可打开营养库');
  await ev("document.querySelector('#sheet .lib-entry[data-act=dish-lib]').click()"); await sleep(450);
  var lib1 = await ev("(function(){var s=document.querySelector('#sheet');var back=s.querySelector('.btn-row [data-act=ing-lib]');return {title:s.querySelector('.st').textContent,back:back?back.textContent:''};})()");
  ok(lib1.title === '菜谱明细管理' && lib1.back === '返回食材营养库', '从食材营养库进入仍显示「返回食材营养库」', lib1);
  await ev("document.querySelector('#sheet .btn-row [data-act=ing-lib]').click()"); await sleep(400);
  ok((await ev("document.querySelector('#sheet .st').textContent")) === '食材营养库', '点返回回到食材营养库');
  await ev("window.__recipeApp.closeSheet()"); await sleep(250);

  /* ---------- 四主题：管理页布局 ---------- */
  console.log('\n▸ 四主题管理页适配');
  await ev("window.__recipeApp.repo.addPantryItem({name:'鸡蛋',amount:3,unit:'个'});window.__recipeApp.renderAll();");
  var themes = [
    { key: 'glass', cls: '' }, { key: 'memphis', cls: 'theme-memphis' },
    { key: 'korean', cls: 'theme-korean' }, { key: 'cute', cls: 'theme-cute' }
  ];
  for (var i = 0; i < themes.length; i++) {
    var th = themes[i];
    await ev('window.__recipeApp.applyTheme(' + JSON.stringify(th.key) + ', true)'); await sleep(420);
    await ev("document.querySelector('[data-tab=manage]').click()"); await sleep(320);
    var tr = await ev("(function(){var p=document.querySelector('#page-manage');var pp=p.querySelector('#pantryPanel');var dp=p.querySelector('#dishManagePanel');var ip=p.querySelector('#ingNutriPanel');var sm=p.querySelector('#manageSummary');var form=p.querySelector('.pantry-form');var name=p.querySelector('#pantryName');var entry=p.querySelector('#dishManagePanel .lib-entry');var row=p.querySelector('.pantry-row');return {cls:document.body.classList.contains('" + th.cls + "'),pantryW:Math.round(pp.getBoundingClientRect().width),dishW:Math.round(dp.getBoundingClientRect().width),ingW:ip?Math.round(ip.getBoundingClientRect().width):0,sumW:sm?Math.round(sm.getBoundingClientRect().width):0,formW:Math.round(form.getBoundingClientRect().width),nameW:Math.round(name.getBoundingClientRect().width),entryW:Math.round(entry.getBoundingClientRect().width),rowTxt:row?row.textContent:'',overflow:p.scrollWidth-p.clientWidth,docOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,datebar:getComputedStyle(document.querySelector('.datebar')).display};})()");
    var clsOk = th.cls === '' ? tr.cls === false : tr.cls === true;
    ok(clsOk && tr.pantryW > 280 && tr.dishW > 280 && tr.ingW > 280 && tr.sumW > 280 && tr.formW > 280 && tr.nameW >= 80 && tr.entryW > 240, th.key + ' 主题：管理页四块面板与表单、入口宽度正常', tr);
    ok(tr.overflow <= 0 && tr.docOverflow <= 0 && tr.datebar === 'none' && tr.rowTxt.indexOf('鸡蛋') >= 0, th.key + ' 主题：管理页无溢出且不显示日期条', { overflow: tr.overflow, doc: tr.docOverflow, datebar: tr.datebar, row: tr.rowTxt });
  }
  await ev('window.__recipeApp.applyTheme("glass", true)'); await sleep(300);

  var overflow = await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  ok(errs.length === 0 && overflow <= 0, '全程无 JS 异常且页面无横向溢出', { errs: errs.slice(0, 3), overflow: overflow });

  console.log('\n────────────────────────────');
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  console.log('────────────────────────────');
  ws.close();
  process.exit(failN ? 1 : 0);
}
main().catch(function (e) { console.error('运行失败：', e); process.exit(1); });
