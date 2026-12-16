/* v0.0.0.03 菜谱库扩充验收：441 道菜 / 303 食材 / 19 菜系，覆盖日常三餐。
 * 前置：node build-preview.js + node serve.js（8733）+ 调试浏览器 9223
 */
var C = require('./recipe-core.js');
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var passN = 0, failN = 0;
function ok(cond, label, extra) {
  if (cond) { passN++; console.log('  ✓ ' + label); }
  else { failN++; console.log('  ✗ ' + label + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); }
}

/* ---------- 一、核心数据 ---------- */
console.log('\n▸ 数据规模与完整性');
var D = C.BUILTIN_DISHES, L = C.INGREDIENT_NUTRITION_LIST, CU = C.CUISINES;
ok(D.length === 441, '内置菜谱 441 道', D.length);
ok(L.length === 303, '内置食材营养 303 种', L.length);
ok(CU.length === 19, '菜系 / 场景标签 19 类', CU.length);
var ids = D.map(function (d) { return d.id; });
var names = D.map(function (d) { return d.name; });
ok(new Set(ids).size === 441, '菜谱 id 无重复');
ok(new Set(names).size === 441, '菜名无重复');
var cat = {};
D.forEach(function (d) { cat[d.category] = (cat[d.category] || 0) + 1; });
ok(cat.MEAT === 154 && cat.VEGETABLE === 71 && cat.STAPLE === 122 && cat.SOUP === 52 && cat.OTHER === 42,
  '分类分布：荤 154 / 素 71 / 主食 122 / 汤 52 / 其他 42', cat);

console.log('\n▸ 菜系与日常覆盖');
var byCu = {};
D.forEach(function (d) { (d.tags || []).forEach(function (t) { byCu[t] = (byCu[t] || 0) + 1; }); });
var thin = CU.filter(function (c) { return (byCu[c.label] || 0) < 8; });
ok(thin.length === 0, '每个菜系 / 场景至少 8 道菜', thin.map(function (c) { return c.label; }));
['东北菜', '西北菜', '云贵菜', '日韩', '西餐', '东南亚'].forEach(function (lab) {});
ok(['东北菜', '西北菜', '云贵菜', '日韩', '西餐', '东南亚'].every(function (lab) { return (byCu[lab] || 0) >= 10; }),
  '新增 6 个菜系各有 10+ 道菜', ['东北菜', '西北菜', '云贵菜', '日韩', '西餐', '东南亚'].map(function (k) { return k + ':' + byCu[k]; }).join(' '));
var keyNames = ['锅包肉', '猪肉炖粉条', '羊肉泡馍', '油泼面', '新疆大盘鸡', '过桥米线', '酸汤鱼', '毛血旺', '酸辣粉', '口水鸡',
  '口味虾', '啤酒鸭', '豉油鸡', '干炒牛河', '虾饺', '双皮奶', '九转大肠', '糖醋里脊', '盐水鸭', '阳春面', '宋嫂鱼羹', '片儿川',
  '沙茶面', '海蛎煎', '姜母鸭', '沙县拌面', '徽州毛豆腐', '一品锅', '亲子丼', '石锅拌饭', '韩式炸鸡', '豚骨拉面',
  '番茄肉酱意面', '黑椒牛排', '凯撒沙拉', '提拉米苏', '冬阴功汤', '泰式炒河粉', '越南河粉', '海南鸡饭',
  '红烧排骨', '黄焖鸡', '红烧猪蹄', '番茄鸡蛋面', '葱油拌面', '皮蛋豆腐', '卤鸡腿', '水煮鸡蛋', '燕麦牛奶粥'];
var missingKey = keyNames.filter(function (n) { return names.indexOf(n) < 0; });
ok(missingKey.length === 0, '日常高频菜覆盖（' + keyNames.length + ' 道代表菜全部存在）', missingKey);

console.log('\n▸ 营养与食材一致性');
var idb = C.makeIngredientDb();
var miss = [], badIng = [];
D.forEach(function (d) {
  (d.ingredients || []).forEach(function (i) {
    if (!C.findIngredient(i.name, idb)) miss.push(d.name + '→' + i.name);
    if (!(i.amount > 0)) badIng.push(d.name + '→' + i.name);
  });
  if ((d.ingredients || []).length < 1) badIng.push(d.name + '(缺少食材)');
});
ok(miss.length === 0, '441 道菜的全部食材均可解析', miss.slice(0, 8));
ok(badIng.length === 0, '所有食材用量为正且每道菜均有食材明细', badIng.slice(0, 8));
var badCal = D.filter(function (d) { return !(d.nutrition.calories >= 50 && d.nutrition.calories <= 1100); })
  .map(function (d) { return d.name + ':' + d.nutrition.calories; });
ok(badCal.length === 0, '单份热量均在 50–1100 kcal 合理区间', badCal);
var badNum = D.filter(function (d) {
  var n = d.nutrition;
  return [n.protein, n.fat, n.carbs, n.fiber, n.sodium].some(function (v) { return !isFinite(v) || v < 0; });
}).length;
ok(badNum === 0, '营养字段均为非负数字');
var allowed = {};
CU.forEach(function (c) { allowed[c.label] = 1; });
['下饭', '低脂', '高蛋白', '高纤维', '开胃', '家常', '清淡', '早餐', '面食', '小吃', '凉菜', '酸甜'].forEach(function (t) { allowed[t] = 1; });
var badTag = [];
D.forEach(function (d) { (d.tags || []).forEach(function (t) { if (!allowed[t]) badTag.push(t); }); });
ok(badTag.length === 0, '菜品标签均在菜系 / 场景词表内', badTag.slice(0, 6));
var ingNames = L.map(function (r) { return r.name; });
ok(new Set(ingNames).size === 303, '食材名称无重复');
ok(L.every(function (r) { return r.calories >= 0 && r.protein >= 0 && r.fat >= 0 && r.carbs >= 0; }), '食材营养字段完整');
var newIngs = ['沙茶酱', '冬阴功酱', '韩式辣酱', '大酱', '鱼露', '照烧酱', '河粉', '米线', '意面', '腐竹', '腊肉', '小龙虾', '芒果', '燕麦'];
ok(newIngs.every(function (n) { return !!C.findIngredient(n, idb); }), '新增地方 / 异国食材可被解析');

/* ---------- 二、浏览器 ---------- */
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
  async function ready() {
    for (var k = 0; k < 30; k++) { if ((await ev('!!window.__recipeApp')) === true) return; await sleep(300); }
    throw new Error('页面未就绪');
  }
  async function pickCuisine(label) {
    return ev("(function(){var s=document.querySelector('#cuisinePick');s.value=" + JSON.stringify(label) +
      ";s.dispatchEvent(new Event('change',{bubbles:true}));return document.querySelectorAll('#pickList .pick').length;})()");
  }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.03.html' });
  await sleep(1400);
  await ev('localStorage.clear();location.reload()');
  await sleep(1500);
  await ready();
  console.log('\n▸ 浏览器：菜系筛选与搜索');
  ok((await ev('document.title')).indexOf('v0.0.0.03') >= 0, '页面标题为 v0.0.0.03', await ev('document.title'));
  ok((await ev('window.RecipeCore.CUISINES.length')) === 19, '页面内菜系标签 19 类');
  await ev("document.querySelector('[data-act=add]').click()"); await sleep(350);
  var opts = await ev("(function(){var s=document.querySelector('#cuisinePick');return {n:s.options.length,list:Array.prototype.map.call(s.options,function(o){return o.textContent;})};})()");
  var need = ['东北菜', '西北菜', '云贵菜', '日韩', '西餐', '东南亚'];
  ok(opts && opts.n === 20 && need.every(function (x) { return opts.list.indexOf(x) >= 0; }), '菜系下拉 20 项且包含 6 个新菜系', opts && opts.list.join('/'));
  var dong = await pickCuisine('东北菜');
  ok(dong >= 15 && dong < 441, '东北菜筛选生效（' + dong + ' 道）', dong);
  var jk = await pickCuisine('日韩');
  ok(jk >= 25 && jk < 441, '日韩筛选生效（' + jk + ' 道）', jk);
  var west = await pickCuisine('西餐');
  ok(west >= 20 && west < 441, '西餐筛选生效（' + west + ' 道）', west);
  var sea = await pickCuisine('东南亚');
  ok(sea >= 12 && sea < 441, '东南亚筛选生效（' + sea + ' 道）', sea);
  var all = await pickCuisine('ALL');
  ok(all === 441, '恢复全部显示 441 道', all);
  var s1 = await ev("(function(){var i=document.querySelector('#dishSearch');i.value='锅包肉';i.dispatchEvent(new Event('input',{bubbles:true}));var rows=document.querySelectorAll('#pickList .pick');return {n:rows.length,txt:rows[0]?rows[0].textContent:''};})()");
  ok(s1 && s1.n === 1 && s1.txt.indexOf('锅包肉') >= 0, '搜索「锅包肉」命中 1 道', s1);
  var s2 = await ev("(function(){var i=document.querySelector('#dishSearch');i.value='冬阴功';i.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelectorAll('#pickList .pick').length;})()");
  ok(s2 >= 2, '搜索「冬阴功」命中多道', s2);
  await ev("(function(){var i=document.querySelector('#dishSearch');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await ev("window.__recipeApp.closeSheet()"); await sleep(200);
  await ev("document.querySelector('[data-tab=settings]').click()"); await sleep(300);
  await ev("document.querySelector('[data-act=ing-lib]').click()"); await sleep(400);
  var rows = await ev("document.querySelectorAll('#ingLibList .ing-lib-row').length");
  ok(rows === 303, '食材营养库列出 303 条', rows);
  var s3 = await ev("(function(){var i=document.querySelector('#ingSearch');i.value='沙茶酱';i.dispatchEvent(new Event('input',{bubbles:true}));var r=document.querySelectorAll('#ingLibList .ing-lib-row');return {n:r.length,txt:r[0]?r[0].textContent:''};})()");
  ok(s3 && s3.n === 1 && s3.txt.indexOf('沙茶酱') >= 0, '食材库可搜索新增食材「沙茶酱」', s3);
  await ev("window.__recipeApp.closeSheet()"); await sleep(150);
  var overflow = await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  ok(errs.length === 0 && overflow <= 0, '全程无 JS 异常且无横向溢出', { errs: errs.slice(0, 3), overflow: overflow });

  console.log('\n────────────────────────────');
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  console.log('────────────────────────────');
  ws.close();
  process.exit(failN ? 1 : 0);
}
main().catch(function (e) { console.error('运行失败：', e); process.exit(1); });
