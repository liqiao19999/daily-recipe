/* v0.0.0.07 验收：完善 v0.0.0.06 的可用性与正确性
 *   1. 食材单价按单位保存：单位提示、单位不一致按个重/密度换算（大虾 只↔g、蛋清 个↔g）、旧口径兼容、单价上限
 *   2. 识餐同义词与空白鲁棒性：西红柿炒鸡蛋→番茄炒蛋、红烧 肉、拔丝地瓜、手撕圆白菜
 *   3. 照片识餐 OCR：失败清理标签可重试、多 CDN 回退、成功后启用/失败恢复按钮、进度回填
 *   4. 健康同步统一有效热量目标：统计页 / 缺口 / 建议 / 今天吃什么 / 周报；清除当天数据；仅体重保存
 *   5. 分享二维码：按原始像素放大（不再压到 96px）、超过 500 字符省略并提示、待买清单排除已勾选
 *   6. 离线图片扫码：内联 jsQR 解码二维码图片 → 回填 → 导入
 *   7. 家人清单一键入库按单位换算合并（大虾 6只 → 120g）；不可换算保留原库存并提示
 *   8. 备份提醒覆盖仅库存/收藏/菜单等数据；趋势图 3 档刻度 + 数据点提示；无障碍（按钮化选图、alt、aria-pressed）
 *   9. 小屏 360×640 / 320×568：各页面与新弹层无溢出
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
var URL = 'http://127.0.0.1:8733/preview-v0.0.0.07.html';

console.log('\n▸ 版本、静态与核心逻辑检查');
ok(fs.readFileSync('VERSION', 'utf8').trim() === '0.0.0.07', 'VERSION 为 0.0.0.07');
ok(C.APP_VERSION === 'v0.0.0.07', '核心 APP_VERSION 为 v0.0.0.07', C.APP_VERSION);
var htmlSrc = fs.readFileSync('preview-v0.0.0.07.html', 'utf8');
ok(htmlSrc.indexOf('每日食谱 v0.0.0.07') >= 0, '构建产物标题版本为 v0.0.0.07');
ok(htmlSrc.indexOf('/*__JSQR__*/') < 0 && htmlSrc.indexOf('jsQR') >= 0 && htmlSrc.indexOf('Apache-2.0') >= 0, '已内联 jsQR 解码库（vendor/jsqr.js）');
ok(htmlSrc.indexOf('var QR_MAX_CODE = 500;') >= 0 && htmlSrc.indexOf('qr-too-long') >= 0, '二维码内容上限与过长提示存在');
ok(htmlSrc.indexOf('.qr-img img{width:auto;height:auto') >= 0, '二维码图片样式按原始比例放大（无固定 96px）');
ok(htmlSrc.indexOf('ocrLibPromise = null') >= 0 && htmlSrc.indexOf('removeChild(sc)') >= 0 && htmlSrc.indexOf('load timeout') >= 0, 'OCR 加载失败会清理标签、超时重试');
ok(htmlSrc.indexOf('cdn.bootcdn.net') >= 0 && htmlSrc.indexOf('unpkg.com/tesseract.js') >= 0, 'OCR 库配置多个 CDN 回退');
ok(htmlSrc.indexOf('data-act="recog-photo-pick"') >= 0 && htmlSrc.indexOf('data-act="share-qr-pick"') >= 0, '选照片 / 选二维码图片改为可键盘聚焦的按钮');
ok(htmlSrc.indexOf('alt="分享二维码"') >= 0, '分享二维码写入 alt');
ok(htmlSrc.indexOf('health-advice-note') >= 0 && htmlSrc.indexOf('.health-advice-note{margin') >= 0 && htmlSrc.indexOf('reportEffectiveTarget') >= 0, '建议页与周报接入有效热量目标');

/* ---- 核心：单位换算与成本 ---- */
var R0 = new C.Repository();
ok(C.ingredientUnitForName('大虾') === 'g' && C.ingredientUnitForName('鸡蛋') === '个' && C.ingredientUnitForName('生抽') === 'ml',
  '食材常用单位推断：大虾 g / 鸡蛋 个 / 生抽 ml', [C.ingredientUnitForName('大虾'), C.ingredientUnitForName('鸡蛋'), C.ingredientUnitForName('生抽')]);
ok(C.unitToGrams(1, 'kg', null) === 1000 && C.unitToGrams(1, '斤', null) === 500 && C.unitToGrams(2, '两', null) === 100, '质量单位换算：kg / 斤 / 两');
ok(Math.abs(C.convertAmount('大虾', 6, '只', 'g') - 120) < 1e-9, '大虾 6 只 → 120 g（按食材库个重 20g）');
ok(Math.abs(C.convertAmount('大虾', 500, 'g', '只') - 25) < 1e-9, '大虾 500 g → 25 只');
ok(C.convertAmount('牛奶', 2, '盒', 'ml') === null, '牛奶 2 盒 → ml 无个重信息返回 null（不臆测换算）');
ok(C.convertAmount('适量', 1, '适量', 'g') === null, '未知单位不换算');

R0.setIngredientPrice('大虾', 30, '只');
ok(R0.ingredientPrices().length === 1 && R0.ingredientPrices()[0].unit === '只', '单价记录带保存时的单位');
var cat0 = R0.dishCatalog();
ok(Math.abs(C.dishCost(cat0['hongsao xia'], R0.ingredientPrices(), 1) - 240) < 1e-9, '油焖大虾（大虾 8 只 ×30 元/只）= 240 元', C.dishCost(cat0['hongsao xia'], R0.ingredientPrices(), 1));
ok(Math.abs(C.dishCost(cat0['ganguo_xia'], R0.ingredientPrices(), 1) - 300) < 1e-9, '干锅虾（大虾 200g，按 20g/只 → 10 只）= 300 元', C.dishCost(cat0['ganguo_xia'], R0.ingredientPrices(), 1));
var R0b = new C.Repository();
R0b.setIngredientPrice('蛋清', 1, '个');
ok(Math.abs(C.ingredientCost(R0b.ingredientPrices(), '蛋清', 3, '个') - 3) < 1e-9 && Math.abs(C.ingredientCost(R0b.ingredientPrices(), '蛋清', 100, 'g') - 100 / 33) < 1e-9,
  '蛋清 1 元/个：3 个 = 3 元，100g ≈ 3.03 元（33g/个）');
var R0c = new C.Repository();
R0c.setIngredientPrice('五花肉', 18);
ok(R0c.ingredientPrices()[0].unit === 'g' && Math.abs(C.dishCost(R0c.dishCatalog()['hongshaorou'], R0c.ingredientPrices(), 1) - 5.4) < 1e-9, 'setIngredientPrice 自动记录默认单位且成本与旧版一致（五花肉 150g = 5.40）');
ok(Math.abs(C.ingredientCost([{ name: '五花肉', price: 18 }], '五花肉', 150, 'g') - 5.4) < 1e-9, '旧数据（单价无 unit）沿用旧口径');
ok(C.priceUnitLabel('') === '元/份' && C.priceUnitLabel('只') === '元/只', '单位标签缺省显示 元/份');

/* ---- 核心：识餐同义词 / 空格 ---- */
var catR = {};
C.BUILTIN_DISHES.forEach(function (d) { catR[d.id] = d; });
function recNames(t) { var r = C.matchDishesFromText(t, catR); return r.items.map(function (x) { return x.name + '×' + x.servings; }).join(','); }
ok(recNames('西红柿炒鸡蛋 1份') === '番茄炒蛋×1', '「西红柿炒鸡蛋 1份」识别为 番茄炒蛋×1', recNames('西红柿炒鸡蛋 1份'));
ok(recNames('番茄炒鸡蛋x2') === '番茄炒蛋×2', '「番茄炒鸡蛋x2」识别为 番茄炒蛋×2', recNames('番茄炒鸡蛋x2'));
ok(recNames('红烧 肉 x2') === '红烧肉×2', '菜名中间有空格「红烧 肉 x2」仍可识别份数', recNames('红烧 肉 x2'));
ok(recNames('拔丝地瓜 1份') === '拔丝地瓜×1', '「拔丝地瓜」可匹配（地瓜→红薯 规范化）', recNames('拔丝地瓜 1份'));
ok(recNames('手撕圆白菜') === '手撕包菜×1', '「手撕圆白菜」识别为 手撕包菜', recNames('手撕圆白菜'));
var recOld = C.matchDishesFromText('1. 红烧肉x2 28元\n宫保鸡丁 1份\n番茄炒蛋\n可乐鸡翅 ￥12\n合计 56元', catR);
ok(recOld.items.length === 4 && recOld.unmatched.length === 0, '旧识餐样例（含价格与合计噪声）仍识别 4 道菜且无未匹配');
var recUnknown = C.matchDishesFromText('西红柿炒鸡蛋、神秘料理', catR);
ok(recUnknown.items.length === 1 && recUnknown.unmatched.length === 1 && recUnknown.unmatched[0] === '神秘料理', '同义词命中的菜不重复进入未匹配', recUnknown.unmatched);

/* ================= CDP 驱动 ================= */
var MEASURE_SHEET = "(function(){var s=document.querySelector('#sheet');if(!s||!s.offsetParent||!document.querySelector('#sheetBackdrop').classList.contains('open'))return null;" +
  "var r=s.getBoundingClientRect();var b=s.querySelector('.sheet-body');return {title:(s.querySelector('.st')||{}).textContent," +
  "left:Math.round(r.left*10)/10,right:Math.round(r.right*10)/10,top:Math.round(r.top*10)/10,bottom:Math.round(r.bottom*10)/10," +
  "vw:window.innerWidth,vh:window.innerHeight,outerOver:s.scrollHeight-s.clientHeight,hOver:s.scrollWidth-s.clientWidth,bodyOver:b?b.scrollHeight-b.clientHeight:0};})()";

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
  await send('Page.enable');
  await send('Runtime.enable');

  async function setView(w, h) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
  }
  async function reset() {
    await setView(430, 900);
    await send('Page.navigate', { url: URL }); await sleep(1000);
    await ev('localStorage.clear();location.reload()'); await sleep(1400);
    await ready(); await send('Page.bringToFront');
    await ev('window.__recipeApp.shareOpts.shopping=false;window.__recipeApp.shareOpts.pantry=false;true');
  }
  async function resetView(w, h) {
    await setView(w, h);
    await send('Page.navigate', { url: URL }); await sleep(1000);
    await ev('localStorage.clear();location.reload()'); await sleep(1400);
    await ready(); await send('Page.bringToFront');
  }
  async function click(sel, wait) {
    var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");if(!el)return false;el.click();return true;})()");
    if (wait) await sleep(wait);
    return r;
  }
  async function setInput(sel, val, wait) {
    var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");if(!el)return false;el.value=" + JSON.stringify(val) + ";el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
    if (wait) await sleep(wait);
    return r;
  }
  async function txt(sel) { var r = await ev("(function(){var el=document.querySelector(" + JSON.stringify(sel) + ");return el?el.textContent:'';})()"); return typeof r === 'string' ? r : ''; }
  async function toast() { return (await ev("(document.querySelector('#toast')||{}).textContent||''")) || ''; }
  async function sheetTitle() { return (await ev("(function(){var s=document.querySelector('#sheet .st');return s?s.textContent:'';})()")) || ''; }
  async function sheetCls() { return (await ev("(document.querySelector('#sheet')||{}).className||''")) || ''; }
  async function closeSheet() { await ev('window.__recipeApp.closeSheet()'); await sleep(140); }
  async function tab(name) { await click('[data-tab="' + name + '"]', 300); }
  async function confirmYes() { await click('#sheet [data-act="confirm-yes"]', 480); }
  async function seedClear(addSql) {
    await ev("(function(){var a=window.__recipeApp;a.repo.clearAll();a.state.date=" + JSON.stringify(TODAY) + ";" + (addSql || '') + "a.renderAll();return true;})()");
    await sleep(180);
  }

  /* ============================================================
   * 1. 食材单价按单位保存 / 换算（UI）
   * ============================================================ */
  console.log('\n▸ 食材单价按单位保存与换算');
  await reset();
  await seedClear("a.repo.addDish(" + JSON.stringify(TODAY) + ",'hongsao xia',1,'LUNCH');a.repo.addDish(" + JSON.stringify(TODAY) + ",'ganguo_xia',1,'DINNER');");
  await tab('manage');
  await setInput('#priceName', '大虾', 160);
  ok((await txt('#priceHint')).indexOf('元/500g') >= 0 && (await txt('#priceHint')).indexOf('大虾') >= 0, '输入食材名后实时提示计价单位：' + await txt('#priceHint'));
  await setInput('#priceValue', '30');
  await click('#pricePanel [data-act="price-add"]', 360);
  ok((await toast()).indexOf('已保存「大虾」单价 ¥30（元/500g）') >= 0, '保存单价提示附带单位：' + await toast());
  ok(await ev("window.__recipeApp.repo.ingredientPrices()[0].unit") === 'g', '默认按常用单位 元/500g 记录');
  await tab('recipe');
  var cardTxt = await txt('#recipeBody');
  ok(cardTxt.indexOf('约 ¥9.60') >= 0 && cardTxt.indexOf('约 ¥12.00') >= 0, '卡片按 元/500g 估算：油焖大虾 ¥9.60、干锅虾 ¥12.00');

  // 单价按「只」保存：同一食材跨单位自动按个重换算
  await ev("(function(){var a=window.__recipeApp;a.repo.setIngredientPrice('大虾',30,'只');a.renderAll();return true;})()");
  await tab('manage');
  ok((await txt('#pricePanel .price-row .punit')) === '元/只', '单价列表按保存时的单位显示 元/只');
  await tab('recipe');
  var cardTxt2 = await txt('#recipeBody');
  ok(cardTxt2.indexOf('约 ¥240.00') >= 0 && cardTxt2.indexOf('约 ¥300.00') >= 0, '按只定价时跨单位换算：油焖大虾 8只 ¥240.00、干锅虾 200g ¥300.00');

  // 单价上限
  await tab('manage');
  await setInput('#priceName', '白糖'); await setInput('#priceValue', '20000');
  await click('#pricePanel [data-act="price-add"]', 300);
  ok((await toast()).indexOf('单价过高') >= 0 && await ev("window.__recipeApp.repo.ingredientPrices().length") === 1, '单价过高被拒绝且不写入');

  /* ============================================================
   * 2. 识餐同义词 + 3. 照片 OCR
   * ============================================================ */
  console.log('\n▸ 识餐同义词 / 空格');
  await reset();
  await click('#recipeBody [data-act="open-recognize"]', 380);
  await setInput('#recogText', '西红柿炒鸡蛋 1份\n红烧 肉 x2\n合计 ¥40');
  await click('#sheet [data-act="recog-parse"]', 360);
  ok(await ev("document.querySelectorAll('#recogResult .recog-item').length") === 2, '识别出 2 道菜（同义词 + 带空格菜名）');
  var resTxt = await txt('#recogResult');
  ok(resTxt.indexOf('番茄炒蛋') >= 0 && resTxt.indexOf('红烧肉') >= 0 && resTxt.indexOf('×2') >= 0, '结果包含 番茄炒蛋 与 红烧肉 ×2');
  ok((await txt('#recogResult .group-label')).indexOf('匹配到 2 道菜（共 3 份）') >= 0, '同义词识别份数正确（1 + 2 = 3 份）');
  ok(await ev("!document.querySelector('#recogResult .recog-unmatched')") === true, '价格 / 合计 噪声不进入未匹配');

  console.log('\n▸ 照片识餐 OCR：按钮状态与失败恢复');
  await ev("(function(){var dt=new DataTransfer();dt.items.add(new File([new Blob(['fakeimg'],{type:'image/png'})],'ticket.png',{type:'image/png'}));var inp=document.querySelector('#recogPhoto');inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
  await sleep(380);
  ok(await ev("!!window.__recogPhotoData && document.querySelector('#recogPhotoPrev').hidden===false && document.querySelector('#recogOcrBtn').disabled===false") === true, '选择照片后本机预览并启用识别按钮');
  await ev("window.Tesseract={recognize:function(){return Promise.resolve({data:{text:'红烧肉 x2'}});}};true");
  await click('#recogOcrBtn', 520);
  ok(await ev("document.querySelector('#recogText').value") === '红烧肉 x2', 'OCR 成功：识别文字回填文本框');
  ok((await txt('#recogPhotoHint')).indexOf('已识别并填入') >= 0, 'OCR 成功提示：' + await txt('#recogPhotoHint'));
  ok(await ev("document.querySelector('#recogOcrBtn').disabled===false") === true, 'OCR 成功后按钮恢复可用');
  await ev("window.Tesseract={recognize:function(){return Promise.reject(new Error('boom'));}};true");
  await click('#recogOcrBtn', 520);
  ok((await txt('#recogPhotoHint')).indexOf('不可用') >= 0 && (await txt('#recogPhotoHint')).indexOf('重试') >= 0, 'OCR 失败给出可重试提示：' + await txt('#recogPhotoHint'));
  ok(await ev("document.querySelector('#recogOcrBtn').disabled===false") === true, 'OCR 失败后按钮仍可重试（不会卡死）');
  ok((await toast()).indexOf('照片识别暂不可用') >= 0, 'OCR 失败 toast 提示');
  await ev("window.Tesseract=null;true");
  await closeSheet();

  /* ============================================================
   * 4. 健康同步统一有效热量目标 / 清除 / 仅体重
   * ============================================================ */
  console.log('\n▸ 健康数据同步：全应用统一有效热量目标');
  await reset();
  await seedClear("a.repo.addDish(" + JSON.stringify(TODAY) + ",'hongshaorou',1,'LUNCH');");
  await tab('stats');
  await click('#healthPanel [data-act="health-toggle"]', 300);
  await click('#healthPanel [data-act="health-sync"]', 360);
  await setInput('#hc-steps', '8000'); await setInput('#hc-active', '300');
  await click('#sheet [data-act="health-save"]', 460);
  ok((await toast()).indexOf('已同步') >= 0, '保存健康数据成功');
  ok((await txt('#statsBody .hero .hint')).indexOf('2300') >= 0, '统计页目标 = 2000 + 300 = 2300');
  await tab('recipe');
  ok((await txt('#gapPanel')).indexOf('1620') >= 0, '今日营养缺口按 2300 计算热量缺口 1620：' + (await txt('#gapPanel')).slice(0, 90));
  await tab('advice');
  var advNote = await txt('.health-advice-note');
  ok(advNote.indexOf('2300') >= 0 && advNote.indexOf('活动消耗 300') >= 0, '建议页显示已启用健康同步的目标构成：' + advNote);
  await tab('recipe');
  await click('[data-act="add"]', 420);
  await click('.add-sheet [data-act="what-eat"]', 480);
  ok((await txt('#sheet .we-head')).indexOf('1620') >= 0 && (await txt('#sheet .we-head')).indexOf('2300') >= 0, '今天吃什么按 2300 计算剩余 1620：' + (await txt('#sheet .we-head')).slice(0, 80));
  await closeSheet();
  await tab('recipe');
  await click('[data-act="open-report"]', 420);
  var repTxt = await txt('#sheet');
  ok(repTxt.indexOf('2043') >= 0, '周报目标取这一周每天有效目标的平均（(2300+6×2000)/7 ≈ 2043）');
  await closeSheet();

  await tab('stats');
  await click('#healthPanel [data-act="health-sync"]', 340);
  await setInput('#hc-steps', '0'); await setInput('#hc-active', '0');
  await click('#sheet [data-act="health-save"]', 440);
  ok((await toast()).indexOf('已清除') >= 0 && await ev("window.__recipeApp.repo.healthDay(" + JSON.stringify(TODAY) + ")") === null, '步数与活动消耗都填 0 可清除当天健康数据');
  await tab('stats');
  await click('#healthPanel [data-act="health-sync"]', 340);
  await setInput('#hc-weight', '63'); await setInput('#hc-steps', ''); await setInput('#hc-active', '');
  await click('#sheet [data-act="health-save"]', 440);
  var onlyWt = await ev("(function(){var r=window.__recipeApp.repo;var w=r.latestWeight();return {w:w&&w.weight,h:r.healthDay(" + JSON.stringify(TODAY) + ")};})()");
  ok((await toast()).indexOf('已同步') >= 0 && (await toast()).indexOf('63 kg') >= 0 && onlyWt.w === 63 && onlyWt.h === null, '仅填写体重也可保存，步数/消耗保持清除状态');
  await tab('stats');
  await click('#healthPanel [data-act="health-sync"]', 340);
  await setInput('#hc-steps', '-5');
  await click('#sheet [data-act="health-save"]', 360);
  ok((await toast()).indexOf('步数需为不小于 0 的数字') >= 0 && (await sheetCls()).indexOf('health-sheet') >= 0, '负数步数被拒绝且弹层不关闭');
  await closeSheet();

  /* ============================================================
   * 5. 二维码尺寸 / 超长提示 / 待买清单排除已勾选
   * ============================================================ */
  console.log('\n▸ 分享二维码与待买清单');
  await reset();
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-gen"]', 420);
  var qrInfo = await ev("(function(){var img=document.querySelector('#sheet .qr-wrap img');if(!img)return null;var r=img.getBoundingClientRect();return {w:Math.round(r.width),nat:img.naturalWidth,alt:img.getAttribute('alt'),len:document.querySelector('#shareCodeOut').value.length};})()");
  ok(!!qrInfo && qrInfo.alt === '分享二维码', '二维码带 alt=分享二维码');
  ok(!!qrInfo && qrInfo.w >= 130 && qrInfo.nat >= 140, '二维码按原始像素放大显示（不再固定 96px）：渲染 ' + (qrInfo && qrInfo.w) + 'px / 原始 ' + (qrInfo && qrInfo.nat) + 'px');
  await closeSheet();

  await seedClear("a.repo.addDish(" + JSON.stringify(TODAY) + ",'hongshaorou',1,'LUNCH');");
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-gen"]', 400);
  await click('#sheet [data-act="share-opt"][data-opt="shopping"]', 380);
  var dec1 = await ev("(function(){return window.RecipeCore.decodeShareCode(document.querySelector('#shareCodeOut').value);})()");
  ok(dec1 && dec1.shopping && dec1.shopping.length === 6, '待买清单初始包含红烧肉的 6 种食材', dec1 && dec1.shopping && dec1.shopping.length);
  await closeSheet();
  await ev("(function(){var a=window.__recipeApp;a.repo.setShoppingChecked(" + JSON.stringify(TODAY) + ",['MAIN|五花肉']);a.renderAll();return true;})()");
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-gen"]', 400);
  var dec2 = await ev("(function(){return window.RecipeCore.decodeShareCode(document.querySelector('#shareCodeOut').value);})()");
  var hasPork = dec2 && dec2.shopping && dec2.shopping.some(function (x) { return x.name === '五花肉'; });
  ok(dec2 && dec2.shopping && dec2.shopping.length === 5 && !hasPork, '已勾选「已备」的五花肉不再进入分享的待买清单（6 → 5 项）', dec2 && dec2.shopping && dec2.shopping.map(function (x) { return x.name; }));
  await closeSheet();

  /* ============================================================
   * 6. 离线图片扫码（jsQR 解码）
   * ============================================================ */
  console.log('\n▸ 离线图片扫码（jsQR）');
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-import"]', 380);
  var scanRes = await ev("(async function(){try{var C=window.RecipeCore;var code=C.encodeShareCode({app:'daily-recipe',v:1,dishes:[],weekPlan:{},shopping:[{name:'鸡蛋',amount:6,unit:'个',type:'MAIN'}]});var q=window.qrcode(0,'L');q.addData(code);q.make();var url=q.createDataURL(4,4);var blob=await (await fetch(url)).blob();var file=new File([blob],'share-qr.gif',{type:'image/gif'});var okScan=await window.__recipeApp.scanQrFile(file);return {ok:okScan,code:code,val:document.querySelector('#shareCodeIn').value,hint:(document.querySelector('#shareQrHint')||{}).textContent||'',jsqr:typeof window.jsQR};}catch(e){return {err:String(e)};}})()");
  ok(scanRes && scanRes.jsqr === 'function', '页面内置 jsQR 解码函数');
  ok(scanRes && scanRes.ok === true && scanRes.val === scanRes.code, '二维码图片离线解码成功并回填分享码', scanRes);
  ok(scanRes && scanRes.hint.indexOf('二维码已识别') >= 0 && (await toast()).indexOf('二维码已识别') >= 0, '扫码成功提示：' + (scanRes && scanRes.hint));
  await click('#sheet [data-act="share-code-do-import"]', 420);
  ok((await txt('#sheet .confirm-msg')).indexOf('将导入 0 道自定义菜和 0 天菜单计划、1 项采购清单') >= 0, '扫码回填的分享码可进入导入确认：' + (await txt('#sheet .confirm-msg')).slice(0, 60));
  await confirmYes();
  ok((await toast()).indexOf('已导入') >= 0 && (await toast()).indexOf('采购清单 1 项') >= 0 && await ev('window.__recipeApp.repo.familyShopping().length') === 1, '扫码得到的分享码导入完成（采购清单进入家人清单）：' + await toast());
  await closeSheet();

  // 内容过长：省略二维码并提示
  await ev("(function(){var a=window.__recipeApp;var ds=window.RecipeCore.BUILTIN_DISHES;for(var i=0;i<16;i++){a.repo.addDish(" + JSON.stringify(TODAY) + ",ds[(i*23)%ds.length].id,1,'LUNCH');}a.shareOpts.shopping=true;a.renderAll();return true;})()");
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-gen"]', 420);
  var longInfo = await ev("(function(){var s=document.querySelector('#sheet');return {len:(document.querySelector('#shareCodeOut')||{}).value.length,qr:!!s.querySelector('.qr-wrap'),too:s.querySelector('.qr-too-long')?s.querySelector('.qr-too-long').textContent:''};})()");
  ok(longInfo.len > 500, '长清单分享码超过 500 字符（' + longInfo.len + ' 字符）');
  ok(longInfo.qr === false && longInfo.too.indexOf('已省略二维码') >= 0, '超长时省略二维码并明确提示复制分享码',
    longInfo.too);

  /* ============================================================
   * 7. 家人清单一键入库：按单位换算合并
   * ============================================================ */
  console.log('\n▸ 家人清单入库单位换算');
  await reset();
  await seedClear("a.repo.addPantryItem({name:'大虾',amount:500,unit:'g'});a.repo.addPantryItem({name:'牛奶',amount:1,unit:'盒'});a.repo.setFamilyShopping([{name:'大虾',amount:6,unit:'只',type:'MAIN'},{name:'牛奶',amount:500,unit:'ml',type:'MAIN'}]);");
  await tab('manage');
  await click('#familyListPanel [data-act="family-to-pantry"]', 380);
  await confirmYes();
  ok((await toast()).indexOf('已入库 1 项到冰箱库存') >= 0 && (await toast()).indexOf('按食材单位换算合并') >= 0 && (await toast()).indexOf('1 项单位不同') >= 0, '入库提示换算与保留：' + await toast());
  var panAfter = await ev("(function(){var p=window.__recipeApp.repo.pantry();var m={};p.forEach(function(x){m[x.name]=x;});return {shrimp:m['大虾'],milk:m['牛奶'],n:p.length};})()");
  ok(panAfter.shrimp && panAfter.shrimp.amount === 620 && panAfter.shrimp.unit === 'g', '大虾 500g + 6只(120g) 合并为 620g', panAfter.shrimp);
  ok(panAfter.milk && panAfter.milk.amount === 1 && panAfter.milk.unit === '盒', '牛奶 500ml 无法换算为盒，保留原库存不误加', panAfter.milk);

  /* ============================================================
   * 8. 备份提醒 / 趋势图刻度 / 无障碍
   * ============================================================ */
  console.log('\n▸ 备份提醒、趋势图与无障碍');
  await reset();
  await seedClear("a.repo.addPantryItem({name:'鸡蛋',amount:3,unit:'个'});");
  await tab('manage');
  ok(await ev("!!document.querySelector('#backupBanner')") === true && (await txt('#backupBanner')).indexOf('还没有导出过备份') >= 0, '只有冰箱库存（没有记餐/自定义菜）也会出现备份提醒');
  await reset();
  await tab('stats');
  ok(await ev("document.querySelectorAll('#trendPanel .trend-svg line').length") >= 3, '趋势图绘制 3 档横向刻度线（0 / 50% / 100%）');
  ok(await ev("!!document.querySelector('#trendPanel .trend-svg circle title')") === true && (await txt('#trendPanel .trend-svg circle title')).indexOf('g') >= 0, '数据点带 <title> 提示（日期 / 指标 / 数值）');
  ok(await ev("(document.querySelector('#trendMetrics .glass-btn.on')||{}).getAttribute&&document.querySelector('#trendMetrics .glass-btn.on').getAttribute('aria-pressed')==='true'") === true, '趋势指标按钮标记 aria-pressed');
  ok(await ev("document.querySelectorAll('#trendPanel .trend-svg text').length") >= 5, '趋势图包含 3 个 Y 轴刻度与 X 轴日期标签');

  await tab('recipe');
  await click('#recipeBody [data-act="open-recognize"]', 380);
  ok(await ev("(function(){var b=document.querySelector('#sheet [data-act=recog-photo-pick]');return !!b&&b.tagName==='BUTTON'&&!!document.querySelector('#recogPhoto');})()") === true, '识餐选照片入口为 <button> 且保留 #recogPhoto 文件输入');
  await closeSheet();
  await tab('manage');
  await click('#shareCodePanel [data-act="share-code-import"]', 380);
  ok(await ev("(function(){var b=document.querySelector('#sheet [data-act=share-qr-pick]');return !!b&&b.tagName==='BUTTON'&&!!document.querySelector('#shareQrFile');})()") === true, '导入分享码的选二维码入口为 <button> 且保留 #shareQrFile 输入');
  await closeSheet();

  /* ============================================================
   * 9. 小屏 360×640 / 320×568：页面与新弹层无溢出
   * ============================================================ */
  var VIEWS = [[360, 640], [320, 568]];
  for (var vi = 0; vi < VIEWS.length; vi++) {
    var vw = VIEWS[vi][0], vh = VIEWS[vi][1];
    console.log('\n▸ 小屏检查 ' + vw + '×' + vh);
    await resetView(vw, vh);
    var tabs2 = ['recipe', 'stats', 'advice', 'manage', 'settings'];
    for (var ti = 0; ti < tabs2.length; ti++) {
      await tab(tabs2[ti]);
      var dOver = await ev("document.documentElement.scrollWidth-window.innerWidth");
      ok(dOver <= 1, vw + '×' + vh + ' · ' + tabs2[ti] + ' 页无横向溢出（' + dOver + '）');
    }
    async function smallSheet(label, openSql) {
      await ev("(function(){try{" + openSql + "return true;}catch(e){return String(e);}})()");
      await sleep(750);
      var m = await ev(MEASURE_SHEET);
      if (!m || m.__err) { ok(false, vw + '×' + vh + ' · ' + label + '：弹层已打开', m); return; }
      ok(m.left >= -1 && m.right <= m.vw + 1.5 && m.top >= -1 && m.bottom <= m.vh + 1.5, vw + '×' + vh + ' · ' + label + '：外框在视口内（bottom ' + m.bottom + ' / vh ' + m.vh + '）', m);
      ok(m.outerOver <= 1 && m.hOver <= 1, vw + '×' + vh + ' · ' + label + '：无需整层滚动且无横向溢出', { outerOver: m.outerOver, hOver: m.hOver });
      await closeSheet();
    }
    await smallSheet('常买食材弹层', "document.querySelector('[data-tab=manage]').click();document.querySelector('[data-act=pantry-template-open]').click();");
    await smallSheet('桌面小组件弹层', "document.querySelector('[data-tab=manage]').click();document.querySelector('[data-act=widget-preview]').click();");
    await smallSheet('分享二维码弹层', "document.querySelector('[data-tab=manage]').click();document.querySelector('[data-act=share-code-gen]').click();");
    await smallSheet('导入分享码弹层', "document.querySelector('[data-tab=manage]').click();document.querySelector('[data-act=share-code-import]').click();");
    await smallSheet('同步健康数据弹层', "document.querySelector('[data-tab=stats]').click();document.querySelector('[data-act=health-sync]').click();");
    // 识餐（含识别结果）
    await ev("(function(){document.querySelector('[data-tab=recipe]').click();document.querySelector('[data-act=open-recognize]').click();})()");
    await sleep(500);
    await setInput('#recogText', '红烧肉x2 番茄炒蛋 1份 神秘料理'); await click('#sheet [data-act="recog-parse"]', 420);
    var rm = await ev(MEASURE_SHEET);
    ok(rm && rm.left >= -1 && rm.right <= rm.vw + 1.5 && rm.bottom <= rm.vh + 1.5 && rm.outerOver <= 1 && rm.hOver <= 1, vw + '×' + vh + ' · 识餐识别结果弹层一屏无溢出（bottom ' + (rm && rm.bottom) + ' / vh ' + (rm && rm.vh) + '）', rm);
    await closeSheet();
  }

  console.log('\n▸ 运行时错误检查');
  ok(errs.length === 0, '全程无未捕获 JS 异常' + (errs.length ? '：' + errs.slice(0, 2).join(' | ') : ''), errs.slice(0, 3));

  console.log('\n────────────────────────────');
  console.log('结果：' + passN + ' 通过 / ' + failN + ' 失败');
  console.log('────────────────────────────');
  try { ws.close(); } catch (e) {}
  process.exit(failN ? 1 : 0);
})().catch(function (e) { console.error('验收脚本异常：', e && e.stack || e); process.exit(2); });
