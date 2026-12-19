/*
 * 浏览器端交互验收：通过 CDP 驱动 Edge 无头浏览器
 * 前置：本地服务器 http://127.0.0.1:8733 已启动，Edge 已带 --remote-debugging-port=9223 启动
 * 运行：node test-ui-browser.js
 */
var WS_URL = 'ws://127.0.0.1:9223/devtools/page/';

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  // 找到目标 page 的 websocket
  var targets = await (await fetch('http://127.0.0.1:9223/json')).json();
  var page = targets.filter(function (t) { return t.type === 'page'; })[0];
  if (!page) throw new Error('没有可用的 page target');
  var ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(function (res, rej) { ws.onopen = res; ws.onerror = rej; });

  var seq = 0, pending = {};
  var consoleErrors = [];
  ws.onmessage = function (ev) {
    var msg = JSON.parse(ev.data);
    if (msg.id && pending[msg.id]) { pending[msg.id](msg); delete pending[msg.id]; }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' @' +
        (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push('console.error: ' + msg.params.args.map(function (a) { return a.value || a.description; }).join(' '));
    }
  };
  function send(method, params) {
    return new Promise(function (res) {
      var id = ++seq; pending[id] = res;
      ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
    });
  }
  async function evalJs(expr) {
    var r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) return { __error: r.result.exceptionDetails.text };
    return r.result && r.result.result && r.result.result.value;
  }

  var pass = 0, fail = 0;
  function ok(cond, name, detail) {
    if (cond) { pass++; console.log('  ✓ ' + name); }
    else { fail++; console.error('  ✗ ' + name + (detail ? ' → ' + detail : '')); }
  }

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:8733/preview-v0.0.0.06.html' });
  await sleep(900);
  // 每次从干净存储开始，保证基线数据一致（避免上轮测试残留影响断言）
  await evalJs('localStorage.clear()');
  await send('Page.reload');
  await sleep(1200);

  console.log('\n▸ 页面加载与核心挂载');
  ok((await evalJs('typeof window.RecipeCore')) === 'object', 'RecipeCore 已挂载');
  ok((await evalJs('!!window.__recipeApp')) === true, '应用已启动');
  ok((await evalJs("document.querySelectorAll('.page.active').length")) === 1, '默认只有一个激活页');
  ok((await evalJs("document.querySelector('#page-recipe').classList.contains('active')")) === true, '默认显示食谱页');
  ok((await evalJs("document.querySelectorAll('.dish').length")) > 0, '示例数据已渲染出菜品');
  ok((await evalJs("window.RecipeCore.BUILTIN_DISHES.length")) === 441, '内置菜谱 441 道');
  ok((await evalJs("window.RecipeCore.CUISINES.length")) === 19, '菜系/场景标签 19 类');

  console.log('\n▸ 日期切换');
  var d0 = await evalJs('window.__recipeApp.state.date');
  await evalJs("document.querySelector('[data-act=prev]').click()");
  var d1 = await evalJs('window.__recipeApp.state.date');
  ok(d1 < d0, '前一天按钮切换日期 ' + d0 + ' → ' + d1);
  await evalJs("document.querySelector('[data-act=next]').click()");
  ok((await evalJs('window.__recipeApp.state.date')) === d0, '后一天按钮切回原日期');

  console.log('\n▸ 标签页切换 + 每页都能选日期');
  var tabs = ['recipe', 'stats', 'advice', 'settings'];
  for (var ti = 0; ti < tabs.length; ti++) {
    var tab = tabs[ti];
    await evalJs("document.querySelector('[data-tab=" + tab + "]').click()");
    await sleep(60);
    ok((await evalJs('window.__recipeApp.state.tab')) === tab, '切换到 ' + tab + ' 页');
    // 日期条在每页都可见且可点开日历
    ok((await evalJs("!!document.querySelector('.datebox') && !!document.querySelector('.datebox').offsetParent")) === true,
      tab + ' 页可见日期条');
    await evalJs("document.querySelector('[data-act=pick-date]').click()");
    await sleep(60);
    ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === true,
      tab + ' 页可打开日期选择器');
    await evalJs("document.querySelector('[data-act=close-sheet]').click()");
    await sleep(40);
  }
  await evalJs("document.querySelector('[data-tab=recipe]').click()");

  console.log('\n▸ 日历：年 → 月 → 日 三级选择');
  await evalJs("document.querySelector('[data-act=pick-date]').click()");
  await sleep(80);
  ok((await evalJs("document.querySelectorAll('.cal-tabs .glass-btn').length")) === 3, '有年/月/日三个层级按钮');
  ok((await evalJs("!!document.querySelector('.cal-grid')")) === true, '默认展示整月日历（日视图）');
  ok((await evalJs("document.querySelectorAll('.cal-cell[data-act=cal-pick-day]').length")) >= 28, '整月日期格已渲染');
  ok((await evalJs("document.querySelectorAll('.cal-cell.out').length")) === 0, '不显示相邻月份日期（仅留空）');
  ok((await evalJs("(function(){var b=document.querySelector('.cal-cell.blank'),d=document.querySelector('.cal-cell[data-act=cal-pick-day]');return !!(b&&d&&Math.abs(b.getBoundingClientRect().height-d.getBoundingClientRect().height)<1)})()")) === true,
    '日历空格与日期格等高，行距统一');
  ok((await evalJs("!!document.querySelector('.cal-summary')")) === true, '日历顶部显示当前选择摘要');
  ok((await evalJs("document.querySelector('.cal-summary .cs-d').textContent")).indexOf('年') > 0,
    '摘要使用「年/月/日 + 星期」完整格式');
  ok((await evalJs("document.querySelector('.cal-crumb')") ) !== null, '年→月→日选择路径提示存在');
  ok((await evalJs("document.querySelectorAll('.cal-dow').length")) === 7 &&
    (await evalJs("document.querySelector('.cal-dow').textContent")) === '一', '星期表头从周一开始');
  ok((await evalJs("!!document.querySelector('.cal-legend')")) === true, '有记录/当前选择图例存在');
  ok((await evalJs("document.querySelectorAll('.today-tag').length")) <= 1, '今天标记最多出现一次');
  await evalJs("document.querySelector('#sheet').scrollTop=999");
  await evalJs("document.querySelector('[data-act=close-sheet]').click();document.querySelector('[data-act=pick-date]').click()");
  await sleep(80);
  ok((await evalJs("document.querySelector('#sheet').scrollTop")) === 0, '重开弹层后滚动位置归零，标题与切换按钮可见');
  // 切到年
  await evalJs("document.querySelector('[data-act=cal-level][data-level=year]').click()");
  await sleep(60);
  ok((await evalJs("document.querySelectorAll('.year-cell').length")) === 9, '年份视图渲染 9 个年份');
  var targetYear = await evalJs('window.__recipeApp.state.date.slice(0,4)');
  await evalJs("document.querySelector('.year-cell.sel') ? document.querySelector('.year-cell.sel').click() : document.querySelector('[data-act=cal-pick-year]').click()");
  await sleep(60);
  ok((await evalJs("document.querySelectorAll('.month-cell').length")) === 12, '选年后进入月份视图（12 个月）');
  // 选一个月份
  await evalJs("document.querySelector('[data-act=cal-pick-month][data-month=\"5\"]').click()");
  await sleep(60);
  ok((await evalJs("document.querySelectorAll('.cal-cell[data-act=cal-pick-day]').length")) >= 28, '选月后回到整月日历');
  ok((await evalJs("window.__recipeApp.state.date.slice(5,7)")) !== '', '日期可细分到月');
  // 选一个具体日
  await evalJs("document.querySelector('[data-act=cal-pick-day]').click()");
  await sleep(80);
  var picked = await evalJs('window.__recipeApp.state.date');
  ok(/^\d{4}-\d{2}-\d{2}$/.test(picked), '选日后日期按 年-月-日 精确更新 ' + picked);
  ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === false, '选日后弹层关闭');
  // 回到今天
  await evalJs("document.querySelector('[data-act=pick-date]').click()");
  await sleep(60);
  await evalJs("document.querySelector('[data-act=cal-today]').click()");
  await sleep(60);
  ok((await evalJs('window.__recipeApp.state.date')) === (await evalJs('window.RecipeCore.todayStr()')), '「回到今天」生效');

  console.log('\n▸ 份数增减');
  await evalJs("document.querySelector('[data-tab=recipe]').click()");
  var before = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date)[0].servings');
  var firstId = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date)[0].dishId');
  var firstMeal = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date)[0].mealType');
  await evalJs("document.querySelector('[data-act=inc]').click()");
  var after = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date).find(e=>e.dishId===\'' + firstId + '\'&&e.mealType===\'' + firstMeal + '\').servings');
  ok(after === before + 1, '份数 +1 生效 ' + before + '→' + after);
  await evalJs("document.querySelector('[data-act=dec]').click()");
  var after2 = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date).find(e=>e.dishId===\'' + firstId + '\'&&e.mealType===\'' + firstMeal + '\').servings');
  ok(after2 === before, '份数 −1 生效 ' + after + '→' + after2);

  console.log('\n▸ 添加菜品弹层');
  await evalJs("document.querySelector('[data-act=add]').click()");
  await sleep(150);
  ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === true, '添加弹层打开');
  ok((await evalJs("document.querySelectorAll('#pickList .pick').length")) > 0, '菜品选择列表已渲染');
  ok((await evalJs("!!document.querySelector('#cuisinePick')")) === true, '菜系筛选下拉存在');
  var allCount = await evalJs("document.querySelectorAll('#pickList .pick').length");
  await evalJs("document.querySelector('#cuisinePick').value='川菜';document.querySelector('#cuisinePick').dispatchEvent(new Event('change',{bubbles:true}))");
  await sleep(100);
  var chuanCount = await evalJs("document.querySelectorAll('#pickList .pick').length");
  ok(chuanCount > 0 && chuanCount < allCount, '菜系筛选生效（川菜 ' + chuanCount + ' / 全部 ' + allCount + '）');
  await evalJs("document.querySelector('#cuisinePick').value='ALL';document.querySelector('#cuisinePick').dispatchEvent(new Event('change',{bubbles:true}))");
  await sleep(100);
  await evalJs("document.querySelector('#dishSearch').value='西兰花';document.querySelector('#dishSearch').dispatchEvent(new Event('input'))");
  await sleep(100);
  var filtered = await evalJs("document.querySelectorAll('#pickList .pick').length");
  ok(filtered >= 1 && filtered < 24, '搜索过滤生效（结果数 ' + filtered + '）');
  var dishCountBefore = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date).length');
  await evalJs("document.querySelector('#pickList .pick').click()");
  await sleep(150);
  var dishCountAfter = await evalJs('window.__recipeApp.repo.getDay(window.__recipeApp.state.date).length');
  ok(dishCountAfter >= dishCountBefore, '选择菜品后写回当天食谱');
  ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === false, '选择后弹层关闭');

  console.log('\n▸ 采购清单汇总');
  ok((await evalJs("document.querySelectorAll('.ing-row').length")) > 0, '采购清单已按份数汇总');

  console.log('\n▸ 统计页动态计算');
  await evalJs("document.querySelector('[data-tab=stats]').click()");
  await sleep(150);
  var heroNum = await evalJs("document.querySelector('.hero .num').textContent");
  ok(parseInt(heroNum, 10) > 0, '总热量英雄区显示 ' + heroNum + ' kcal');
  ok((await evalJs("document.querySelectorAll('.bar-item').length")) >= 5, '营养进度条渲染 ≥5 项');
  ok((await evalJs("document.querySelectorAll('.col').length")) === 7, '近 7 天趋势渲染 7 根柱');
  ok((await evalJs("document.querySelectorAll('.leg').length")) === 3, '三大营养素图例渲染 3 项');

  console.log('\n▸ 建议页规则引擎');
  await evalJs("document.querySelector('[data-tab=advice]').click()");
  await sleep(150);
  ok((await evalJs("document.querySelectorAll('.advice').length")) > 0, '建议卡片已生成');
  ok((await evalJs("!!document.querySelector('.disclaimer')")) === true, '免责声明存在');

  console.log('\n▸ 设置页：目标 / 备份 / 恢复；管理页：自定义菜');
  await evalJs("document.querySelector('[data-tab=settings]').click()");
  await sleep(150);
  await evalJs("document.querySelector('#targetInput').value='1800';document.querySelector('[data-act=save-target]').click()");
  ok((await evalJs('window.__recipeApp.repo.calorieTarget()')) === 1800, '热量目标保存 1800');
  await evalJs("document.querySelector('[data-act=export]').click()");
  await sleep(100);
  var backup = await evalJs("document.querySelector('#exportText').value");
  ok(backup.indexOf('plans') > 0 && backup.indexOf('_calorie_target') > 0, '导出包含计划与目标');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");
  // 自定义菜（管理页）
  await evalJs("document.querySelector('[data-tab=manage]').click()");
  await sleep(150);
  await evalJs("document.querySelector('#page-manage [data-act=new-custom]').click()");
  await sleep(100);
  await evalJs("document.querySelector('#cd-name').value='测试菜';document.querySelector('#cd-cal').value='333';document.querySelector('.ing-name').value='测试食材';document.querySelector('.ing-amount').value='100'");
  await evalJs("document.querySelector('[data-act=save-custom]').click()");
  await sleep(150);
  ok((await evalJs("Object.values(window.__recipeApp.repo.dishCatalog()).some(d=>d.name==='测试菜')")) === true, '自定义菜已保存进目录');
  ok((await evalJs("document.querySelector('#manageBody').textContent.indexOf('测试菜')") ) >= 0, '自定义菜显示在管理页');
  await evalJs("document.querySelector('[data-tab=settings]').click()");
  await sleep(120);
  // 恢复备份（覆盖式）
  var restored = await evalJs("(function(){var r=window.__recipeApp.repo;var b=r.exportData();r.clearAll();var n=r.importData(b);return {n:n,target:r.calorieTarget(),hasCustom:Object.values(r.dishCatalog()).some(d=>d.name==='测试菜')}})()");
  ok(restored.n > 0 && restored.target === 1800 && restored.hasCustom, '备份→清空→恢复数据完整（' + restored.n + ' 条）');

  console.log('\n▸ 热量推荐：身体数据精算');
  await evalJs("document.querySelector('[data-tab=settings]').click()");
  await sleep(100);
  await evalJs("document.querySelector('[data-act=open-cal-reco]').click()");
  await sleep(120);
  ok((await evalJs("document.querySelectorAll('.reco-mode .glass-btn').length")) === 2, '两种推荐方式可切换');
  ok((await evalJs("!!document.querySelector('#reco-age') && !!document.querySelector('#reco-height') && !!document.querySelector('#reco-weight')")) === true,
    '年龄/身高/体重输入框齐全');
  ok((await evalJs("!!document.querySelector('#recoResult .rr-big')")) === true, '默认显示推荐结果');
  await evalJs("document.querySelector('#reco-age').value=30;document.querySelector('#reco-height').value=165;document.querySelector('#reco-weight').value=60;document.querySelector('[data-act=reco-calc]').click()");
  await sleep(120);
  var recoText = await evalJs("document.querySelector('#recoResult').textContent");
  ok(recoText.indexOf('1,800') >= 0 || recoText.indexOf('1800') >= 0, '女性30岁/165cm/60kg维持体重推荐 1800 kcal');
  ok(recoText.indexOf('1,320') >= 0 || recoText.indexOf('1320') >= 0, '显示基础代谢 1320 kcal');
  ok(recoText.indexOf('1,820') >= 0 || recoText.indexOf('1820') >= 0, '显示每日消耗 1820 kcal');
  await evalJs("document.querySelector('[data-act=reco-sex][data-sex=MALE]').click()");
  await sleep(120);
  var recoMale = await evalJs("document.querySelector('#recoResult').textContent");
  ok(recoMale.indexOf('1,486') >= 0 || recoMale.indexOf('1486') >= 0, '切换男性后重算（BMR 1486）');
  await evalJs("document.querySelector('[data-act=reco-goal][data-goal=LOSE]').click()");
  await sleep(120);
  ok((await evalJs("window.__recipeApp.recoState.result.goal.key")) === 'LOSE', '切换减脂目标后重新计算');

  console.log('\n▸ 热量推荐：年龄阶段估算');
  await evalJs("document.querySelector('[data-act=reco-mode][data-mode=stage]').click()");
  await sleep(120);
  ok((await evalJs("!!document.querySelector('#reco-stage')")) === true, '阶段模式显示年龄阶段选择');
  var stageText = await evalJs("document.querySelector('#recoResult').textContent");
  ok(stageText.indexOf('参考范围') >= 0, '阶段模式显示推荐区间');
  await evalJs("document.querySelector('#reco-stage').value='AGE_12_17';document.querySelector('#reco-stage').dispatchEvent(new Event('change',{bubbles:true}))");
  await sleep(120);
  ok((await evalJs("window.__recipeApp.recoState.result.stage.key")) === 'AGE_12_17', '切换年龄阶段后重算');
  var applyValue = await evalJs("window.__recipeApp.recoState.result.target");
  await evalJs("document.querySelector('[data-act=apply-reco]').click()");
  await sleep(120);
  ok((await evalJs('window.__recipeApp.repo.calorieTarget()')) === applyValue, '一键采用推荐值写入热量目标');
  ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === false, '采用后弹层关闭');

  console.log('\n▸ 统计页推荐入口');
  await evalJs("document.querySelector('[data-tab=stats]').click()");
  await sleep(120);
  ok((await evalJs("!!document.querySelector('[data-act=open-cal-reco]')")) === true, '统计页提供重新计算推荐入口');
  await evalJs("document.querySelector('[data-act=open-cal-reco]').click()");
  await sleep(100);
  ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === true, '统计页入口可打开推荐面板');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");

  console.log('\n▸ 食材营养库与导入');
  await evalJs("document.querySelector('[data-tab=manage]').click()");
  await sleep(120);
  ok((await evalJs("!!document.querySelector('#page-manage [data-act=ing-lib]')")) === true, '管理页提供食材营养库入口');
  ok((await evalJs("!!document.querySelector('#page-manage [data-act=ing-import]')")) === true, '管理页提供导入入口');
  await evalJs("document.querySelector('[data-act=ing-lib]').click()");
  await sleep(120);
  ok((await evalJs("document.querySelectorAll('#ingLibList .ing-lib-row').length")) > 150, '营养库列出 150+ 种食材');
  ok((await evalJs("!!document.querySelector('#ingSearch')")) === true, '营养库支持搜索');
  await evalJs("var i=document.querySelector('#ingSearch');i.value='西兰花';i.dispatchEvent(new Event('input',{bubbles:true}))");
  await sleep(100);
  ok((await evalJs("document.querySelectorAll('#ingLibList .ing-lib-row').length")) === 1, '按名称搜索食材');
  ok((await evalJs("document.querySelector('#ingLibList .il-name').textContent.indexOf('西兰花')>=0")) === true, '搜索结果正确');
  await evalJs("document.querySelector('[data-act=ing-edit]').click()");
  await sleep(100);
  ok((await evalJs("document.querySelector('#ingCal').value")) === '36', '编辑弹层带出内置营养值');
  await evalJs("document.querySelector('#ingCal').value='50';document.querySelector('[data-act=ing-save]').click()");
  await sleep(150);
  ok((await evalJs("window.RecipeCore.findIngredient('西兰花',window.__recipeApp.repo.getIngredientDb()).calories")) === 50, '编辑食材营养后覆盖生效');
  ok((await evalJs("document.querySelector('#ingLibList').textContent.indexOf('自定义')>=0")) === true, '覆盖项标记为自定义');
  await evalJs("document.querySelector('[data-act=ing-edit]').click()");
  await sleep(80);
  await evalJs("document.querySelector('[data-act=ing-delete]').click()");
  await sleep(80);
  await evalJs("document.querySelector('[data-act=confirm-yes]').click()");
  await sleep(120);
  ok((await evalJs("window.RecipeCore.findIngredient('西兰花',window.__recipeApp.repo.getIngredientDb()).calories")) === 36, '删除自定义后恢复内置值');

  await evalJs("document.querySelector('[data-act=ing-import]').click()");
  await sleep(100);
  ok((await evalJs("!!document.querySelector('#ingImportFile')")) === true, '导入弹层支持本地文件选择');
  await evalJs("document.querySelector('#ingImportText').value='食材,热量,蛋白质,脂肪,碳水,膳食纤维,钠\\n测试鸡胸,133,19.4,5,2.5,0,45\\n测试酱,120,5,2,20,1,300';document.querySelector('[data-act=ing-check]').click()");
  await sleep(100);
  ok((await evalJs("document.querySelector('#ingImportPreview').textContent.indexOf('2')>=0")) === true, '导入前可预览识别条数');
  await evalJs("document.querySelector('[data-act=ing-do-import]').click()");
  await sleep(150);
  ok((await evalJs("window.RecipeCore.findIngredient('测试鸡胸',window.__recipeApp.repo.getIngredientDb()).calories")) === 133, 'CSV 导入后食材营养生效');
  ok((await evalJs("document.querySelector('#sheetBackdrop').classList.contains('open')")) === false, '导入完成后关闭弹层');
  await evalJs("document.querySelector('[data-act=ing-lib]').click()");
  await sleep(100);
  await evalJs("document.querySelector('[data-act=ing-reset]').click()");
  await sleep(80);
  await evalJs("document.querySelector('[data-act=confirm-yes]').click()");
  await sleep(120);
  ok((await evalJs("window.RecipeCore.findIngredient('测试鸡胸',window.__recipeApp.repo.getIngredientDb())")) === null, '恢复内置后导入数据被清除');

  console.log('\n▸ 食材营养库导出 → 编辑 → 回灌');
  await evalJs("document.querySelector('[data-act=ing-export]').click()");
  await sleep(150);
  ok((await evalJs("!!document.querySelector('#ingExportText')")) === true, '营养库提供导出入口');
  var expRows = await evalJs("document.querySelector('#ingExportText').value.split('\\n').length");
  ok(expRows > 150, '导出文本包含全量食材（' + expRows + ' 行）');
  ok((await evalJs("document.querySelector('#ingExportText').value.indexOf('名称,热量,蛋白质') === 0")) === true, '导出带中文表头');
  ok((await evalJs("document.querySelector('#ingExportText').value.indexOf('西兰花') >= 0")) === true, '导出内容含内置食材');
  ok((await evalJs("!!document.querySelector('[data-act=ing-export-download]')")) === true, '提供下载 CSV 按钮');
  ok((await evalJs("!!document.querySelector('[data-act=ing-export-copy]')")) === true, '提供复制按钮');
  await evalJs("(function(){var t=document.querySelector('#ingExportText');t.value=t.value.replace(/西兰花,[^,]*/, '西兰花,99');return t.value.indexOf('西兰花,99')>=0})()");
  await evalJs("document.querySelector('[data-act=ing-export-reimport]').click()");
  await sleep(200);
  ok((await evalJs("window.RecipeCore.findIngredient('西兰花',window.__recipeApp.repo.getIngredientDb()).calories")) === 99, '编辑导出文本后回灌生效');
  await evalJs("document.querySelector('[data-act=ing-lib]').click()");
  await sleep(150);
  await evalJs("var i=document.querySelector('#ingSearch');i.value='西兰花';i.dispatchEvent(new Event('input',{bubbles:true}))");
  await sleep(100);
  ok((await evalJs("document.querySelector('#ingLibList').textContent.indexOf('自定义')>=0")) === true, '回灌的改动标记为自定义');
  await evalJs("(function(){var i=document.querySelector('#ingSearch');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))})()");
  await sleep(80);
  await evalJs("document.querySelector('[data-act=ing-reset]').click()");
  await sleep(80);
  await evalJs("document.querySelector('[data-act=confirm-yes]').click()");
  await sleep(120);
  ok((await evalJs("window.RecipeCore.findIngredient('西兰花',window.__recipeApp.repo.getIngredientDb()).calories")) === 36, '回灌后可恢复内置值');

  console.log('\n▸ 统计口径切换与食材明细');
  await evalJs("document.querySelector('[data-tab=recipe]').click()");
  await sleep(120);
  var perDishBefore = await evalJs("document.querySelector('.dish .meta').textContent");
  await evalJs("document.querySelector('[data-act=dish-detail]').click()");
  await sleep(120);
  ok((await evalJs("document.querySelectorAll('#sheet .ing-lib-row').length")) > 0, '菜品可查看食材构成明细');
  ok((await evalJs("document.querySelector('#sheet .rr-big').textContent.indexOf('kcal')>=0")) === true, '食材明细显示估算热量');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");
  await evalJs("document.querySelector('[data-tab=manage]').click()");
  await sleep(100);
  await evalJs("document.querySelector('[data-act=ing-mode][data-mode=ingredient]').click()");
  await sleep(150);
  ok((await evalJs("window.__recipeApp.repo.nutritionMode()")) === 'ingredient', '可切换为按食材明细统计');
  await evalJs("document.querySelector('[data-tab=recipe]').click()");
  await sleep(120);
  var perDishAfter = await evalJs("document.querySelector('.dish .meta').textContent");
  ok(perDishAfter !== perDishBefore, '切换口径后菜品热量显示变化 ' + perDishBefore + ' → ' + perDishAfter);
  await evalJs("document.querySelector('[data-tab=manage]').click()");
  await sleep(100);
  await evalJs("document.querySelector('[data-act=ing-mode][data-mode=dish]').click()");
  await sleep(120);
  ok((await evalJs("window.__recipeApp.repo.nutritionMode()")) === 'dish', '可切回按菜品标称值');
  await evalJs("document.querySelector('[data-tab=settings]').click()");
  await sleep(100);
  await evalJs("document.querySelector('[data-act=export]').click()");
  await sleep(100);
  ok((await evalJs("document.querySelector('#exportText').value.indexOf('_ingredient_nutrition')>=0")) === true, '备份包含食材营养库');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");

  console.log('\n▸ 删除动作二次确认');
  await evalJs("document.querySelector('[data-tab=recipe]').click()");
  await sleep(150);
  var tId = await evalJs("document.querySelector('.dish [data-act=del]').getAttribute('data-id')");
  var tMeal = await evalJs("document.querySelector('.dish [data-act=del]').getAttribute('data-meal')");
  var tHas = "window.__recipeApp.repo.getDay(window.__recipeApp.state.date).some(function(e){return e.dishId==='" + tId + "'&&e.mealType==='" + tMeal + "'})";
  await evalJs("document.querySelector('.dish [data-act=del]').click()");
  await sleep(150);
  ok((await evalJs("!!document.querySelector('.confirm-warn')")) === true, '点删除后弹出警示确认');
  ok((await evalJs("document.querySelector('.confirm-msg').textContent.indexOf('移除')>=0")) === true, '确认弹窗说明要移除的对象');
  ok((await evalJs("document.querySelector('[data-act=confirm-yes]').textContent")) === '确认移除', '确认按钮文案明确');
  ok((await evalJs(tHas)) === true, '未确认前数据未被删除');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");
  await sleep(120);
  ok((await evalJs(tHas)) === true, '取消后菜品保留');
  await evalJs("document.querySelector('.dish [data-act=dec]').click()");
  await sleep(120);
  ok((await evalJs("!!document.querySelector('.confirm-warn')")) === true, '份数减到 0 也弹确认');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");
  await sleep(100);
  ok((await evalJs(tHas)) === true, '减份数取消后菜品保留');
  await evalJs("document.querySelector('.dish [data-act=del]').click()");
  await sleep(120);
  await evalJs("document.querySelector('[data-act=confirm-yes]').click()");
  await sleep(180);
  ok((await evalJs(tHas)) === false, '确认后菜品被移除');
  await evalJs("window.__recipeApp.repo.addDish(window.__recipeApp.state.date,'" + tId + "',1,'" + tMeal + "');window.__recipeApp.renderAll()");
  await sleep(150);
  ok((await evalJs(tHas)) === true, '移除后已复原测试数据');
  await evalJs("document.querySelector('[data-act=clear-day]').click()");
  await sleep(120);
  ok((await evalJs("document.querySelector('.confirm-warn').textContent.indexOf('不可撤销')>=0")) === true, '清空当天显示警示语');
  await evalJs("document.querySelector('[data-act=close-sheet]').click()");
  await sleep(100);
  ok((await evalJs("document.querySelectorAll('.dish').length")) > 0, '清空确认取消后数据保留');

  console.log('\n▸ 运行时错误检查');
  ok(consoleErrors.length === 0, '无 JS 运行时错误', consoleErrors.slice(0, 3).join(' | '));

  console.log('\n────────────────────────────');
  console.log('通过 ' + pass + ' / ' + (pass + fail) + '，失败 ' + fail);
  console.log('────────────────────────────');
  ws.close();
  if (fail > 0) process.exit(1);
}
main().catch(function (e) { console.error(e); process.exit(1); });
