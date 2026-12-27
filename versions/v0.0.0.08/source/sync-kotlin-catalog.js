/*
 * 把 recipe-core.js 中的内置菜谱同步到 Kotlin 的 RecipeCatalog.kt。
 * 运行：node sync-kotlin-catalog.js
 * 核心逻辑改动后必须重跑本脚本 + node build-preview.js。
 */
var fs = require('fs');
var path = require('path');
var C = require('./recipe-core.js');

var file = path.join(__dirname, 'app/src/main/java/com/example/myapp/data/RecipeCatalog.kt');
var src = fs.readFileSync(file, 'utf8');

function num(v) {
  var s = String(v);
  return s.indexOf('.') < 0 ? s + '.0' : s;
}
function str(v) { return '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
function ing(i) {
  return (i.type === 'SEASONING' ? 'season' : 'main') + '(' + str(i.name) + ', ' + num(i.amount) + ', ' + str(i.unit || 'g') + ')';
}
function dishLine(d) {
  var n = d.nutrition;
  return '        dish(' + [str(d.id), str(d.name), d.category, num(n.calories), num(n.protein), num(n.fat), num(n.carbs)].join(', ') +
    ', fiber = ' + num(n.fiber) + ', sodium = ' + num(n.sodium) + ',\n' +
    '            tags = listOf(' + (d.tags || []).map(str).join(', ') + '),\n' +
    '            ingredients = listOf(\n' +
    d.ingredients.map(function (i) { return '                ' + ing(i); }).join(',\n') + '\n' +
    '            ))';
}

var groupNames = { MEAT: '荤菜', VEGETABLE: '素菜', STAPLE: '主食 / 早餐 / 面食 / 小吃', SOUP: '汤羹' };
// 每 40 道菜拆一个函数：单个静态初始化块超过 JVM 64KB 方法上限会报 "Method too large"
var DISH_CHUNK = 40;
var dishChunks = [];
var curChunk = [];
C.CATEGORIES.forEach(function (cat) {
  var list = C.BUILTIN_DISHES.filter(function (d) { return d.category === cat.key; });
  if (!list.length) return;
  var header = '        // ===== ' + (groupNames[cat.key] || cat.label) + ' =====\n';
  list.forEach(function (d, idx) {
    if (curChunk.length >= DISH_CHUNK) { dishChunks.push(curChunk); curChunk = []; }
    curChunk.push((idx === 0 ? header : '') + dishLine(d));
  });
});
if (curChunk.length) dishChunks.push(curChunk);

var generated = dishChunks.map(function (chunk, i) {
  return '    private fun group' + (i + 1) + '(): List<Dish> = listOf(\n' + chunk.join(',\n') + '\n    )';
}).join('\n\n');
var sumExpr = dishChunks.map(function (_, i) { return 'group' + (i + 1) + '()'; }).join(' + ');
var start = src.indexOf('    val dishes: List<Dish>');
var byIdIdx = src.indexOf('\n    val byId:', start);
if (start < 0 || byIdIdx < 0) { console.error('未找到菜谱列表标记，同步中止'); process.exit(1); }
var out = src.slice(0, start) + generated + '\n\n    val dishes: List<Dish> = ' + sumExpr + src.slice(byIdIdx);
fs.writeFileSync(file, out, 'utf8');
console.log('已同步 ' + C.BUILTIN_DISHES.length + ' 道菜到 RecipeCatalog.kt（' + dishChunks.length + ' 组）');

/* 同步食材营养库到 Kotlin（唯一数据源仍是 recipe-core.js） */
var nutFile = path.join(__dirname, 'app/src/main/java/com/example/myapp/data/IngredientNutrition.kt');
function numOpt(v) { return String(v).indexOf('.') < 0 ? String(v) + '.0' : String(v); }
var nutLines = C.INGREDIENT_NUTRITION_LIST.map(function (r) {
  var args = [str(r.name), num(r.calories), num(r.protein), num(r.fat), num(r.carbs), num(r.fiber), num(r.sodium)].join(', ');
  if (r.aliases.length) args += ', aliases = listOf(' + r.aliases.map(str).join(', ') + ')';
  if (r.gramPerUnit > 0) args += ', gramPerUnit = ' + numOpt(r.gramPerUnit);
  if (Math.abs(r.density - 1) > 1e-9) args += ', density = ' + numOpt(r.density);
  return '        IngredientNutrition(' + args + ')';
});
var nutChunks = [];
for (var ni = 0; ni < nutLines.length; ni += 80) nutChunks.push(nutLines.slice(ni, ni + 80));
var nutFuncs = nutChunks.map(function (chunk, i) {
  return '    private fun nutGroup' + (i + 1) + '(): List<IngredientNutrition> = listOf(\n' + chunk.join(',\n') + '\n    )';
}).join('\n\n');
var nutSum = nutChunks.map(function (_, i) { return 'nutGroup' + (i + 1) + '()'; }).join(' + ');
var nutSrc = [
  'package com.example.myapp.data',
  '',
  '/**',
  ' * 食材营养库（每 100g 可食部），由 sync-kotlin-catalog.js 自动生成，请勿手工修改。',
  ' * 数值为常见食物成分表的近似值，用于估算；用户可通过导入数据覆盖同名食材。',
  ' */',
  'data class IngredientNutrition(',
  '    val name: String,',
  '    val calories: Double,',
  '    val protein: Double,',
  '    val fat: Double,',
  '    val carbs: Double,',
  '    val fiber: Double = 0.0,',
  '    val sodium: Double = 0.0,',
  '    val aliases: List<String> = emptyList(),',
  '    val gramPerUnit: Double = 0.0,',
  '    val density: Double = 1.0',
  ')',
  '',
  'object IngredientCatalog {',
  '    // 每 80 种食材拆一个函数，避免静态初始化块超过 JVM 方法大小上限',
  nutFuncs,
  '',
  '    val all: List<IngredientNutrition> = ' + nutSum,
  '',
  '    private val byName: MutableMap<String, IngredientNutrition> = all.associateBy { norm(it.name) }.toMutableMap()',
  '',
  '    init {',
  '        all.forEach { rec -> rec.aliases.forEach { alias -> byName[norm(alias)] = rec } }',
  '    }',
  '',
  '    fun norm(name: String): String = name.trim().lowercase()',
  '',
  '    /** 按名称或别名查找食材，可传入用户导入的覆盖数据 */',
  '    fun find(name: String, overrides: Map<String, IngredientNutrition> = emptyMap()): IngredientNutrition? =',
  '        overrides[norm(name)] ?: byName[norm(name)]',
  '',
  '    /** 把 g / ml / 个 / 只 换算为克 */',
  '    fun gramsOf(ingredient: Ingredient, rec: IngredientNutrition): Double = when (ingredient.unit) {',
  '        "ml" -> ingredient.amount * rec.density',
  '        "g" -> ingredient.amount',
  '        else -> ingredient.amount * (if (rec.gramPerUnit > 0) rec.gramPerUnit else 50.0)',
  '    }',
  '',
  '    /** 按食材明细估算整道菜营养；未收录食材不参与计算 */',
  '    fun estimate(dish: Dish, overrides: Map<String, IngredientNutrition> = emptyMap()): Nutrition {',
  '        var calories = 0.0; var protein = 0.0; var fat = 0.0; var carbs = 0.0; var fiber = 0.0; var sodium = 0.0',
  '        dish.ingredients.forEach { ing ->',
  '            val rec = find(ing.name, overrides) ?: return@forEach',
  '            val ratio = gramsOf(ing, rec) / 100.0',
  '            calories += rec.calories * ratio',
  '            protein += rec.protein * ratio',
  '            fat += rec.fat * ratio',
  '            carbs += rec.carbs * ratio',
  '            fiber += rec.fiber * ratio',
  '            sodium += rec.sodium * ratio',
  '        }',
  '        return Nutrition(calories, protein, fat, carbs, fiber, sodium)',
  '    }',
  '',
  '    /** 未收录的食材名称 */',
  '    fun unmatched(dish: Dish): List<String> =',
  '        dish.ingredients.map { it.name }.filter { find(it) == null }.distinct()',
  '}',
  ''
].join('\n');
fs.writeFileSync(nutFile, nutSrc, 'utf8');
console.log('已同步 ' + C.INGREDIENT_NUTRITION_LIST.length + ' 种食材营养到 IngredientNutrition.kt');
