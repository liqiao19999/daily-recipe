/*
 * 每日食谱核心逻辑自动化测试
 * 运行：node test-recipe-core.js
 * 覆盖：数据目录 / 营养计算 / 仓库增删改查 / 餐次移动合并 / 采购汇总 /
 *       建议规则各分支 / 热量目标 / 备份恢复 / 清空 / 日期工具
 */
var C = require('./recipe-core.js');

var pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; }
  else { fail++; console.error('  ✗ FAIL: ' + name); }
}
function eq(a, b, name) { ok(a === b, name + ' [got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ']'); }
function near(a, b, name) { ok(Math.abs(a - b) < 1e-6, name + ' [got ' + a + ', want ' + b + ']'); }
function hasTitle(list, t, name) { ok(list.some(function (x) { return x.title === t; }), name + ' [missing ' + t + ']'); }
function group(name) { console.log('\n▸ ' + name); }

/* ---------- 1. 数据目录 ---------- */
group('数据目录');
eq(C.BUILTIN_DISHES.length, 441, '内置菜谱共 441 道');
var ids = C.BUILTIN_DISHES.map(function (d) { return d.id; });
eq(new Set(ids).size, 441, '菜谱 id 无重复');
eq(new Set(C.BUILTIN_DISHES.map(function (d) { return d.name; })).size, 441, '菜名无重复');
var catCount = {};
C.BUILTIN_DISHES.forEach(function (d) { catCount[d.category] = (catCount[d.category] || 0) + 1; });
eq(catCount.MEAT, 154, '荤菜 154 道');
eq(catCount.VEGETABLE, 71, '素菜 71 道');
eq(catCount.STAPLE, 122, '主食 122 道');
eq(catCount.SOUP, 52, '汤羹 52 道');
C.BUILTIN_DISHES.forEach(function (d) {
  ok(d.nutrition.calories > 0 && d.nutrition.protein >= 0 && d.ingredients.length > 0, d.name + ' 营养与食材完整');
});
['baozi', 'xiaolongbao', 'jiaozi', 'roujiamo', 'jianbingguozi', 'luosifen'].forEach(function (id) {
  ok(ids.indexOf(id) >= 0, '含日常主食 ' + id);
});
['dongpo rou', 'gongbaojiding', 'baiqie ji', 'fotiaoqiang', 'duojiao yutou', 'chouguiyu'].forEach(function (id) {
  ok(ids.indexOf(id) >= 0, '含菜系代表菜 ' + id);
});
C.CUISINES.forEach(function (cu) {
  ok(C.BUILTIN_DISHES.some(function (d) { return d.tags.indexOf(cu.label) >= 0; }), '菜系「' + cu.label + '」有菜品');
});
var hsr = C.BUILTIN_DISHES.filter(function (d) { return d.id === 'hongshaorou'; })[0];
eq(hsr.nutrition.calories, 680, '红烧肉热量 680');
eq(hsr.nutrition.sodium, 900, '红烧肉钠 900');
eq(hsr.ingredients.length, 6, '红烧肉 6 项食材调料');
eq(hsr.ingredients[0].type, 'MAIN', '五花肉为主料');
eq(hsr.ingredients[1].type, 'SEASONING', '生抽为调料');

/* ---------- 2. 营养计算 ---------- */
group('营养计算');
var mifan = C.BUILTIN_DISHES.filter(function (d) { return d.id === 'mifan'; })[0];
var sum = C.addN(hsr.nutrition, mifan.nutrition);
near(sum.calories, 910, '加法 680+230=910');
near(sum.protein, 23, '加法蛋白 18+5=23');
var scaled = C.scaleN(hsr.nutrition, 2);
near(scaled.calories, 1360, '翻倍 680*2=1360');
near(C.totalEnergy(C.nutrition(10, 10, 20, 10)), 10 * 4 + 20 * 9 + 10 * 4, '供能=蛋白4+脂肪9+碳水4');
eq(JSON.stringify(C.macroPercent(C.nutrition(0, 40, 0, 0))), '[100,0,0]', '纯蛋白供能 100%');
eq(JSON.stringify(C.macroPercent(C.nutrition(0, 10, 20, 10))), '[15,69,15]', '混合供能占比正确');
eq(JSON.stringify(C.macroPercent(C.nutrition(0, 0, 0, 0))), '[0,0,0]', '零营养不除零');

/* ---------- 3. 仓库 CRUD ---------- */
group('仓库 CRUD');
var store = C.createMemoryStorage();
var repo = new C.Repository(store);
var D = '2026-12-13';
repo.addDish(D, 'mifan', 1, 'LUNCH');
repo.addDish(D, 'mifan', 2, 'LUNCH');
eq(repo.getDay(D).length, 1, '同菜同餐累加为 1 条');
near(repo.getDay(D)[0].servings, 3, '同菜同餐份数累加 1+2=3');
repo.addDish(D, 'mifan', 1, 'BREAKFAST');
eq(repo.getDay(D).length, 2, '不同餐次分开记录');
repo.removeDish(D, 'mifan', 'LUNCH');
eq(repo.getDay(D).length, 1, '按餐次删除只删目标餐');
eq(repo.getDay(D)[0].mealType, 'BREAKFAST', '剩余为早餐记录');
repo.removeDish(D, 'mifan');
eq(repo.getDay(D).length, 0, '不指定餐次删除全部该菜');
repo.addDish(D, 'mifan', 1, 'BREAKFAST');
repo.setServings(D, 'mifan', 4, 'BREAKFAST');
near(repo.getDay(D)[0].servings, 4, '设置份数生效');

/* ---------- 4. 餐次移动与合并 ---------- */
group('餐次移动与合并');
repo.clearDay(D);
repo.addDish(D, 'mifan', 2, 'BREAKFAST');
repo.addDish(D, 'mifan', 3, 'DINNER');
repo.moveDish(D, 'mifan', 'BREAKFAST', 'DINNER');
eq(repo.getDay(D).length, 1, '移动后合并为 1 条');
eq(repo.getDay(D)[0].mealType, 'DINNER', '合并到晚餐');
near(repo.getDay(D)[0].servings, 5, '合并份数 2+3=5');
repo.moveDish(D, 'mifan', 'DINNER', 'DINNER');
eq(repo.getDay(D).length, 1, '同餐次移动无副作用');

/* ---------- 5. 按餐次分组 / 汇总 / 采购清单 ---------- */
group('分组 / 营养汇总 / 采购汇总');
repo.clearDay(D);
repo.addDish(D, 'mifan', 2, 'LUNCH');
repo.addDish(D, 'xihualan', 1, 'LUNCH');
repo.addDish(D, 'xiaomi zhou', 1, 'BREAKFAST');
var catalog = repo.dishCatalog();
var entries = repo.getDay(D);
eq(C.byMeal(entries).length, 2, 'byMeal 只返回有菜的餐次');
eq(C.byMeal(entries)[0].meal.key, 'BREAKFAST', 'byMeal 顺序早在前');
var tn = C.totalNutrition(entries, catalog);
near(tn.calories, 2 * 230 + 120 + 150, '当日总热量汇总正确');
near(C.nutritionOf(entries, 'LUNCH', catalog).calories, 2 * 230 + 120, '午餐热量汇总正确');
var ing = C.aggregatedIngredients(entries, catalog);
var rice = ing.filter(function (x) { return x.name === '大米'; })[0];
near(rice.amount, 160, '大米按 2 份汇总为 160g');
eq(rice.type, 'MAIN', '大米归类主料');
var oil = ing.filter(function (x) { return x.name === '食用油'; })[0];
eq(oil.type, 'SEASONING', '食用油归类调料');
ok(ing.findIndex(function (x) { return x.type === 'MAIN'; }) < ing.findIndex(function (x) { return x.type === 'SEASONING'; }), '主料排在调料前');
eq(C.amountText({ amount: 160, unit: 'g' }), '160g', '整数用量文本');
eq(C.amountText({ amount: 8.5, unit: 'ml' }), '8.5ml', '小数用量文本');
repo.clearDay(D);
eq(repo.getDay(D).length, 0, '清空某天生效');

/* ---------- 6. recordedDates ---------- */
group('日期索引');
repo.saveDay('2026-12-20', []);
repo.saveDay('2026-12-18', []);
repo.setCalorieTarget(1800);
eq(JSON.stringify(repo.recordedDates()), '["2026-12-18","2026-12-20"]', '已记录日期升序且排除内部 key');

/* ---------- 7. 自定义菜 ---------- */
group('自定义菜品');
var custom = {
  id: 'custom_1', name: '我的凉拌菜', category: 'VEGETABLE', custom: true,
  nutrition: C.nutrition(120, 5, 6, 12, 3, 200),
  ingredients: [C.nutrition && { name: '黄瓜', amount: 200, unit: 'g', type: 'MAIN' }], tags: ['低脂']
};
repo.saveCustomDish(custom);
eq(repo.customDishes().length, 1, '保存自定义菜');
eq(repo.dishCatalog()['custom_1'].name, '我的凉拌菜', '自定义菜进入目录');
repo.addDish('2026-12-18', 'custom_1', 1, 'LUNCH');
repo.deleteCustomDish('custom_1');
eq(repo.customDishes().length, 0, '删除自定义菜');
eq(repo.getDay('2026-12-18').filter(function (e) { return e.dishId === 'custom_1'; }).length, 0, '删除自定义菜级联清除各天引用');

/* ---------- 8. 热量目标 ---------- */
group('热量目标');
eq(repo.calorieTarget(), 1800, '读取已设目标');
repo.setCalorieTarget(2200);
eq(repo.calorieTarget(), 2200, '更新目标');
store.setItem('_calorie_target', 'abc');
eq(repo.calorieTarget(), 2000, '非法目标回退默认 2000');

/* ---------- 9. 备份 / 恢复 / 清空 ---------- */
group('备份 / 恢复 / 清空');
var bstore = C.createMemoryStorage();
var b = new C.Repository(bstore);
b.setCalorieTarget(1750);
b.saveCustomDish({
  id: 'c2', name: '牛肉面', category: 'STAPLE', nutrition: C.nutrition(520, 20, 15, 70, 2, 600),
  ingredients: [{ name: '面条', amount: 150, unit: 'g', type: 'MAIN' }], tags: []
});
b.addDish('2026-12-13', 'hongshaorou', 1, 'LUNCH');
b.addDish('2026-12-13', 'mifan', 2, 'LUNCH');
var backup = b.exportData();
var parsed = JSON.parse(backup);
eq(parsed._version, 1, '备份版本号');
eq(parsed._calorie_target, '1750', '备份含热量目标');
eq(parsed.plans['2026-12-13'].length, 2, '备份含每日计划');
eq(parsed._custom_dishes.length, 1, '备份含自定义菜');
b.clearAll();
eq(b.recordedDates().length, 0, '清空后无日期');
eq(b.customDishes().length, 0, '清空后无自定义菜');
eq(b.calorieTarget(), 2000, '清空后目标回默认');
var restored = b.importData(backup);
eq(restored, 2, '恢复返回记录条数');
eq(b.calorieTarget(), 1750, '恢复热量目标');
eq(b.customDishes().length, 1, '恢复自定义菜');
eq(b.getDay('2026-12-13').length, 2, '恢复每日计划');
near(b.getDay('2026-12-13')[1].servings, 2, '恢复份数正确');
eq(b.importData('这不是 JSON'), -1, '损坏数据返回 -1');
eq(b.getDay('2026-12-13').length, 2, '恢复失败不破坏现有数据');

/* ---------- 10. 建议规则引擎 ---------- */
group('建议规则引擎');
var empty = C.buildAdvice([], catalog, 2000);
hasTitle(empty, '热量摄入偏低', '空食谱→热量偏低');
hasTitle(empty, '蛋白质不足', '空食谱→蛋白质不足');
hasTitle(empty, '今日缺少蔬菜', '空食谱→缺少蔬菜');
hasTitle(empty, '缺少主食', '空食谱→缺少主食');

var heavy = [];
heavy.push({ dishId: 'hongshaorou', servings: 4, mealType: 'LUNCH' });
var a1 = C.buildAdvice(heavy, catalog, 2000);
hasTitle(a1, '热量摄入偏高', '高热量→偏高');
hasTitle(a1, '脂肪供能偏高', '高脂→脂肪供能偏高');
hasTitle(a1, '钠摄入偏高', '高钠→钠偏高');
hasTitle(a1, '今日缺少蔬菜', '纯荤→缺蔬菜');

var balanced = [
  { dishId: 'xiaomi zhou', servings: 1, mealType: 'BREAKFAST' },
  { dishId: 'mifan', servings: 1, mealType: 'LUNCH' },
  { dishId: 'xihualan', servings: 1, mealType: 'LUNCH' },
  { dishId: 'hongshaorou', servings: 1, mealType: 'LUNCH' },
  { dishId: 'donggu paigu tang', servings: 1, mealType: 'DINNER' }
];
var a2 = C.buildAdvice(balanced, catalog, 2000);
hasTitle(a2, '三餐规律', '三餐覆盖→三餐规律');
hasTitle(a2, '搭配较为均衡', '多类别→搭配均衡');
ok(!a2.some(function (x) { return x.title === '热量摄入偏低'; }), '均衡餐不报热量偏低');

var oneMeal = [
  { dishId: 'mifan', servings: 1, mealType: 'LUNCH' },
  { dishId: 'xihualan', servings: 1, mealType: 'LUNCH' }
];
hasTitle(C.buildAdvice(oneMeal, catalog, 2000), '餐次过于集中', '多菜同餐→餐次集中');

var lowFat = [{ dishId: 'mifan', servings: 5, mealType: 'LUNCH' }];
hasTitle(C.buildAdvice(lowFat, catalog, 2000), '脂肪供能偏低', '极低脂→脂肪供能偏低');

var lowTarget = C.buildAdvice(balanced, catalog, 1000);
hasTitle(lowTarget, '热量摄入偏高', '低目标下同样饮食→偏高（目标生效）');
var highTarget = C.buildAdvice(heavy, catalog, 4000);
ok(!highTarget.some(function (x) { return x.title === '热量摄入偏高'; }), '高目标下高热量不再报偏高（目标生效）');

/* ---------- 11. 日期工具 ---------- */
group('日期工具');
eq(C.todayStr(new Date(2026, 11, 13)), '2026-12-13', 'todayStr 补零');
eq(C.shiftDate('2026-12-31', 1), '2027-01-01', '跨年 +1 天');
eq(C.shiftDate('2026-03-01', -1), '2026-02-28', '跨月 -1 天');
eq(C.formatDate('2026-12-13'), '12月13日 周日', '日期格式化含周日');
eq(C.formatDate('2026-12-14'), '12月14日 周一', '日期格式化含周一');
eq(C.suggestCurrentMeal(new Date(2026, 11, 13, 8)), 'BREAKFAST', '8点建议早餐');
eq(C.suggestCurrentMeal(new Date(2026, 11, 13, 12)), 'LUNCH', '12点建议午餐');
eq(C.suggestCurrentMeal(new Date(2026, 11, 13, 19)), 'DINNER', '19点建议晚餐');
eq(C.suggestCurrentMeal(new Date(2026, 11, 13, 23)), 'SNACK', '23点建议加餐');

/* ---------- 12. 热量推荐 ---------- */
group('热量推荐');
eq(C.formatFullDate('2026-12-13'), '2026年12月13日 星期日', '完整日期含年月日星期');
eq(C.AGE_STAGES.length, 6, '年龄阶段共 6 档');
eq(C.ACTIVITY_LEVELS.length, 5, '活动量共 5 档');
eq(C.CALORIE_GOALS.length, 3, '目标共 3 档');
eq(C.ageStageFor(4).key, 'AGE_4_6', '4岁归入幼儿档');
eq(C.ageStageFor(17).key, 'AGE_12_17', '17岁归入青少年档');
eq(C.ageStageFor(18).key, 'AGE_18_49', '18岁归入成年档');
eq(C.ageStageFor(65).key, 'AGE_65_PLUS', '65岁归入老年档');
eq(C.ageStageFor(121), null, '超出年龄范围无阶段');
var rf = C.recommendByBody({ sex: 'FEMALE', age: 30, height: 165, weight: 60, activity: 'LIGHT', goal: 'MAINTAIN' });
ok(rf.ok, '女性身体数据计算成功');
eq(rf.bmr, 1320, '女性 BMR = 1320（Mifflin-St Jeor）');
eq(rf.tdee, 1820, '女性轻度活动 TDEE = 1820');
eq(rf.target, 1800, '维持体重目标按 50 取整 = 1800');
eq(rf.protein, 72, '蛋白质 = 60kg × 1.2');
eq(rf.fat, 50, '脂肪供能按 25%');
ok(rf.carbs > 0 && rf.protein * 4 + rf.fat * 9 + rf.carbs * 4 > 1600, '三大营养素能覆盖热量');
var rm = C.recommendByBody({ sex: 'MALE', age: 30, height: 180, weight: 75, activity: 'MODERATE', goal: 'LOSE' });
eq(rm.bmr, 1730, '男性 BMR = 1730');
eq(rm.tdee, 2680, '男性中度活动 TDEE = 2680');
eq(rm.target, 2300, '减脂目标取 50 的整数倍');
eq(rm.protein, 105, '减脂蛋白质 = 75kg × 1.4');
var rg = C.recommendByBody({ sex: 'MALE', age: 25, height: 175, weight: 70, activity: 'ACTIVE', goal: 'GAIN' });
ok(rg.target > rg.tdee, '增肌目标高于 TDEE');
eq(rg.protein, 112, '增肌蛋白质 = 70kg × 1.6');
ok(!C.recommendByBody({ sex: 'FEMALE', age: 1, height: 165, weight: 60 }).ok, '年龄 1 岁被拒绝');
ok(!C.recommendByBody({ sex: 'FEMALE', age: 30, height: 70, weight: 60 }).ok, '身高 70cm 被拒绝');
ok(!C.recommendByBody({ sex: 'FEMALE', age: 30, height: 165, weight: 10 }).ok, '体重 10kg 被拒绝');
var unknown = C.recommendByBody({ sex: 'X', age: 30, height: 165, weight: 60, activity: 'X', goal: 'X' });
ok(unknown.ok && unknown.sex === 'FEMALE' && unknown.activity.key === 'LIGHT', '未知参数回退到安全默认值');
var st1 = C.recommendByStage({ sex: 'FEMALE', stage: 'AGE_18_49' });
eq(st1.low, 1600, '成年女性参考下限 1600');
eq(st1.high, 2200, '成年女性参考上限 2200');
eq(st1.target, 1900, '阶段推荐取区间中值 1900');
var st2 = C.recommendByStage({ sex: 'MALE', stage: 'AGE_65_PLUS' });
eq(st2.target, 1950, '老年男性区间中值 1950');
ok(C.recommendByStage({ sex: 'MALE', stage: 'AGE_12_17' }).target > st1.target, '青少年推荐高于成年女性');

/* ---------- 食材营养库 ---------- */
console.log('\n▸ 食材营养库');
var idb = C.makeIngredientDb();
ok(C.INGREDIENT_NUTRITION_LIST.length >= 170, '内置食材营养记录 >= 170 条');
var missingIng = [];
var seenIng = {};
C.BUILTIN_DISHES.forEach(function (d) {
  d.ingredients.forEach(function (i) {
    if (!C.findIngredient(i.name, idb) && !seenIng[i.name]) { missingIng.push(i.name); seenIng[i.name] = 1; }
  });
});
eq(missingIng.length, 0, '441 道菜的全部食材均有营养数据' + (missingIng.length ? '：' + missingIng.join(',') : ''));
ok(C.findIngredient('蒜', idb).name === '大蒜', '别名「蒜」解析到「大蒜」');
ok(C.findIngredient('黑木耳', idb).name === '木耳', '别名「黑木耳」解析到「木耳」');
eq(C.findIngredient('不存在的食材', idb), null, '未知食材返回 null');
eq(C.ingredientGrams({ amount: 80, unit: 'g' }, C.findIngredient('大米', idb)), 80, '克单位直接换算');
ok(Math.abs(C.ingredientGrams({ amount: 10, unit: 'ml' }, C.findIngredient('食用油', idb)) - 9.2) < 1e-9, '毫升按油脂密度 0.92 换算');
eq(C.ingredientGrams({ amount: 2, unit: '个' }, C.findIngredient('鸡蛋', idb)), 100, '鸡蛋按每个 50g 换算');
eq(C.ingredientGrams({ amount: 8, unit: '只' }, C.findIngredient('大虾', idb)), 160, '大虾按每只 20g 换算');
function dishById(id) { return C.BUILTIN_DISHES.filter(function (d) { return d.id === id; })[0]; }
var estRice = C.estimateDishNutrition(dishById('mifan'), idb);
eq(Math.round(estRice.nutrition.calories), 277, '米饭由大米 80g 估算出 277 kcal');
eq(estRice.matched.length, 1, '米饭全部食材均匹配');
eq(estRice.unmatched.length, 0, '米饭无未匹配食材');
var estBroccoli = C.estimateDishNutrition(dishById('xihualan'), idb);
eq(Math.round(estBroccoli.nutrition.calories), 152, '西兰花按四种食材合计 152 kcal');
ok(estBroccoli.nutrition.sodium > 800, '盐的钠被计入（>800mg）');
var estUnknown = C.estimateDishNutrition({ ingredients: [{ name: '宇宙射线', amount: 100, unit: 'g' }] }, idb);
eq(estUnknown.nutrition.calories, 0, '未知食材不产生热量');
eq(estUnknown.unmatched.length, 1, '未知食材被记录');
var cat = {};
C.BUILTIN_DISHES.forEach(function (d) { cat[d.id] = d; });
var catDish = C.effectiveCatalog(cat, idb, 'dish');
eq(catDish.mifan.nutrition.calories, cat.mifan.nutrition.calories, '菜品口径保持原营养值');
var catIng = C.effectiveCatalog(cat, idb, 'ingredient');
ok(Math.abs(catIng.mifan.nutrition.calories - 276.8) < 0.01, '食材口径替换菜品营养');
eq(cat.mifan.nutrition.calories, 230, '切换口径不修改原菜谱数据');

console.log('\n▸ 食材数据导入');
var pJson = C.parseIngredientNutrition('[{"name":"测试豆腐","calories":80,"protein":8,"脂肪":4}]');
ok(pJson.ok && pJson.count === 1, 'JSON 数组解析成功');
eq(pJson.items[0].calories, 80, 'JSON 数字字段解析');
eq(pJson.items[0].fat, 4, 'JSON 中文字段名映射');
var pObj = C.parseIngredientNutrition('{"测试油":{"热量":"900 kcal","脂肪":"100g"}}');
ok(pObj.ok && pObj.items[0].calories === 900, 'JSON 对象形式与带单位数字解析');
var pCsv = C.parseIngredientNutrition('食材,热量,蛋白质,脂肪,碳水,膳食纤维,钠\n自制酱,120,5,2,20,1,300');
ok(pCsv.ok && pCsv.count === 1, '带中文表头的 CSV 解析成功');
eq(pCsv.items[0].sodium, 300, 'CSV 钠字段解析');
eq(pCsv.items[0].protein, 5, 'CSV 蛋白质字段解析');
var pCsv2 = C.parseIngredientNutrition('自制粉,350,10,2,75,2,5');
ok(pCsv2.ok && pCsv2.items[0].calories === 350, '无表头 CSV 按默认列顺序解析');
var pTsv = C.parseIngredientNutrition('name\tcalories\tprotein\n测试粉\t360\t12');
ok(pTsv.ok && pTsv.items[0].protein === 12, 'TSV 解析成功');
ok(!C.parseIngredientNutrition('').ok, '空内容导入失败');
ok(!C.parseIngredientNutrition('[{"name":"缺热量"}]').ok, '缺少热量的记录被拒绝');
ok(C.parseIngredientNutrition('# 注释\n米饭,116,2.6,0.3,25.9,0.3,2').count === 1, '注释行被忽略');

console.log('\n▸ 食材营养库导出与回灌');
var expSource = [
  { name: '白切鸡', calories: 167, protein: 19.4, fat: 9.6, carbs: 0, fiber: 0, sodium: 62, gramPerUnit: 0, density: 1, aliases: ['白斩鸡', '水煮鸡'] },
  { name: '自制"酱",料', calories: 300, protein: 2, fat: 28, carbs: 8, fiber: 1, sodium: 900, gramPerUnit: 15, density: 1.1, aliases: [] }
];
var expCsv = C.ingredientCsv(expSource);
ok(expCsv.split('\n')[0].indexOf('名称') === 0 && expCsv.indexOf('膳食纤维') >= 0, '导出 CSV 带完整中文表头');
var expBack = C.parseIngredientNutrition(expCsv);
ok(expBack.ok && expBack.count === 2 && expBack.errors.length === 0, '导出的 CSV 可直接再导入（含逗号/引号名称）');
eq(expBack.items[0].aliases.length, 2, '别名随导出保留');
eq(expBack.items[0].aliases[1], '水煮鸡', '别名内容正确');
eq(expBack.items[1].name, '自制"酱",料', '含引号名称往返无损');
eq(expBack.items[1].gramPerUnit, 15, '个重往返保留');
eq(expBack.items[1].density, 1.1, '密度往返保留');
var fullDb = C.makeIngredientDb().items;
var fullList = Object.keys(fullDb).map(function (k) { return fullDb[k]; });
var fullBack = C.parseIngredientNutrition(C.ingredientCsv(fullList));
eq(fullBack.count, C.INGREDIENT_NUTRITION_LIST.length, '内置全量导出后可原样导回');

console.log('\n▸ 食材库持久化与备份');
var istore = C.createMemoryStorage();
var irepo = new C.Repository(istore);
eq(irepo.nutritionMode(), 'dish', '默认按菜品营养统计');
irepo.setNutritionMode('ingredient');
eq(irepo.nutritionMode(), 'ingredient', '可切换为按食材统计');
eq(irepo.setIngredientNutrition([{ name: '大米', calories: 300, protein: 7 }]), 1, '导入覆盖内置食材成功');
eq(C.findIngredient('大米', irepo.getIngredientDb()).calories, 300, '覆盖后营养值生效');
eq(irepo.ingredientList().filter(function (r) { return r.name === '大米' && r.custom; }).length, 1, '自定义覆盖标记正确');
var pImp = C.parseIngredientNutrition('新食材,150,9,5,18,2,40');
irepo.setIngredientNutrition(pImp.items);
eq(C.findIngredient('新食材', irepo.getIngredientDb()).calories, 150, '解析结果可直接写入仓库');
irepo.deleteIngredientNutrition('新食材');
eq(C.findIngredient('新食材', irepo.getIngredientDb()), null, '可删除自定义食材');
var ibak = irepo.exportData();
ok(ibak.indexOf('_ingredient_nutrition') >= 0 && /"calories"\s*:\s*300/.test(ibak), '备份包含食材营养库');
ok(ibak.indexOf('_nutrition_mode') >= 0, '备份包含统计口径');
var irepo2 = new C.Repository(C.createMemoryStorage());
ok(irepo2.importData(ibak) >= 0, '备份可恢复');
eq(C.findIngredient('大米', irepo2.getIngredientDb()).calories, 300, '恢复后自定义食材生效');
eq(irepo2.nutritionMode(), 'ingredient', '恢复后统计口径生效');
irepo2.resetIngredientNutrition();
eq(C.findIngredient('大米', irepo2.getIngredientDb()).calories, 346, '重置后恢复内置值');

/* ---------- 汇总 ---------- */
console.log('\n────────────────────────────');
console.log('通过 ' + pass + ' / ' + (pass + fail) + '，失败 ' + fail);
console.log('────────────────────────────');
if (fail > 0) process.exit(1);
