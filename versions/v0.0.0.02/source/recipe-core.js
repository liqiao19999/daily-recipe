/*
 * 每日食谱 v0.0.0.01 —— 核心数据与业务逻辑
 * 从 Kotlin (Models / RecipeCatalog / MealRepository / AdviceScreen / NutritionScreen) 1:1 移植。
 * UMD：浏览器挂在 window.RecipeCore，Node 通过 require() 使用。
 * 纯逻辑、可测试，不依赖任何 UI 框架。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RecipeCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ==================== 常量 / 枚举 ==================== */
  var APP_VERSION = 'v0.0.0.02';
  var DEFAULT_CALORIE_TARGET = 2000;
  var KEY_CUSTOM_DISHES = '_custom_dishes';
  var KEY_CALORIE_TARGET = '_calorie_target';
  var KEY_INGREDIENTS = '_ingredient_nutrition';
  var KEY_NUTRITION_MODE = '_nutrition_mode';
  var KEY_FAVORITES = '_favorites';
  var KEY_SHOPPING = '_shopping_checked';
  var BACKUP_VERSION = 1;

  var IngredientType = { MAIN: 'MAIN', SEASONING: 'SEASONING' };
  var DishCategory = {
    MEAT: { key: 'MEAT', label: '荤菜', emoji: '🍖' },
    VEGETABLE: { key: 'VEGETABLE', label: '素菜', emoji: '🥬' },
    STAPLE: { key: 'STAPLE', label: '主食', emoji: '🍚' },
    SOUP: { key: 'SOUP', label: '汤羹', emoji: '🍲' },
    OTHER: { key: 'OTHER', label: '其他', emoji: '🍽️' }
  };
  var CATEGORIES = [DishCategory.MEAT, DishCategory.VEGETABLE, DishCategory.STAPLE, DishCategory.SOUP, DishCategory.OTHER];
  /* 菜系 / 场景标签，用于筛选内置菜品 */
  var CUISINES = [
    { key: 'HOME', label: '家常' }, { key: 'CHUAN', label: '川菜' }, { key: 'YUE', label: '粤菜' },
    { key: 'LU', label: '鲁菜' }, { key: 'SU', label: '苏菜' }, { key: 'ZHE', label: '浙菜' },
    { key: 'MIN', label: '闽菜' }, { key: 'XIANG', label: '湘菜' }, { key: 'HUI', label: '徽菜' },
    { key: 'BREAKFAST', label: '早餐' }, { key: 'NOODLE', label: '面食' },
    { key: 'SNACK', label: '小吃' }, { key: 'COLD', label: '凉菜' }
  ];
  var MealType = {
    BREAKFAST: { key: 'BREAKFAST', label: '早餐', emoji: '🌅' },
    LUNCH: { key: 'LUNCH', label: '午餐', emoji: '☀️' },
    DINNER: { key: 'DINNER', label: '晚餐', emoji: '🌙' },
    SNACK: { key: 'SNACK', label: '加餐', emoji: '🍎' }
  };
  var MEALS = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER, MealType.SNACK];

  function mealFrom(value) {
    for (var i = 0; i < MEALS.length; i++) if (MEALS[i].key === value) return MEALS[i];
    return MealType.LUNCH;
  }
  function categoryFrom(value) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].key === value) return CATEGORIES[i];
    return DishCategory.OTHER;
  }
  function suggestCurrentMeal(now) {
    var h = (now || new Date()).getHours();
    if (h < 10) return MealType.BREAKFAST.key;
    if (h < 15) return MealType.LUNCH.key;
    if (h < 21) return MealType.DINNER.key;
    return MealType.SNACK.key;
  }

  /* ==================== 数据构造 helper ==================== */
  function nutrition(calories, protein, fat, carbs, fiber, sodium) {
    return {
      calories: calories, protein: protein, fat: fat, carbs: carbs,
      fiber: fiber || 0, sodium: sodium || 0
    };
  }
  function m(name, amount, unit) { return { name: name, amount: amount, unit: unit || 'g', type: IngredientType.MAIN }; }
  function s(name, amount, unit) { return { name: name, amount: amount, unit: unit || 'g', type: IngredientType.SEASONING }; }
  function dish(id, name, category, cal, protein, fat, carbs, fiber, sodium, tags, ingredients) {
    return {
      id: id, name: name, category: category.key, custom: false,
      nutrition: nutrition(cal, protein, fat, carbs, fiber, sodium),
      tags: tags || [], ingredients: ingredients
    };
  }

  /* ==================== 内置菜谱库（24 道，与 Kotlin 完全一致） ==================== */
  var BUILTIN_DISHES = [
    // 荤菜
    dish('hongshaorou', '红烧肉', DishCategory.MEAT, 680, 18, 62, 10, 0, 900, [],
      [m('五花肉', 150), s('生抽', 15, 'ml'), s('老抽', 8, 'ml'), s('冰糖', 12), s('姜', 8), s('八角', 2)]),
    dish('gongbaojiding', '宫保鸡丁', DishCategory.MEAT, 420, 32, 26, 16, 0, 850, ['下饭'],
      [m('鸡胸肉', 130), m('花生米', 25), m('干辣椒', 5), s('生抽', 12, 'ml'), s('香醋', 10, 'ml'), s('白糖', 8), s('淀粉', 8)]),
    dish('yuxiangrousi', '鱼香肉丝', DishCategory.MEAT, 390, 24, 24, 20, 0, 920, [],
      [m('猪里脊', 120), m('木耳', 30), m('胡萝卜', 30), m('笋', 30), s('郫县豆瓣', 15), s('香醋', 12, 'ml'), s('白糖', 10), s('生抽', 10, 'ml')]),
    dish('qingzheng yu', '清蒸鲈鱼', DishCategory.MEAT, 260, 34, 11, 3, 0, 520, ['低脂', '高蛋白'],
      [m('鲈鱼', 200), m('葱', 15), m('姜', 10), s('蒸鱼豉油', 15, 'ml'), s('食用油', 8, 'ml')]),
    dish('kelejichi', '可乐鸡翅', DishCategory.MEAT, 480, 28, 30, 22, 0, 700, [],
      [m('鸡翅中', 5, '只'), s('可乐', 150, 'ml'), s('生抽', 15, 'ml'), s('姜', 8)]),
    dish('niurou qincai', '芹菜炒牛肉', DishCategory.MEAT, 330, 28, 20, 8, 2.5, 680, ['高蛋白'],
      [m('牛肉', 120), m('芹菜', 100), s('生抽', 10, 'ml'), s('蚝油', 8), s('淀粉', 6)]),
    dish('hongsao xia', '油焖大虾', DishCategory.MEAT, 310, 32, 16, 8, 0, 640, [],
      [m('大虾', 8, '只'), m('葱', 10), m('姜', 8), s('生抽', 15, 'ml'), s('白糖', 10), s('番茄酱', 15)]),
    // 素菜
    dish('xihualan', '蒜蓉西兰花', DishCategory.VEGETABLE, 120, 6, 7, 9, 4, 280, ['低脂', '高纤维'],
      [m('西兰花', 200), m('大蒜', 12), s('食用油', 8, 'ml'), s('盐', 2)]),
    dish('suanla tudousi', '酸辣土豆丝', DishCategory.VEGETABLE, 210, 3, 8, 32, 2.5, 520, [],
      [m('土豆', 200), m('干辣椒', 4), m('花椒', 2), s('香醋', 15, 'ml'), s('盐', 3), s('食用油', 10, 'ml')]),
    dish('mapo doufu', '麻婆豆腐', DishCategory.VEGETABLE, 280, 18, 18, 10, 2, 880, ['下饭'],
      [m('嫩豆腐', 250), m('肉末', 40), s('郫县豆瓣', 15), s('花椒粉', 3), s('生抽', 8, 'ml')]),
    dish('cao qingcai', '清炒时蔬', DishCategory.VEGETABLE, 90, 3, 6, 7, 3, 260, ['低脂', '高纤维'],
      [m('绿叶青菜', 250), m('大蒜', 10), s('食用油', 8, 'ml'), s('盐', 2)]),
    dish('disanxian', '地三鲜', DishCategory.VEGETABLE, 320, 5, 22, 26, 3.5, 560, [],
      [m('茄子', 120), m('土豆', 100), m('青椒', 50), s('生抽', 12, 'ml'), s('蚝油', 10), s('食用油', 15, 'ml')]),
    dish('liangban huanggua', '凉拌黄瓜', DishCategory.VEGETABLE, 80, 2, 5, 7, 2, 480, ['低脂', '开胃'],
      [m('黄瓜', 200), m('大蒜', 10), s('香醋', 12, 'ml'), s('生抽', 8, 'ml'), s('香油', 5, 'ml'), s('盐', 2)]),
    dish('xianggu qingcai', '香菇青菜', DishCategory.VEGETABLE, 110, 4, 6, 10, 4, 300, ['低脂'],
      [m('香菇', 100), m('青菜', 150), s('食用油', 8, 'ml'), s('盐', 2)]),
    dish('fanqie chaodan', '番茄炒蛋', DishCategory.VEGETABLE, 190, 12, 12, 10, 1.5, 380, ['家常', '下饭'],
      [m('番茄', 180), m('鸡蛋', 2, '个'), m('葱', 10), s('白糖', 5), s('盐', 2), s('食用油', 10, 'ml')]),
    // 主食
    dish('mifan', '米饭', DishCategory.STAPLE, 230, 5, 1, 51, 0, 0, [],
      [m('大米', 80)]),
    dish('mantou', '馒头', DishCategory.STAPLE, 220, 7, 1, 45, 0, 0, [],
      [m('面粉', 90)]),
    dish('chao mian', '炒面', DishCategory.STAPLE, 480, 12, 16, 70, 0, 720, [],
      [m('面条', 150), m('青菜', 60), m('鸡蛋', 1, '个'), s('生抽', 12, 'ml'), s('蚝油', 8), s('食用油', 10, 'ml')]),
    dish('xiaomi zhou', '小米粥', DishCategory.STAPLE, 150, 4, 1, 32, 0, 0, ['清淡'],
      [m('小米', 40)]),
    dish('danchao fan', '蛋炒饭', DishCategory.STAPLE, 520, 14, 18, 72, 0, 640, [],
      [m('米饭', 180), m('鸡蛋', 2, '个'), m('葱', 10), m('青豆', 20), s('盐', 2), s('食用油', 12, 'ml')]),
    // 汤羹
    dish('zicai danhua tang', '紫菜蛋花汤', DishCategory.SOUP, 90, 6, 4, 7, 0, 560, ['低脂'],
      [m('紫菜', 5), m('鸡蛋', 1, '个'), m('虾皮', 3), s('盐', 2), s('香油', 3, 'ml')]),
    dish('fanqie jidan tang', '番茄蛋汤', DishCategory.SOUP, 110, 7, 5, 9, 0, 480, [],
      [m('番茄', 150), m('鸡蛋', 1, '个'), s('盐', 2), s('食用油', 5, 'ml')]),
    dish('donggu paigu tang', '冬瓜排骨汤', DishCategory.SOUP, 290, 20, 18, 8, 0, 520, ['高蛋白'],
      [m('排骨', 150), m('冬瓜', 200), m('姜', 8), s('盐', 3)]),
    dish('luobo paigu tang', '萝卜排骨汤', DishCategory.SOUP, 310, 21, 20, 9, 0, 540, [],
      [m('排骨', 150), m('白萝卜', 200), m('姜', 8), s('盐', 3)]),

    /* ===== 主食 / 早餐 / 面食 / 小吃 ===== */
    dish('baozi', '肉包子', DishCategory.STAPLE, 250, 9, 9, 33, 1, 480, ['早餐', '面食'],
      [m('面粉', 100), m('猪肉', 50), m('白菜', 30), s('酵母', 2), s('盐', 2)]),
    dish('caibao', '香菇青菜包', DishCategory.STAPLE, 210, 7, 6, 32, 3, 420, ['早餐', '面食'],
      [m('面粉', 100), m('香菇', 40), m('青菜', 60), s('酵母', 2), s('盐', 2)]),
    dish('xiaolongbao', '小笼包', DishCategory.STAPLE, 320, 13, 14, 34, 1, 620, ['早餐', '小吃'],
      [m('面粉', 90), m('猪肉', 60), m('皮冻', 20), s('姜', 5), s('生抽', 8, 'ml')]),
    dish('shengjianbao', '生煎包', DishCategory.STAPLE, 380, 14, 18, 40, 2, 700, ['早餐', '小吃'],
      [m('面粉', 100), m('猪肉', 60), m('葱', 10), s('酵母', 2), s('食用油', 10, 'ml')]),
    dish('jiaozi', '猪肉白菜饺子', DishCategory.STAPLE, 340, 15, 12, 42, 2, 680, ['面食', '家常'],
      [m('面粉', 110), m('猪肉', 50), m('白菜', 50), m('葱', 10), s('盐', 2)]),
    dish('huntun', '鲜肉馄饨', DishCategory.STAPLE, 250, 12, 9, 30, 1, 620, ['早餐', '面食'],
      [m('馄饨皮', 90), m('猪肉', 50), m('虾皮', 5), m('紫菜', 3), s('盐', 2)]),
    dish('shaomai', '烧麦', DishCategory.STAPLE, 300, 10, 10, 42, 2, 560, ['早餐', '面食'],
      [m('面粉', 100), m('糯米', 50), m('猪肉', 30), m('香菇', 20), s('生抽', 8, 'ml')]),
    dish('guotie', '锅贴', DishCategory.STAPLE, 360, 14, 14, 44, 2, 680, ['早餐', '小吃'],
      [m('面粉', 100), m('猪肉', 50), m('白菜', 40), s('食用油', 10, 'ml'), s('盐', 2)]),
    dish('huajuan', '花卷', DishCategory.STAPLE, 230, 7, 2, 46, 1, 5, ['早餐', '面食'],
      [m('面粉', 100), s('酵母', 2), s('食用油', 5, 'ml'), s('盐', 2)]),
    dish('yutiao', '油条', DishCategory.STAPLE, 380, 7, 22, 42, 1, 480, ['早餐', '小吃'],
      [m('面粉', 100), s('食用油', 15, 'ml'), s('盐', 2)]),
    dish('shaobing', '烧饼', DishCategory.STAPLE, 320, 8, 12, 45, 2, 420, ['早餐', '面食'],
      [m('面粉', 100), s('食用油', 10, 'ml'), s('芝麻', 5), s('盐', 2)]),
    dish('roujiamo', '肉夹馍', DishCategory.STAPLE, 520, 24, 22, 58, 3, 980, ['小吃'],
      [m('白吉馍', 120), m('卤牛肉', 80), m('青椒', 20), m('香菜', 5)]),
    dish('jianbingguozi', '煎饼果子', DishCategory.STAPLE, 430, 14, 18, 52, 3, 720, ['早餐', '小吃'],
      [m('绿豆面', 80), m('鸡蛋', 1, '个'), m('薄脆', 20), m('葱', 10), s('甜面酱', 10)]),
    dish('shouzhuabing', '手抓饼', DishCategory.STAPLE, 450, 9, 24, 52, 2, 780, ['早餐', '小吃'],
      [m('面粉', 100), m('鸡蛋', 1, '个'), m('生菜', 20), s('食用油', 15, 'ml')]),
    dish('jidan guanbing', '鸡蛋灌饼', DishCategory.STAPLE, 480, 14, 22, 56, 2, 760, ['早餐', '小吃'],
      [m('面粉', 100), m('鸡蛋', 1, '个'), m('生菜', 20), s('食用油', 12, 'ml'), s('甜面酱', 10)]),
    dish('changfen', '肠粉', DishCategory.STAPLE, 280, 9, 6, 50, 1, 520, ['早餐', '粤菜'],
      [m('米浆', 150), m('鸡蛋', 1, '个'), m('虾仁', 30), s('生抽', 10, 'ml'), s('食用油', 5, 'ml')]),
    dish('zongzi', '粽子', DishCategory.STAPLE, 350, 8, 5, 68, 2, 280, ['小吃'],
      [m('糯米', 120), m('红枣', 20), s('白糖', 10)]),
    dish('tangyuan', '汤圆', DishCategory.STAPLE, 320, 7, 10, 50, 2, 180, ['小吃'],
      [m('糯米粉', 100), m('黑芝麻', 20), s('白糖', 15), s('猪油', 8)]),
    dish('niangao', '炒年糕', DishCategory.STAPLE, 330, 8, 6, 66, 2, 620, ['小吃', '浙菜'],
      [m('年糕', 150), m('青菜', 50), m('胡萝卜', 30), s('生抽', 10, 'ml'), s('食用油', 8, 'ml')]),
    dish('mianbao', '吐司面包', DishCategory.STAPLE, 280, 8, 5, 52, 2, 320, ['早餐'],
      [m('面粉', 100), m('鸡蛋', 1, '个'), m('牛奶', 50, 'ml'), s('白糖', 8), s('黄油', 8)]),
    dish('quanmai mianbao', '全麦面包', DishCategory.STAPLE, 250, 10, 4, 46, 5, 300, ['早餐'],
      [m('全麦粉', 100), s('酵母', 2), s('水', 60, 'ml'), s('盐', 2)]),
    dish('yumi', '煮玉米', DishCategory.STAPLE, 150, 5, 2, 32, 3, 10, ['早餐', '清淡'], [m('玉米', 200)]),
    dish('hongshu', '蒸红薯', DishCategory.STAPLE, 130, 2, 0, 30, 3, 10, ['早餐', '清淡'], [m('红薯', 180)]),
    dish('yumizha zhou', '玉米碴粥', DishCategory.STAPLE, 130, 4, 1, 28, 2, 5, ['早餐', '清淡'], [m('玉米碴', 40)]),
    dish('babao zhou', '八宝粥', DishCategory.STAPLE, 220, 7, 3, 44, 3, 15, ['早餐'],
      [m('糯米', 30), m('红豆', 20), m('花生', 15), m('红枣', 10), m('桂圆', 10)]),
    dish('nangua zhou', '南瓜小米粥', DishCategory.STAPLE, 140, 4, 1, 31, 2, 10, ['早餐', '清淡'],
      [m('南瓜', 80), m('小米', 35)]),
    dish('doujiang', '豆浆', DishCategory.STAPLE, 90, 7, 4, 6, 2, 10, ['早餐', '清淡'],
      [m('黄豆', 40), m('水', 300, 'ml')]),
    dish('malatang', '麻辣烫', DishCategory.STAPLE, 520, 20, 28, 46, 5, 1200, ['小吃', '川菜'],
      [m('各类蔬菜', 150), m('豆腐', 50), m('粉丝', 50), s('麻辣底料', 30)]),
    dish('guandongzhu', '关东煮', DishCategory.STAPLE, 220, 14, 8, 24, 3, 880, ['小吃'],
      [m('白萝卜', 80), m('鸡蛋', 1, '个'), m('豆腐', 50), m('魔芋', 50)]),
    dish('shousi', '寿司', DishCategory.STAPLE, 260, 10, 3, 50, 2, 520, ['小吃'],
      [m('米饭', 120), m('海苔', 3), m('三文鱼', 40), m('黄瓜', 20), s('醋', 8, 'ml')]),
    dish('pisa', '披萨', DishCategory.STAPLE, 550, 22, 24, 60, 4, 980, ['小吃'],
      [m('面饼', 120), m('芝士', 40), m('火腿', 30), s('番茄酱', 20)]),
    dish('hanbao', '汉堡', DishCategory.STAPLE, 540, 25, 26, 52, 3, 1020, ['小吃'],
      [m('面包胚', 100), m('鸡腿肉', 80), m('生菜', 20), m('芝士', 15), s('沙拉酱', 15)]),
    dish('shutiao', '薯条', DishCategory.STAPLE, 350, 4, 18, 45, 3, 420, ['小吃'],
      [m('土豆', 150), s('食用油', 15, 'ml'), s('盐', 2)]),
    dish('luosifen', '螺蛳粉', DishCategory.STAPLE, 520, 16, 20, 66, 4, 1350, ['小吃', '面食'],
      [m('米粉', 150), m('酸笋', 40), m('青菜', 50), m('花生', 20), s('螺蛳汤底', 80)]),
    dish('danmian', '担担面', DishCategory.STAPLE, 460, 18, 20, 52, 3, 980, ['面食', '川菜'],
      [m('面条', 150), m('肉末', 50), m('芽菜', 20), m('花生', 10), s('辣椒油', 15, 'ml')]),
    dish('zhajiangmian', '炸酱面', DishCategory.STAPLE, 520, 20, 24, 58, 4, 1080, ['面食', '家常'],
      [m('面条', 160), m('猪肉', 60), m('黄瓜', 50), m('葱', 10), s('甜面酱', 30)]),
    dish('yangzhou chaofan', '扬州炒饭', DishCategory.STAPLE, 560, 18, 18, 78, 2, 820, ['苏菜'],
      [m('米饭', 180), m('虾仁', 30), m('鸡蛋', 1, '个'), m('火腿', 20), m('青豆', 20)]),
    dish('liangmian', '凉面', DishCategory.STAPLE, 390, 11, 14, 54, 3, 820, ['面食', '川菜'],
      [m('面条', 150), m('黄瓜', 50), s('芝麻酱', 20), s('辣椒油', 10, 'ml'), s('蒜', 10)]),
    dish('chao mifen', '炒米粉', DishCategory.STAPLE, 430, 12, 14, 62, 3, 860, ['面食', '家常'],
      [m('米粉', 150), m('鸡蛋', 1, '个'), m('青菜', 50), m('肉丝', 30), s('生抽', 10, 'ml')]),
    dish('guokui', '锅盔', DishCategory.STAPLE, 420, 11, 14, 62, 3, 680, ['面食', '小吃'],
      [m('面粉', 120), s('食用油', 12, 'ml'), s('芝麻', 5), s('盐', 2)]),

    /* ===== 荤菜：八大菜系与日常家常 ===== */
    dish('shuizhu niurou', '水煮牛肉', DishCategory.MEAT, 520, 34, 32, 16, 2, 1180, ['川菜', '下饭'],
      [m('牛肉', 150), m('豆芽', 100), s('郫县豆瓣', 20), s('干辣椒', 10), s('花椒', 5), s('淀粉', 8)]),
    dish('huiguorou', '回锅肉', DishCategory.MEAT, 560, 28, 42, 12, 1, 980, ['川菜', '下饭'],
      [m('五花肉', 150), m('青蒜', 60), s('郫县豆瓣', 20), s('甜面酱', 10), s('生抽', 10, 'ml')]),
    dish('suancai yu', '酸菜鱼', DishCategory.MEAT, 420, 36, 22, 12, 2, 1180, ['川菜', '高蛋白'],
      [m('草鱼', 200), m('酸菜', 80), s('泡椒', 15), s('姜', 10), s('蛋清', 10)]),
    dish('lazi ji', '辣子鸡', DishCategory.MEAT, 580, 36, 38, 16, 2, 1080, ['川菜'],
      [m('鸡腿肉', 150), s('干辣椒', 25), s('花椒', 8), s('姜', 10), s('生抽', 10, 'ml')]),
    dish('shuizhu roupian', '水煮肉片', DishCategory.MEAT, 540, 30, 36, 14, 2, 1250, ['川菜', '下饭'],
      [m('猪里脊', 150), m('莴笋', 100), s('郫县豆瓣', 20), s('干辣椒', 10), s('淀粉', 8)]),
    dish('baiqie ji', '白切鸡', DishCategory.MEAT, 380, 38, 22, 2, 0, 620, ['粤菜', '高蛋白'],
      [m('三黄鸡', 200), m('姜', 20), m('葱', 15), s('生抽', 10, 'ml')]),
    dish('chashao', '蜜汁叉烧', DishCategory.MEAT, 520, 36, 28, 18, 0, 980, ['粤菜'],
      [m('梅头肉', 150), s('叉烧酱', 30), s('蜂蜜', 15), s('生抽', 10, 'ml')]),
    dish('gulurou', '咕噜肉', DishCategory.MEAT, 560, 26, 30, 48, 2, 880, ['粤菜'],
      [m('猪里脊', 150), m('菠萝', 80), m('青椒', 30), s('番茄酱', 30), s('白糖', 15), s('淀粉', 20)]),
    dish('baizhuo xia', '白灼虾', DishCategory.MEAT, 220, 38, 5, 3, 0, 520, ['粤菜', '低脂', '高蛋白'],
      [m('基围虾', 200), m('姜', 10), m('葱', 15), s('生抽', 15, 'ml')]),
    dish('chizhi paigu', '豉汁蒸排骨', DishCategory.MEAT, 420, 30, 26, 12, 0, 860, ['粤菜'],
      [m('排骨', 160), s('豆豉', 15), s('蒜', 10), s('生抽', 10, 'ml'), s('淀粉', 8)]),
    dish('shaogua', '烧鹅', DishCategory.MEAT, 620, 40, 44, 6, 0, 1020, ['粤菜'],
      [m('鹅肉', 200), s('五香粉', 5), s('蜂蜜', 15), s('生抽', 15, 'ml'), s('姜', 10)]),
    dish('tangcu liyu', '糖醋鲤鱼', DishCategory.MEAT, 620, 34, 34, 42, 1, 980, ['鲁菜'],
      [m('鲤鱼', 220), s('番茄酱', 30), s('白糖', 25), s('香醋', 20, 'ml'), s('淀粉', 25)]),
    dish('congshao haishen', '葱烧海参', DishCategory.MEAT, 320, 28, 12, 18, 1, 920, ['鲁菜', '高蛋白'],
      [m('海参', 150), m('大葱', 80), s('生抽', 15, 'ml'), s('白糖', 8), s('淀粉', 8)]),
    dish('baochao yaohua', '爆炒腰花', DishCategory.MEAT, 380, 26, 24, 12, 1, 880, ['鲁菜'],
      [m('猪腰', 150), m('木耳', 30), s('蒜', 10), s('香醋', 10, 'ml'), s('生抽', 10, 'ml')]),
    dish('bazirou', '把子肉', DishCategory.MEAT, 680, 30, 56, 12, 0, 1100, ['鲁菜'],
      [m('五花肉', 180), s('生抽', 20, 'ml'), s('老抽', 10, 'ml'), s('冰糖', 10), s('八角', 3)]),
    dish('shizitou', '红烧狮子头', DishCategory.MEAT, 580, 32, 40, 18, 2, 980, ['苏菜'],
      [m('猪肉末', 180), m('马蹄', 30), m('鸡蛋', 1, '个'), s('生抽', 15, 'ml'), s('淀粉', 10)]),
    dish('songshu guiyu', '松鼠鳜鱼', DishCategory.MEAT, 640, 36, 32, 46, 1, 1020, ['苏菜'],
      [m('鳜鱼', 220), s('番茄酱', 30), s('白糖', 25), s('香醋', 20, 'ml'), s('淀粉', 30)]),
    dish('jiaohua ji', '叫花鸡', DishCategory.MEAT, 560, 42, 32, 10, 0, 880, ['苏菜'],
      [m('三黄鸡', 220), s('荷叶', 10), s('盐', 15), s('五香粉', 5), s('黄酒', 15, 'ml')]),
    dish('dazhu gansi', '大煮干丝', DishCategory.MEAT, 320, 20, 20, 16, 2, 820, ['苏菜'],
      [m('豆腐干', 150), m('火腿', 30), m('虾仁', 30), m('鸡汤', 150, 'ml'), s('盐', 3)]),
    dish('dongpo rou', '东坡肉', DishCategory.MEAT, 700, 20, 64, 12, 0, 1050, ['浙菜'],
      [m('五花肉', 180), s('黄酒', 60, 'ml'), s('生抽', 20, 'ml'), s('冰糖', 15), s('姜', 10)]),
    dish('longjing xiaren', '龙井虾仁', DishCategory.MEAT, 300, 32, 14, 8, 1, 520, ['浙菜', '低脂', '高蛋白'],
      [m('虾仁', 180), s('龙井茶', 5), s('蛋清', 10), s('淀粉', 8), s('盐', 2)]),
    dish('xihu cu yu', '西湖醋鱼', DishCategory.MEAT, 340, 32, 14, 22, 1, 880, ['浙菜'],
      [m('草鱼', 220), s('香醋', 30, 'ml'), s('白糖', 20), s('生抽', 10, 'ml'), s('淀粉', 10)]),
    dish('fotiaoqiang', '佛跳墙', DishCategory.MEAT, 680, 42, 38, 24, 2, 1180, ['闽菜', '高蛋白'],
      [m('海参', 30), m('鲍鱼', 30), m('花菇', 30), m('鸡肉', 50), m('火腿', 20), m('高汤', 150, 'ml')]),
    dish('lizhi rou', '荔枝肉', DishCategory.MEAT, 520, 28, 26, 44, 2, 860, ['闽菜'],
      [m('猪里脊', 150), m('马蹄', 40), s('番茄酱', 25), s('白糖', 15), s('香醋', 10, 'ml'), s('淀粉', 20)]),
    dish('duojiao yutou', '剁椒鱼头', DishCategory.MEAT, 460, 36, 28, 14, 2, 1250, ['湘菜', '下饭'],
      [m('鱼头', 250), s('剁椒', 60), s('姜', 15), s('蒜', 15), s('蒸鱼豉油', 15, 'ml')]),
    dish('xiaochao rou', '小炒肉', DishCategory.MEAT, 480, 28, 34, 12, 2, 1020, ['湘菜', '下饭'],
      [m('五花肉', 130), m('青椒', 80), s('小米辣', 15), s('生抽', 12, 'ml'), s('蒜', 10)]),
    dish('chouguiyu', '臭鳜鱼', DishCategory.MEAT, 520, 40, 30, 14, 1, 1150, ['徽菜', '下饭'],
      [m('鳜鱼', 220), s('臭卤', 30), m('五花肉', 30), m('笋片', 30), s('生抽', 15, 'ml')]),
    dish('huotui biansun', '火腿炖鞭笋', DishCategory.MEAT, 420, 26, 28, 18, 4, 980, ['徽菜'],
      [m('火腿', 80), m('鞭笋', 150), s('姜', 10), s('盐', 3)]),
    dish('hongshao jitui', '红烧鸡腿', DishCategory.MEAT, 540, 36, 32, 18, 0, 920, ['家常', '下饭'],
      [m('鸡腿', 200), s('生抽', 20, 'ml'), s('老抽', 8, 'ml'), s('冰糖', 12), s('姜', 10)]),
    dish('muxurou', '木须肉', DishCategory.MEAT, 420, 26, 26, 18, 2, 820, ['家常'],
      [m('猪里脊', 120), m('鸡蛋', 1, '个'), m('木耳', 30), m('黄瓜', 50), s('生抽', 10, 'ml')]),
    dish('jingjiang rousi', '京酱肉丝', DishCategory.MEAT, 460, 30, 26, 22, 1, 980, ['家常'],
      [m('猪里脊', 150), m('大葱', 50), m('豆腐皮', 50), s('甜面酱', 30), s('白糖', 8)]),
    dish('qingjiao rousi', '青椒肉丝', DishCategory.MEAT, 380, 26, 24, 12, 2, 760, ['家常', '下饭'],
      [m('猪里脊', 130), m('青椒', 80), s('生抽', 12, 'ml'), s('淀粉', 8), s('蒜', 10)]),
    dish('fanqie niunan', '番茄牛腩', DishCategory.MEAT, 520, 34, 30, 24, 3, 880, ['家常', '下饭'],
      [m('牛腩', 160), m('番茄', 180), s('姜', 10), s('生抽', 15, 'ml'), s('八角', 2)]),
    dish('tudou niurou', '土豆烧牛肉', DishCategory.MEAT, 560, 32, 32, 36, 4, 900, ['家常', '下饭'],
      [m('牛肉', 140), m('土豆', 150), m('胡萝卜', 50), s('生抽', 15, 'ml'), s('八角', 2)]),
    dish('suanxiang paigu', '蒜香排骨', DishCategory.MEAT, 580, 34, 38, 20, 0, 880, ['家常'],
      [m('排骨', 170), s('蒜', 30), s('生抽', 15, 'ml'), s('蜂蜜', 10), s('淀粉', 10)]),
    dish('tangcu paigu', '糖醋排骨', DishCategory.MEAT, 620, 32, 36, 38, 0, 1020, ['家常', '浙菜'],
      [m('排骨', 170), s('香醋', 30, 'ml'), s('白糖', 25), s('生抽', 15, 'ml'), s('姜', 10)]),
    dish('hongshao yukuai', '红烧鱼块', DishCategory.MEAT, 460, 36, 26, 14, 1, 920, ['家常', '下饭'],
      [m('草鱼', 200), s('生抽', 18, 'ml'), s('老抽', 8, 'ml'), s('冰糖', 10), s('姜', 10)]),
    dish('xiangjian jixiong', '香煎鸡胸', DishCategory.MEAT, 280, 42, 8, 4, 0, 420, ['低脂', '高蛋白'],
      [m('鸡胸肉', 180), s('黑胡椒', 3), s('盐', 2), s('橄榄油', 5, 'ml')]),
    dish('kaojitui', '烤鸡腿', DishCategory.MEAT, 520, 40, 32, 12, 0, 860, ['家常', '高蛋白'],
      [m('鸡腿', 200), s('生抽', 15, 'ml'), s('蜂蜜', 10), s('五香粉', 5)]),
    dish('roupo qiezi', '肉末茄子', DishCategory.MEAT, 480, 18, 34, 28, 4, 920, ['家常', '下饭'],
      [m('茄子', 200), m('肉末', 60), s('蒜', 15), s('生抽', 12, 'ml'), s('豆瓣酱', 10)]),
    dish('huadan xiaren', '滑蛋虾仁', DishCategory.MEAT, 340, 28, 20, 12, 1, 680, ['家常', '高蛋白'],
      [m('虾仁', 150), m('鸡蛋', 2, '个'), m('牛奶', 20, 'ml'), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('qingchao xiaren', '清炒虾仁', DishCategory.MEAT, 260, 34, 10, 6, 0, 520, ['家常', '低脂', '高蛋白'],
      [m('虾仁', 180), m('黄瓜', 50), s('蛋清', 10), s('淀粉', 8), s('盐', 2)]),
    dish('congbao yangrou', '葱爆羊肉', DishCategory.MEAT, 460, 32, 30, 12, 1, 880, ['家常'],
      [m('羊肉', 150), m('大葱', 80), s('生抽', 12, 'ml'), s('香醋', 8, 'ml'), s('蒜', 10)]),
    dish('ziran yangrou', '孜然羊肉', DishCategory.MEAT, 520, 34, 34, 14, 2, 920, ['家常'],
      [m('羊肉', 160), m('洋葱', 50), s('孜然', 8), s('辣椒面', 6), s('生抽', 10, 'ml')]),
    dish('lurou', '卤牛肉', DishCategory.MEAT, 320, 42, 12, 6, 0, 980, ['家常', '高蛋白'],
      [m('牛腱', 150), s('生抽', 25, 'ml'), s('八角', 3), s('桂皮', 2), s('姜', 10)]),
    dish('jiangya', '酱鸭', DishCategory.MEAT, 480, 34, 30, 16, 0, 1050, ['家常'],
      [m('鸭肉', 180), s('生抽', 20, 'ml'), s('老抽', 10, 'ml'), s('冰糖', 10), s('八角', 3)]),
    dish('shaoji', '烧鸡', DishCategory.MEAT, 560, 42, 34, 10, 0, 940, ['家常', '高蛋白'],
      [m('三黄鸡', 200), s('生抽', 20, 'ml'), s('五香粉', 5), s('姜', 10), s('蜂蜜', 10)]),
    dish('zhenzhu wanzi', '珍珠丸子', DishCategory.MEAT, 460, 28, 28, 24, 2, 820, ['家常'],
      [m('猪肉末', 150), m('糯米', 50), m('马蹄', 30), s('生抽', 12, 'ml'), s('淀粉', 8)]),
    dish('sixi wanzi', '四喜丸子', DishCategory.MEAT, 620, 34, 42, 22, 2, 1080, ['家常'],
      [m('猪肉末', 200), m('鸡蛋', 1, '个'), m('马蹄', 30), s('生抽', 18, 'ml'), s('淀粉', 12)]),
    dish('zhaji', '炸鸡', DishCategory.MEAT, 600, 36, 40, 24, 1, 1180, ['小吃'],
      [m('鸡腿', 200), m('面粉', 50), m('面包糠', 30), m('鸡蛋', 1, '个'), s('盐', 3)]),

    /* ===== 素菜 / 凉菜 ===== */
    dish('ganbian doujiao', '干煸豆角', DishCategory.VEGETABLE, 260, 8, 18, 20, 5, 720, ['川菜', '下饭'],
      [m('四季豆', 180), m('肉末', 30), s('干辣椒', 8), s('蒜', 10), s('生抽', 10, 'ml')]),
    dish('qingjiao tudousi', '青椒土豆丝', DishCategory.VEGETABLE, 190, 4, 8, 28, 3, 460, ['家常'],
      [m('土豆', 200), m('青椒', 50), s('蒜', 10), s('香醋', 10, 'ml'), s('盐', 2)]),
    dish('hongshao qiezi', '红烧茄子', DishCategory.VEGETABLE, 320, 5, 22, 26, 4, 720, ['家常', '下饭'],
      [m('茄子', 220), s('蒜', 15), s('生抽', 12, 'ml'), s('白糖', 8), s('食用油', 12, 'ml')]),
    dish('yuxiang qiezi', '鱼香茄子', DishCategory.VEGETABLE, 360, 6, 24, 30, 4, 880, ['川菜', '下饭'],
      [m('茄子', 200), s('郫县豆瓣', 15), s('香醋', 15, 'ml'), s('白糖', 12), s('蒜', 10)]),
    dish('suanrong jinzhengu', '蒜蓉金针菇', DishCategory.VEGETABLE, 150, 5, 8, 14, 3, 420, ['家常', '低脂'],
      [m('金针菇', 200), s('蒜', 20), s('生抽', 10, 'ml'), s('食用油', 6, 'ml'), s('盐', 2)]),
    dish('liangban muer', '凉拌木耳', DishCategory.VEGETABLE, 110, 3, 7, 10, 3, 480, ['凉菜', '低脂'],
      [m('黑木耳', 150), s('蒜', 15), s('香醋', 15, 'ml'), s('生抽', 10, 'ml'), s('香油', 5, 'ml')]),
    dish('qingchao youmaicai', '清炒油麦菜', DishCategory.VEGETABLE, 90, 3, 6, 7, 3, 240, ['家常', '低脂'],
      [m('油麦菜', 250), s('蒜', 10), s('盐', 2), s('食用油', 6, 'ml')]),
    dish('shousi baocai', '手撕包菜', DishCategory.VEGETABLE, 140, 4, 8, 14, 3, 520, ['家常', '下饭'],
      [m('圆白菜', 220), s('干辣椒', 6), s('蒜', 10), s('香醋', 10, 'ml'), s('生抽', 8, 'ml')]),
    dish('ganguo huacai', '干锅花菜', DishCategory.VEGETABLE, 230, 6, 14, 20, 4, 720, ['湘菜', '下饭'],
      [m('花菜', 200), m('五花肉', 30), s('蒜', 15), s('干辣椒', 8), s('生抽', 10, 'ml')]),
    dish('kugua chaodan', '苦瓜炒蛋', DishCategory.VEGETABLE, 180, 11, 12, 10, 3, 380, ['家常'],
      [m('苦瓜', 150), m('鸡蛋', 2, '个'), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('shangtang wawacai', '上汤娃娃菜', DishCategory.VEGETABLE, 160, 6, 8, 16, 3, 620, ['家常', '清淡'],
      [m('娃娃菜', 220), m('皮蛋', 1, '个'), m('枸杞', 5), m('高汤', 150, 'ml'), s('盐', 3)]),
    dish('qingchao huacai', '清炒花菜', DishCategory.VEGETABLE, 130, 4, 7, 14, 4, 280, ['家常', '低脂'],
      [m('花菜', 220), s('蒜', 10), s('盐', 2), s('食用油', 6, 'ml')]),
    dish('liangban bocai', '凉拌菠菜', DishCategory.VEGETABLE, 100, 4, 6, 8, 3, 420, ['凉菜', '低脂'],
      [m('菠菜', 200), s('蒜', 10), s('香醋', 12, 'ml'), s('生抽', 8, 'ml'), s('香油', 5, 'ml')]),
    dish('jiucai chaodan', '韭菜炒蛋', DishCategory.VEGETABLE, 210, 12, 14, 10, 2, 420, ['家常'],
      [m('韭菜', 120), m('鸡蛋', 2, '个'), s('盐', 2), s('食用油', 10, 'ml')]),
    dish('songren yumi', '松仁玉米', DishCategory.VEGETABLE, 280, 6, 14, 34, 5, 260, ['家常'],
      [m('玉米粒', 150), m('青豆', 50), m('松仁', 20), s('白糖', 8), s('食用油', 6, 'ml')]),
    dish('suanla baicai', '酸辣白菜', DishCategory.VEGETABLE, 140, 3, 7, 18, 2, 620, ['家常', '下饭'],
      [m('白菜', 220), s('干辣椒', 6), s('香醋', 15, 'ml'), s('白糖', 8), s('盐', 3)]),
    dish('hongshao doufu', '红烧豆腐', DishCategory.VEGETABLE, 260, 16, 16, 14, 2, 820, ['家常', '下饭'],
      [m('豆腐', 250), s('生抽', 15, 'ml'), s('老抽', 6, 'ml'), s('白糖', 8), s('蒜', 10)]),
    dish('jiachang doufu', '家常豆腐', DishCategory.VEGETABLE, 320, 18, 20, 18, 3, 880, ['家常', '下饭'],
      [m('豆腐', 220), m('肉末', 40), s('郫县豆瓣', 12), s('蒜', 10), s('生抽', 10, 'ml')]),
    dish('qingchao lusun', '清炒芦笋', DishCategory.VEGETABLE, 120, 4, 7, 10, 4, 260, ['家常', '低脂'],
      [m('芦笋', 200), s('蒜', 10), s('盐', 2), s('食用油', 6, 'ml')]),
    dish('haoyou xianggu', '蚝油香菇', DishCategory.VEGETABLE, 160, 5, 8, 16, 4, 560, ['家常'],
      [m('香菇', 180), m('青菜', 50), s('蚝油', 15), s('蒜', 10), s('盐', 2)]),
    dish('liangban tudousi', '凉拌土豆丝', DishCategory.VEGETABLE, 160, 3, 8, 22, 2, 520, ['凉菜'],
      [m('土豆', 200), s('干辣椒', 5), s('香醋', 15, 'ml'), s('蒜', 10), s('香油', 5, 'ml')]),
    dish('suanrong wawacai', '蒜蓉粉丝娃娃菜', DishCategory.VEGETABLE, 190, 5, 9, 24, 4, 680, ['家常'],
      [m('娃娃菜', 200), m('粉丝', 40), s('蒜', 20), s('生抽', 12, 'ml'), s('食用油', 6, 'ml')]),
    dish('basi digua', '拔丝地瓜', DishCategory.VEGETABLE, 380, 3, 12, 62, 3, 180, ['家常', '小吃'],
      [m('红薯', 200), s('白糖', 40), s('食用油', 10, 'ml')]),
    dish('qingchao douya', '清炒豆芽', DishCategory.VEGETABLE, 90, 4, 6, 8, 3, 220, ['家常', '低脂'],
      [m('绿豆芽', 200), s('蒜', 10), s('盐', 2), s('食用油', 6, 'ml')]),

    /* ===== 汤羹 ===== */
    dish('haidai paigu tang', '海带排骨汤', DishCategory.SOUP, 300, 20, 18, 12, 2, 620, ['家常', '高蛋白'],
      [m('排骨', 150), m('海带', 100), s('姜', 10), s('盐', 3)]),
    dish('huanggua dan tang', '黄瓜蛋汤', DishCategory.SOUP, 100, 6, 5, 8, 1, 420, ['家常', '清淡'],
      [m('黄瓜', 150), m('鸡蛋', 1, '个'), s('盐', 2), s('香油', 3, 'ml')]),
    dish('douyu tang', '豆腐鲫鱼汤', DishCategory.SOUP, 340, 28, 18, 10, 1, 580, ['家常', '高蛋白'],
      [m('鲫鱼', 200), m('豆腐', 150), s('姜', 10), s('盐', 3)]),
    dish('yumi paigu tang', '玉米排骨汤', DishCategory.SOUP, 380, 22, 22, 24, 3, 580, ['家常'],
      [m('排骨', 150), m('玉米', 150), m('胡萝卜', 50), s('姜', 10), s('盐', 3)]),
    dish('lianou paigu tang', '莲藕排骨汤', DishCategory.SOUP, 390, 22, 22, 28, 4, 600, ['家常'],
      [m('排骨', 150), m('莲藕', 180), s('姜', 10), s('盐', 3)]),
    dish('shenxian tang', '三鲜汤', DishCategory.SOUP, 180, 14, 8, 14, 1, 720, ['家常'],
      [m('虾仁', 50), m('火腿', 30), m('香菇', 50), m('青菜', 50), s('盐', 3)]),
    dish('suanla tang', '酸辣汤', DishCategory.SOUP, 190, 8, 7, 24, 2, 980, ['川菜', '开胃'],
      [m('豆腐', 50), m('木耳', 30), m('鸡蛋', 1, '个'), s('香醋', 20, 'ml'), s('白胡椒', 3), s('淀粉', 8)]),
    dish('hongdou tang', '红豆汤', DishCategory.SOUP, 220, 7, 1, 46, 7, 20, ['小吃', '清淡'],
      [m('红豆', 60), s('冰糖', 20)]),
    dish('yiner geng', '银耳羹', DishCategory.SOUP, 160, 2, 0, 38, 6, 15, ['小吃', '清淡'],
      [m('银耳', 20), m('红枣', 15), s('冰糖', 15)]),
    dish('niunan tang', '萝卜牛腩汤', DishCategory.SOUP, 420, 30, 26, 18, 3, 760, ['家常', '高蛋白'],
      [m('牛腩', 150), m('白萝卜', 180), s('姜', 10), s('八角', 2), s('盐', 3)]),
    dish('haixian geda tang', '海鲜疙瘩汤', DishCategory.SOUP, 280, 14, 8, 36, 2, 820, ['家常', '面食'],
      [m('面粉', 80), m('虾仁', 50), m('鸡蛋', 1, '个'), m('青菜', 50), s('盐', 3)]),
    dish('luosong tang', '罗宋汤', DishCategory.SOUP, 260, 10, 12, 28, 4, 820, ['家常'],
      [m('番茄', 120), m('土豆', 80), m('胡萝卜', 50), m('牛肉', 50), s('番茄酱', 15)]),
    dish('weizeng tang', '味噌汤', DishCategory.SOUP, 90, 6, 3, 10, 2, 680, ['家常', '清淡'],
      [s('味噌', 20), m('豆腐', 80), m('海带', 20), m('葱', 10)]),
    dish('donggua xiapi tang', '冬瓜虾皮汤', DishCategory.SOUP, 90, 5, 3, 10, 1, 520, ['家常', '低脂'],
      [m('冬瓜', 200), m('虾皮', 8), s('姜', 5), s('盐', 2)]),
    dish('shanyao paigu tang', '山药排骨汤', DishCategory.SOUP, 370, 22, 20, 26, 3, 580, ['家常'],
      [m('排骨', 150), m('山药', 150), s('姜', 10), s('盐', 3)]),
    dish('bocai danhua tang', '菠菜蛋花汤', DishCategory.SOUP, 100, 6, 5, 7, 2, 460, ['家常', '低脂'],
      [m('菠菜', 150), m('鸡蛋', 1, '个'), s('盐', 2), s('香油', 3, 'ml')])
  ];

  /* ==================== 食材营养库（每 100g 可食部） ====================
   * 数据为常见食物成分表的近似值，用于估算；实际值因品牌/烹饪方式会有差异。
   * ing(名称, 热量kcal, 蛋白质g, 脂肪g, 碳水g, 膳食纤维g, 钠mg, {a:别名, gpu:个/只克重, d:毫升→克密度})
   */
  function ing(name, calories, protein, fat, carbs, fiber, sodium, opts) {
    var o = opts || {};
    return {
      name: name, calories: calories, protein: protein, fat: fat, carbs: carbs,
      fiber: fiber || 0, sodium: sodium || 0,
      aliases: o.a || [], gramPerUnit: o.gpu || 0, density: o.d || 1
    };
  }
  var INGREDIENT_NUTRITION_LIST = [
    /* 谷物主食 */
    ing('米饭', 116, 2.6, 0.3, 25.9, 0.3, 2),
    ing('大米', 346, 7.4, 0.8, 77.9, 0.7, 4),
    ing('面粉', 359, 11.2, 1.5, 73.6, 2.1, 3),
    ing('全麦粉', 340, 13, 2.5, 71, 10, 2),
    ing('面条', 286, 8.3, 0.7, 61, 1, 3),
    ing('米粉', 346, 7, 1, 78, 0.8, 3),
    ing('绿豆面', 340, 20, 1, 62, 4, 5),
    ing('糯米', 345, 7.5, 1, 78, 0.8, 2),
    ing('糯米粉', 350, 7, 1, 78, 0.8, 2),
    ing('小米', 361, 9, 3.1, 75, 1.6, 4),
    ing('玉米碴', 345, 8, 3.5, 73, 6, 2),
    ing('玉米', 112, 4, 1.2, 22.8, 2.9, 1),
    ing('玉米粒', 112, 4, 1.2, 22.8, 2.9, 1, { a: ['玉米'] }),
    ing('红薯', 86, 1.6, 0.2, 20, 3, 28),
    ing('土豆', 77, 2, 0.2, 17, 2.2, 6),
    ing('山药', 57, 1.9, 0.2, 12.4, 0.8, 18),
    ing('南瓜', 23, 0.7, 0.1, 5.3, 0.8, 1),
    ing('年糕', 154, 3.3, 0.6, 34, 0.8, 80),
    ing('面饼', 320, 8, 5, 60, 2, 300),
    ing('馄饨皮', 290, 9, 1, 60, 1, 300),
    ing('白吉馍', 250, 8, 3, 48, 2, 400),
    ing('面包胚', 280, 9, 4, 50, 2, 450),
    ing('面包糠', 380, 10, 3, 75, 3, 600),
    ing('粉丝', 335, 0.8, 0.2, 83, 1.5, 10),
    ing('魔芋', 20, 0.2, 0, 5, 3, 10),
    ing('米浆', 80, 2, 1, 16, 0.5, 5),
    ing('薄脆', 520, 8, 30, 55, 2, 700),
    /* 肉蛋奶与水产 */
    ing('猪肉', 143, 20.3, 6.2, 1.5, 0, 57, { a: ['梅头肉'] }),
    ing('五花肉', 568, 7, 53, 2, 0, 45),
    ing('猪里脊', 155, 20.2, 7.9, 0.7, 0, 58, { a: ['肉丝'] }),
    ing('肉末', 250, 18, 19, 0, 0, 70, { a: ['猪肉末'] }),
    ing('排骨', 278, 16.7, 23.1, 0, 0, 62),
    ing('猪油', 902, 0, 100, 0, 0, 0),
    ing('皮冻', 150, 10, 10, 2, 0, 100),
    ing('猪腰', 116, 15, 3, 1, 0, 60),
    ing('牛肉', 125, 20, 4, 1, 0, 60),
    ing('牛腩', 250, 17, 19, 0, 0, 70),
    ing('牛腱', 130, 20, 5, 0, 0, 60),
    ing('卤牛肉', 180, 28, 6, 1, 0, 800),
    ing('火腿', 330, 16, 27, 3, 0, 1000),
    ing('羊肉', 203, 19, 14, 1, 0, 70),
    ing('鸡胸肉', 133, 19.4, 5, 2.5, 0, 45),
    ing('鸡腿', 181, 16, 13, 0, 0, 64, { a: ['鸡腿肉'] }),
    ing('鸡翅中', 194, 17, 13, 0, 0, 60, { gpu: 35 }),
    ing('鸡肉', 167, 18, 10, 0, 0, 60, { a: ['三黄鸡'] }),
    ing('鹅肉', 245, 17, 19, 0, 0, 70),
    ing('鸭肉', 240, 16, 19, 0, 0, 80),
    ing('鸡蛋', 143, 12.6, 9.5, 0.7, 0, 142, { gpu: 50 }),
    ing('蛋清', 60, 11, 0.2, 0.7, 0, 160, { gpu: 33 }),
    ing('皮蛋', 171, 13, 10, 4, 0, 700, { gpu: 50 }),
    ing('虾仁', 93, 18.6, 0.8, 2.8, 0, 160),
    ing('大虾', 93, 18, 1, 3, 0, 150, { gpu: 20, a: ['基围虾'] }),
    ing('虾皮', 153, 30, 2, 21, 0, 5057),
    ing('鲈鱼', 105, 18.6, 3.4, 0, 0, 144),
    ing('草鱼', 113, 16.6, 5.2, 0, 0, 46),
    ing('鳜鱼', 117, 18.5, 4.2, 0, 0, 70),
    ing('鲤鱼', 109, 17.6, 4.1, 0, 0, 50),
    ing('鲫鱼', 108, 17, 4, 0, 0, 50),
    ing('鱼头', 110, 16, 5, 0, 0, 60),
    ing('三文鱼', 208, 20, 13, 0, 0, 59),
    ing('海参', 78, 16.5, 0.2, 2.5, 0, 500),
    ing('鲍鱼', 84, 12, 2, 6, 0, 600),
    ing('豆腐', 81, 8.1, 3.7, 4.2, 0.4, 7),
    ing('嫩豆腐', 57, 6, 2.5, 3, 0.3, 7),
    ing('豆腐干', 140, 16, 4, 12, 1, 80),
    ing('豆腐皮', 409, 44, 17, 18, 1, 20),
    ing('黄豆', 390, 35, 16, 34, 15, 2),
    ing('红豆', 309, 20, 0.6, 63, 7.7, 3),
    ing('青豆', 123, 13, 5, 20, 5, 5),
    ing('绿豆芽', 18, 2.1, 0.1, 3.7, 1.2, 6),
    ing('豆芽', 18, 2, 0.1, 4, 1.2, 6, { a: ['绿豆芽'] }),
    ing('豆浆', 31, 3, 1.6, 1.2, 0.6, 3),
    ing('芝士', 328, 25, 27, 1, 0, 600),
    ing('牛奶', 54, 3, 3.2, 5, 0, 45),
    ing('黄油', 888, 1, 98, 0, 0, 50),
    /* 蔬菜菌菇 */
    ing('绿叶青菜', 15, 1.5, 0.2, 2.7, 1.1, 55, { a: ['青菜', '各类蔬菜'] }),
    ing('白菜', 20, 1.5, 0.1, 4.2, 1.2, 57),
    ing('娃娃菜', 20, 1.5, 0.1, 4, 1, 50),
    ing('圆白菜', 24, 1.5, 0.2, 5.8, 2, 68),
    ing('生菜', 16, 1.3, 0.2, 2.9, 1.3, 32),
    ing('油麦菜', 15, 1.4, 0.2, 2.9, 1, 36),
    ing('菠菜', 24, 2.6, 0.3, 4.5, 1.7, 85),
    ing('韭菜', 26, 2.4, 0.4, 4.6, 1.4, 68),
    ing('芹菜', 20, 1.2, 0.2, 4.5, 1.2, 160),
    ing('西兰花', 36, 4.1, 0.6, 7.2, 1.6, 33),
    ing('花菜', 24, 1.8, 0.2, 4.9, 1.2, 30),
    ing('黄瓜', 16, 0.8, 0.2, 3.6, 0.5, 5),
    ing('青椒', 22, 1, 0.2, 5, 1.4, 3),
    ing('干辣椒', 298, 12, 2, 52, 27, 20),
    ing('小米辣', 40, 2, 0.4, 9, 2, 10),
    ing('泡椒', 25, 1, 0.2, 5, 1, 1200),
    ing('茄子', 23, 1.1, 0.2, 5.9, 1.3, 5),
    ing('番茄', 20, 0.9, 0.2, 4, 1, 5),
    ing('番茄酱', 81, 4.9, 0.2, 16.9, 0.7, 930),
    ing('胡萝卜', 39, 1, 0.2, 9.2, 1.1, 68),
    ing('白萝卜', 23, 0.9, 0.1, 5, 1, 62),
    ing('冬瓜', 12, 0.4, 0.2, 2.6, 0.7, 2),
    ing('香菇', 34, 2.2, 0.3, 6.8, 2.5, 2, { a: ['花菇'] }),
    ing('木耳', 27, 1.5, 0.2, 6, 2.6, 9, { a: ['黑木耳'] }),
    ing('金针菇', 32, 2.4, 0.4, 6, 2.7, 4),
    ing('笋', 27, 2.1, 0.2, 5, 1.5, 5, { a: ['笋片', '鞭笋'] }),
    ing('酸笋', 20, 1.5, 0.2, 4, 1, 900),
    ing('莴笋', 15, 1, 0.1, 3, 0.8, 36),
    ing('马蹄', 64, 1, 0.2, 16, 0.6, 7),
    ing('莲藕', 74, 1.9, 0.2, 17.2, 2.1, 44),
    ing('芦笋', 22, 2.2, 0.1, 4.9, 1.9, 3),
    ing('四季豆', 31, 2, 0.4, 6.7, 1.5, 8),
    ing('苦瓜', 22, 1, 0.1, 5.3, 1.4, 3),
    ing('洋葱', 40, 1.1, 0.2, 9.3, 1.7, 4),
    ing('紫菜', 250, 26.7, 1.1, 44.1, 21, 710),
    ing('海带', 13, 1.2, 0.1, 2.1, 0.5, 327),
    ing('海苔', 350, 30, 5, 50, 10, 500),
    ing('酸菜', 15, 1, 0.2, 3, 1, 1200),
    ing('芽菜', 30, 2, 0.3, 6, 1.5, 1800),
    ing('香菜', 23, 1.8, 0.4, 5, 1.2, 48),
    ing('葱', 30, 1.4, 0.3, 6.5, 1.2, 10, { a: ['大葱'] }),
    ing('青蒜', 37, 2.1, 0.4, 8, 1.8, 20),
    ing('大蒜', 126, 4.5, 0.2, 28, 1.1, 19, { a: ['蒜'] }),
    ing('姜', 46, 1.3, 0.6, 11, 2.7, 14),
    ing('菠萝', 50, 0.5, 0.1, 13, 1.2, 1),
    ing('荷叶', 100, 3, 1, 20, 5, 5),
    /* 坚果干货与香辛料 */
    ing('芝麻', 573, 19, 46, 24, 14, 8),
    ing('黑芝麻', 573, 19, 46, 24, 14, 8),
    ing('松仁', 718, 14, 61, 15, 4, 5),
    ing('花生', 574, 25, 44, 16, 9, 18, { a: ['花生米'] }),
    ing('枸杞', 349, 13, 1.5, 64, 10, 50),
    ing('红枣', 264, 3.2, 0.5, 67, 3, 5),
    ing('桂圆', 256, 4, 0.4, 63, 1, 5),
    ing('银耳', 200, 5, 1, 70, 20, 5),
    ing('八角', 250, 15, 10, 50, 25, 5),
    ing('桂皮', 260, 5, 2, 60, 30, 5),
    ing('花椒', 260, 8, 8, 50, 20, 10),
    ing('花椒粉', 260, 8, 8, 50, 20, 10),
    ing('五香粉', 300, 10, 10, 60, 20, 10),
    ing('黑胡椒', 250, 10, 3, 60, 20, 5),
    ing('白胡椒', 250, 10, 3, 60, 20, 5),
    ing('孜然', 370, 18, 12, 50, 20, 5),
    ing('辣椒面', 280, 12, 4, 50, 25, 10),
    ing('酵母', 300, 35, 2, 40, 0, 50),
    /* 调味品与液体 */
    ing('生抽', 63, 5.6, 0.1, 10.1, 0, 5757),
    ing('老抽', 63, 5.6, 0.1, 10, 0, 6000),
    ing('蒸鱼豉油', 70, 6, 0.1, 11, 0, 6000),
    ing('蚝油', 114, 4.5, 0.2, 24, 0, 4700),
    ing('盐', 0, 0, 0, 0, 0, 39000),
    ing('白糖', 400, 0, 0, 99.9, 0, 1),
    ing('冰糖', 397, 0, 0, 99, 0, 1),
    ing('蜂蜜', 304, 0.3, 0, 82.4, 0.2, 4, { d: 1.4 }),
    ing('香醋', 31, 2.1, 0.3, 4.9, 0, 262),
    ing('醋', 31, 2.1, 0.3, 4.9, 0, 262, { a: ['香醋'] }),
    ing('香油', 898, 0, 99.9, 0, 0, 2, { d: 0.92 }),
    ing('辣椒油', 900, 0, 100, 0, 0, 10, { d: 0.92 }),
    ing('食用油', 884, 0, 100, 0, 0, 0, { d: 0.92 }),
    ing('橄榄油', 884, 0, 100, 0, 0, 0, { d: 0.92 }),
    ing('淀粉', 346, 1.2, 0.1, 85, 0.7, 10),
    ing('郫县豆瓣', 180, 8, 6, 20, 3, 6000),
    ing('豆瓣酱', 180, 8, 6, 20, 3, 6000, { a: ['郫县豆瓣'] }),
    ing('甜面酱', 136, 5, 0.5, 28, 1, 5000),
    ing('味噌', 200, 12, 6, 26, 5, 4000),
    ing('沙拉酱', 680, 2, 75, 3, 0, 500),
    ing('芝麻酱', 630, 20, 53, 20, 6, 30),
    ing('叉烧酱', 200, 4, 2, 40, 0, 2500),
    ing('豆豉', 200, 20, 5, 20, 5, 4000),
    ing('剁椒', 40, 2, 0.4, 9, 1, 4000),
    ing('臭卤', 20, 2, 0.2, 2, 0, 5000),
    ing('麻辣底料', 500, 5, 45, 15, 3, 5000),
    ing('螺蛳汤底', 60, 3, 3, 5, 0, 3000),
    ing('鸡汤', 30, 3, 1.5, 1, 0, 400),
    ing('高汤', 30, 3, 1.5, 1, 0, 400, { a: ['鸡汤'] }),
    ing('可乐', 43, 0, 0, 10.6, 0, 4, { d: 1.04 }),
    ing('黄酒', 66, 0, 0, 6, 0, 5),
    ing('水', 0, 0, 0, 0, 0, 0),
    ing('龙井茶', 0, 0, 0, 0, 0, 0)
  ];

  function normIngredientName(name) {
    return String(name == null ? '' : name).trim().replace(/\s+/g, '').toLowerCase();
  }
  var ING_FIELD_ALIASES = {
    name: ['name', '食材', '名称'], calories: ['calories', 'kcal', '热量', '能量', '大卡'],
    protein: ['protein', '蛋白质', '蛋白'], fat: ['fat', '脂肪'],
    carbs: ['carbs', '碳水化合物', '碳水'], fiber: ['fiber', '膳食纤维', '纤维'],
    sodium: ['sodium', '钠'], aliases: ['aliases', '别名'],
    gramPerUnit: ['gramPerUnit', '个重', '每份克数'], density: ['density', '密度']
  };
  function normalizeIngredientRecord(r) {
    if (!r) return null;
    function pick(field, fallback) {
      var keys = ING_FIELD_ALIASES[field] || [field];
      for (var i = 0; i < keys.length; i++) if (r[keys[i]] != null) return r[keys[i]];
      return fallback;
    }
    var name = String(pick('name', '')).trim();
    if (!name) return null;
    function num(v, d) { var x = parseFloat(v); return isFinite(x) && x >= 0 ? x : (d || 0); }
    var aliases = pick('aliases', []);
    return {
      name: name, calories: num(pick('calories')), protein: num(pick('protein')), fat: num(pick('fat')),
      carbs: num(pick('carbs')), fiber: num(pick('fiber')), sodium: num(pick('sodium')),
      aliases: Array.isArray(aliases) ? aliases.map(String) : [],
      gramPerUnit: num(pick('gramPerUnit')), density: num(pick('density', 1)) || 1
    };
  }
  function makeIngredientDb(overrides) {
    var db = {}, alias = {};
    INGREDIENT_NUTRITION_LIST.forEach(function (r) {
      var rec = normalizeIngredientRecord(r);
      db[normIngredientName(rec.name)] = rec;
      rec.aliases.forEach(function (a) { alias[normIngredientName(a)] = rec.name; });
    });
    var custom = overrides || {};
    Object.keys(custom).forEach(function (k) {
      var rec = normalizeIngredientRecord(custom[k]);
      if (!rec) return;
      var key = normIngredientName(k);
      db[key] = rec;
      alias[key] = rec.name;
      rec.aliases.forEach(function (a) { alias[normIngredientName(a)] = rec.name; });
    });
    return { items: db, alias: alias };
  }
  function findIngredient(name, db) {
    var key = normIngredientName(name);
    if (!key) return null;
    var d = db || makeIngredientDb();
    if (d.items[key]) return d.items[key];
    var canonical = d.alias[key];
    return canonical ? d.items[normIngredientName(canonical)] || null : null;
  }
  function ingredientGrams(ing, rec) {
    var a = parseFloat(ing.amount) || 0, u = String(ing.unit || 'g');
    if (u === 'g') return a;
    if (u === 'ml') return a * (rec ? rec.density : 1);
    return a * (rec && rec.gramPerUnit > 0 ? rec.gramPerUnit : 50);
  }
  /* 按食材明细估算一道菜的营养；未收录食材会列入 unmatched，不参与计算。 */
  function estimateDishNutrition(dish, db) {
    var d = db || makeIngredientDb();
    var sum = nutrition(0, 0, 0, 0, 0, 0), matched = [], unmatched = [], grams = 0;
    (dish.ingredients || []).forEach(function (i) {
      var rec = findIngredient(i.name, d);
      if (!rec) { unmatched.push(i.name); return; }
      var g = ingredientGrams(i, rec);
      grams += g;
      var f = g / 100;
      sum = addN(sum, nutrition(
        rec.calories * f, rec.protein * f, rec.fat * f, rec.carbs * f, rec.fiber * f, rec.sodium * f
      ));
      matched.push({ name: i.name, grams: g, per100: rec, nutrition: scaleN(rec, f) });
    });
    var total = (dish.ingredients || []).length;
    return {
      nutrition: sum, matched: matched, unmatched: unmatched, grams: grams,
      coverage: total > 0 ? matched.length / total : 0
    };
  }
  /* 统计口径切换：ingredient 模式下用食材估算替换菜品营养，保留原菜谱不变。 */
  function effectiveCatalog(catalog, db, mode) {
    if (mode !== 'ingredient') return catalog;
    var out = {};
    Object.keys(catalog).forEach(function (id) {
      var d = catalog[id];
      var est = estimateDishNutrition(d, db);
      var copy = Object.assign({}, d, {
        nutrition: est.matched.length ? est.nutrition : d.nutrition,
        nutritionEstimate: est.matched.length ? est : null
      });
      out[id] = copy;
    });
    return out;
  }
  var ING_HEADER_MAP = {
    name: ['name', '食材', '名称', 'ingredient'],
    calories: ['calories', 'kcal', '热量', '能量', '大卡'],
    protein: ['protein', '蛋白质', '蛋白'],
    fat: ['fat', '脂肪'],
    carbs: ['carbs', 'carbohydrate', '碳水化合物', '碳水'],
    fiber: ['fiber', '膳食纤维', '纤维'],
    sodium: ['sodium', '钠'],
    gramPerUnit: ['gramperunit', 'gpu', '个重', '每份克数'],
    density: ['density', '密度'],
    aliases: ['aliases', 'alias', '别名']
  };
  /* 导出列顺序与表头：与导入解析完全对应，可直接编辑后回灌。 */
  var ING_CSV_HEADER = ['名称', '热量', '蛋白质', '脂肪', '碳水', '膳食纤维', '钠', '个重', '密度', '别名'];
  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    var s = String(v == null ? '' : v).replace(/,/g, '').replace(/[^\d.\-]/g, '');
    return parseFloat(s);
  }
  function headerKey(s) {
    var k = String(s || '').trim().toLowerCase();
    var keys = Object.keys(ING_HEADER_MAP);
    for (var i = 0; i < keys.length; i++) {
      if (ING_HEADER_MAP[keys[i]].indexOf(k) >= 0) return keys[i];
    }
    return null;
  }
  function recordFromRow(row, headers) {
    function val(field) {
      if (headers && headers[field] != null) return row[headers[field]];
      return null;
    }
    var name = String(val('name') == null ? row[0] : val('name')).trim();
    if (!name || name.charAt(0) === '#') return null;
    var calories = parseNum(val('calories') == null ? row[1] : val('calories'));
    if (!isFinite(calories) || calories < 0) return null;
    var aliasRaw = val('aliases');
    return normalizeIngredientRecord({
      name: name, calories: calories,
      protein: parseNum(val('protein') == null ? row[2] : val('protein')),
      fat: parseNum(val('fat') == null ? row[3] : val('fat')),
      carbs: parseNum(val('carbs') == null ? row[4] : val('carbs')),
      fiber: parseNum(val('fiber') == null ? row[5] : val('fiber')),
      sodium: parseNum(val('sodium') == null ? row[6] : val('sodium')),
      gramPerUnit: parseNum(val('gramPerUnit')),
      density: parseNum(val('density')),
      aliases: splitAliases(aliasRaw)
    });
  }
  /* 别名列用分号/顿号/斜杠分隔，导出时统一用分号。 */
  function splitAliases(v) {
    if (Array.isArray(v)) return v.map(String);
    return String(v == null ? '' : v).split(/[;；、/|]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  /* 按 CSV 规则切一行：支持双引号包裹、内部 "" 转义、引号内分隔符。 */
  function splitCsvLine(line, sep) {
    var out = [], cur = '', inQuote = false, i, ch;
    for (i = 0; i < line.length; i++) {
      ch = line.charAt(i);
      if (inQuote) {
        if (ch === '"') {
          if (line.charAt(i + 1) === '"') { cur += '"'; i++; }
          else inQuote = false;
        } else cur += ch;
      } else if (ch === '"' && cur.trim() === '') {
        inQuote = true; cur = '';
      } else if (ch === sep) {
        out.push(cur.trim()); cur = '';
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }
  /* 支持 JSON 数组/对象，以及 CSV / TSV（可带中文或英文表头）。 */
  function parseIngredientNutrition(text) {
    var raw = String(text == null ? '' : text).trim();
    if (!raw) return { ok: false, items: [], errors: ['内容为空'], count: 0 };
    var lines = raw.split(/\r?\n/).filter(function (l) { return l.trim() && l.trim().charAt(0) !== '#'; });
    var items = [], errors = [];
    if (raw.charAt(0) === '[' || raw.charAt(0) === '{') {
      var data;
      try { data = JSON.parse(raw); } catch (e) { return { ok: false, items: [], errors: ['JSON 格式不正确：' + e.message], count: 0 }; }
      var arr = Array.isArray(data) ? data : Object.keys(data).map(function (k) {
        var v = data[k] && typeof data[k] === 'object' ? data[k] : {};
        return Object.assign({ name: k }, v);
      });
      arr.forEach(function (o, idx) {
        var rec = normalizeIngredientRecord(o);
        var calKeys = ING_FIELD_ALIASES.calories, hasCal = false;
        for (var j = 0; j < calKeys.length; j++) {
          if (o[calKeys[j]] != null && isFinite(parseNum(o[calKeys[j]]))) { hasCal = true; break; }
        }
        if (!rec || !hasCal) errors.push('第 ' + (idx + 1) + ' 条缺少名称或热量');
        else items.push(rec);
      });
    } else {
      var sep = raw.indexOf('\t') >= 0 ? '\t' : ',';
      var rows = lines.map(function (l) { return splitCsvLine(l, sep); });
      var headers = null, start = 0;
      if (rows.length && headerKey(rows[0][0]) === 'name' && !isFinite(parseNum(rows[0][1]))) {
        headers = {};
        rows[0].forEach(function (h, i) { var k = headerKey(h); if (k != null && headers[k] == null) headers[k] = i; });
        start = 1;
      }
      for (var i = start; i < rows.length; i++) {
        var rec = recordFromRow(rows[i], headers);
        if (rec) items.push(rec); else errors.push('第 ' + (i + 1) + ' 行无法解析');
      }
    }
    return { ok: items.length > 0, items: items, errors: errors, count: items.length };
  }
  /* 导出为 CSV：可直接在 Excel / 表格软件里编辑，再粘回导入框。 */
  function ingredientCsv(list) {
    function cell(v) {
      var s = String(v == null ? '' : v);
      return /[",\n\t]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    function n(v) { return Math.round((parseFloat(v) || 0) * 100) / 100; }
    var rows = [ING_CSV_HEADER.join(',')];
    (Array.isArray(list) ? list : []).forEach(function (r) {
      if (!r || !r.name) return;
      rows.push([
        cell(r.name), n(r.calories), n(r.protein), n(r.fat), n(r.carbs), n(r.fiber), n(r.sodium),
        r.gramPerUnit ? n(r.gramPerUnit) : '', n(r.density) || 1,
        cell((r.aliases || []).join(';'))
      ].join(','));
    });
    return rows.join('\n');
  }

  /* ==================== Nutrition 运算 ==================== */
  function addN(a, b) {
    return nutrition(a.calories + b.calories, a.protein + b.protein, a.fat + b.fat,
      a.carbs + b.carbs, a.fiber + b.fiber, a.sodium + b.sodium);
  }
  function scaleN(n, f) {
    return nutrition(n.calories * f, n.protein * f, n.fat * f, n.carbs * f, n.fiber * f, n.sodium * f);
  }
  function totalEnergy(n) { return n.protein * 4 + n.fat * 9 + n.carbs * 4; }
  function macroPercent(n) {
    var pk = n.protein * 4, fk = n.fat * 9, ck = n.carbs * 4;
    var total = pk + fk + ck;
    if (total <= 0) return [0, 0, 0];
    return [Math.floor(pk / total * 100), Math.floor(fk / total * 100), Math.floor(ck / total * 100)];
  }

  /* ==================== 日期工具 ==================== */
  function pad2(x) { return x < 10 ? '0' + x : '' + x; }
  function todayStr(now) {
    var d = now || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function parseDate(str) {
    var p = str.split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  }
  function shiftDate(str, days) {
    var d = parseDate(str);
    d.setDate(d.getDate() + days);
    return todayStr(d);
  }
  function formatDate(str) {
    var d = parseDate(str);
    var week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + week[d.getDay()];
  }
  function formatFullDate(str) {
    var d = parseDate(str);
    var week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + week[d.getDay()];
  }
  function isDateKey(k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }

  /* ==================== 热量推荐 ==================== */
  /* 基础代谢：Mifflin-St Jeor 公式；活动系数：通用 TDEE 倍率；
     年龄阶段参考区间：中国居民膳食能量推荐摄入量的常见范围（轻体力水平）。 */
  var SEXES = [
    { key: 'MALE', label: '男' },
    { key: 'FEMALE', label: '女' }
  ];
  var ACTIVITY_LEVELS = [
    { key: 'SEDENTARY', label: '久坐不动', desc: '办公室工作，几乎不运动', factor: 1.2 },
    { key: 'LIGHT', label: '轻度活动', desc: '每周运动 1–3 天', factor: 1.375 },
    { key: 'MODERATE', label: '中度活动', desc: '每周运动 3–5 天', factor: 1.55 },
    { key: 'ACTIVE', label: '高强度', desc: '每周运动 6–7 天', factor: 1.725 },
    { key: 'EXTREME', label: '极高强度', desc: '体力劳动或每天双练', factor: 1.9 }
  ];
  var CALORIE_GOALS = [
    { key: 'LOSE', label: '减脂', desc: '每日消耗 × 0.85', factor: 0.85, proteinPerKg: 1.4 },
    { key: 'MAINTAIN', label: '维持体重', desc: '与每日消耗持平', factor: 1, proteinPerKg: 1.2 },
    { key: 'GAIN', label: '增肌增重', desc: '每日消耗 × 1.10', factor: 1.1, proteinPerKg: 1.6 }
  ];
  var AGE_STAGES = [
    { key: 'AGE_4_6', label: '幼儿 4–6 岁', min: 4, max: 6, male: [1400, 1700], female: [1300, 1600] },
    { key: 'AGE_7_11', label: '学龄儿童 7–11 岁', min: 7, max: 11, male: [1700, 2100], female: [1600, 2000] },
    { key: 'AGE_12_17', label: '青少年 12–17 岁', min: 12, max: 17, male: [2300, 2800], female: [1900, 2400] },
    { key: 'AGE_18_49', label: '成年人 18–49 岁', min: 18, max: 49, male: [2000, 2600], female: [1600, 2200] },
    { key: 'AGE_50_64', label: '中老年 50–64 岁', min: 50, max: 64, male: [1900, 2400], female: [1500, 2000] },
    { key: 'AGE_65_PLUS', label: '老年人 65 岁以上', min: 65, max: 120, male: [1700, 2200], female: [1400, 1900] }
  ];
  function pickByKey(list, key, fallbackIndex) {
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return list[fallbackIndex || 0];
  }
  function ageStageFor(age) {
    for (var i = 0; i < AGE_STAGES.length; i++) {
      if (age >= AGE_STAGES[i].min && age <= AGE_STAGES[i].max) return AGE_STAGES[i];
    }
    return null;
  }
  function roundTo(value, step) { return Math.round(value / step) * step; }
  function recommendByBody(input) {
    var sex = pickByKey(SEXES, input.sex, 1).key;
    var act = pickByKey(ACTIVITY_LEVELS, input.activity, 1);
    var goal = pickByKey(CALORIE_GOALS, input.goal, 1);
    var age = Number(input.age), height = Number(input.height), weight = Number(input.weight);
    if (!isFinite(age) || age < 2 || age > 120) return { ok: false, error: '年龄需在 2–120 岁之间' };
    if (!isFinite(height) || height < 80 || height > 250) return { ok: false, error: '身高需在 80–250 cm 之间' };
    if (!isFinite(weight) || weight < 20 || weight > 300) return { ok: false, error: '体重需在 20–300 kg 之间' };
    var bmr = Math.round(10 * weight + 6.25 * height - 5 * age + (sex === 'MALE' ? 5 : -161));
    var tdee = roundTo(bmr * act.factor, 10);
    var target = roundTo(tdee * goal.factor, 50);
    var protein = Math.round(weight * goal.proteinPerKg);
    var fat = Math.round(target * 0.25 / 9);
    var carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
    return {
      ok: true, mode: 'body', sex: sex, age: age, height: height, weight: weight,
      activity: act, goal: goal, bmr: bmr, tdee: tdee, target: target,
      protein: protein, fat: fat, carbs: carbs,
      stage: ageStageFor(age)
    };
  }
  function recommendByStage(input) {
    var sex = pickByKey(SEXES, input.sex, 1).key;
    var stage = pickByKey(AGE_STAGES, input.stage, 3);
    var range = sex === 'MALE' ? stage.male : stage.female;
    return {
      ok: true, mode: 'stage', sex: sex, stage: stage,
      low: range[0], high: range[1], target: roundTo((range[0] + range[1]) / 2, 50)
    };
  }

  /* ==================== DayPlan 纯函数 ==================== */
  function byMeal(entries) {
    return MEALS.map(function (mt) {
      return { meal: mt, entries: entries.filter(function (e) { return e.mealType === mt.key; }) };
    }).filter(function (g) { return g.entries.length > 0; });
  }
  function totalNutrition(entries, catalog) {
    return entries.reduce(function (acc, e) {
      var d = catalog[e.dishId];
      return d ? addN(acc, scaleN(d.nutrition, e.servings)) : acc;
    }, nutrition(0, 0, 0, 0, 0, 0));
  }
  function nutritionOf(entries, mealKey, catalog) {
    return totalNutrition(entries.filter(function (e) { return e.mealType === mealKey; }), catalog);
  }
  function aggregatedIngredients(entries, catalog) {
    var map = {};
    var order = [];
    entries.forEach(function (e) {
      var d = catalog[e.dishId];
      if (!d) return;
      d.ingredients.forEach(function (ing) {
        var key = ing.name + '|' + ing.unit + '|' + ing.type;
        var amt = ing.amount * e.servings;
        if (!map[key]) {
          map[key] = { name: ing.name, amount: amt, unit: ing.unit, type: ing.type };
          order.push(key);
        } else {
          map[key].amount += amt;
        }
      });
    });
    var typeOrd = { MAIN: 0, SEASONING: 1 };
    return order.map(function (k) { return map[k]; }).sort(function (a, b) {
      if (typeOrd[a.type] !== typeOrd[b.type]) return typeOrd[a.type] - typeOrd[b.type];
      return b.amount - a.amount;
    });
  }
  function amountText(ing) {
    var a = ing.amount;
    var num = Math.abs(a - Math.round(a)) < 1e-9 ? String(Math.round(a)) : a.toFixed(1);
    return num + ing.unit;
  }

  /* ==================== 存储抽象 ==================== */
  function createMemoryStorage(seed) {
    var data = {};
    if (seed) Object.keys(seed).forEach(function (k) { data[k] = seed[k]; });
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
      setItem: function (k, v) { data[k] = String(v); },
      removeItem: function (k) { delete data[k]; },
      keys: function () { return Object.keys(data); },
      _data: data
    };
  }
  function createBrowserStorage() {
    return {
      getItem: function (k) { return window.localStorage.getItem(k); },
      setItem: function (k, v) { window.localStorage.setItem(k, String(v)); },
      removeItem: function (k) { window.localStorage.removeItem(k); },
      keys: function () {
        var out = [];
        for (var i = 0; i < window.localStorage.length; i++) out.push(window.localStorage.key(i));
        return out;
      }
    };
  }

  function safeParseArray(raw) {
    try { var v = JSON.parse(raw); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function safeParseObject(raw) {
    try { var v = JSON.parse(raw); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }

  /* ==================== Repository（对应 MealRepository） ==================== */
  function Repository(storage) {
    this.storage = storage || (typeof window !== 'undefined' && window.localStorage ? createBrowserStorage() : createMemoryStorage());
  }
  Repository.prototype = {
    getDay: function (date) {
      var arr = safeParseArray(this.storage.getItem(date));
      var entries = [];
      arr.forEach(function (o) {
        if (!o || !o.dishId) return;
        entries.push({
          dishId: o.dishId,
          servings: typeof o.servings === 'number' ? o.servings : 1,
          mealType: o.mealType ? mealFrom(o.mealType).key : MealType.LUNCH.key
        });
      });
      return entries;
    },
    saveDay: function (date, entries) {
      var arr = entries.map(function (e) { return { dishId: e.dishId, servings: e.servings, mealType: e.mealType }; });
      this.storage.setItem(date, JSON.stringify(arr));
    },
    addDish: function (date, dishId, servings, mealType) {
      servings = servings == null ? 1 : servings;
      mealType = mealType || MealType.LUNCH.key;
      var entries = this.getDay(date);
      var idx = -1;
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].dishId === dishId && entries[i].mealType === mealType) { idx = i; break; }
      }
      if (idx >= 0) entries[idx].servings += servings;
      else entries.push({ dishId: dishId, servings: servings, mealType: mealType });
      this.saveDay(date, entries);
      return entries;
    },
    removeDish: function (date, dishId, mealType) {
      var rest = this.getDay(date).filter(function (e) {
        return !(e.dishId === dishId && (mealType == null || e.mealType === mealType));
      });
      this.saveDay(date, rest);
      return rest;
    },
    moveDish: function (date, dishId, from, to) {
      if (from === to) return this.getDay(date);
      var moved = this.getDay(date).map(function (e) {
        if (e.dishId === dishId && e.mealType === from) { return { dishId: e.dishId, servings: e.servings, mealType: to }; }
        return { dishId: e.dishId, servings: e.servings, mealType: e.mealType };
      });
      // 目标餐次同菜合并份数
      var merged = [];
      moved.forEach(function (e) {
        var found = false;
        for (var i = 0; i < merged.length; i++) {
          if (merged[i].dishId === e.dishId && merged[i].mealType === e.mealType) {
            merged[i].servings += e.servings; found = true; break;
          }
        }
        if (!found) merged.push({ dishId: e.dishId, servings: e.servings, mealType: e.mealType });
      });
      this.saveDay(date, merged);
      return merged;
    },
    setServings: function (date, dishId, servings, mealType) {
      mealType = mealType || MealType.LUNCH.key;
      var entries = this.getDay(date).map(function (e) {
        if (e.dishId === dishId && e.mealType === mealType) return { dishId: e.dishId, servings: servings, mealType: e.mealType };
        return { dishId: e.dishId, servings: e.servings, mealType: e.mealType };
      });
      this.saveDay(date, entries);
      return entries;
    },
    clearDay: function (date) {
      this.storage.removeItem(date);
      var checked = safeParseObject(this.storage.getItem(KEY_SHOPPING));
      if (checked[date]) { delete checked[date]; this.storage.setItem(KEY_SHOPPING, JSON.stringify(checked)); }
    },
    recordedDates: function () {
      return this.storage.keys().filter(isDateKey).sort();
    },
    /* ---------- 常吃 / 最近 ---------- */
    favorites: function () {
      return safeParseArray(this.storage.getItem(KEY_FAVORITES)).filter(function (x) { return typeof x === 'string'; });
    },
    toggleFavorite: function (dishId) {
      var list = this.favorites(), idx = list.indexOf(dishId);
      if (idx >= 0) list.splice(idx, 1); else list.unshift(dishId);
      this.storage.setItem(KEY_FAVORITES, JSON.stringify(list));
      return idx < 0;
    },
    recentDishIds: function (limit) {
      limit = limit || 6;
      var out = [];
      var dates = this.recordedDates().slice().reverse();
      for (var i = 0; i < dates.length && out.length < limit; i++) {
        this.getDay(dates[i]).forEach(function (e) {
          if (out.length < limit && out.indexOf(e.dishId) < 0) out.push(e.dishId);
        });
      }
      return out;
    },
    /* ---------- 复制某一餐到指定日期 / 餐次（同菜合并份数） ---------- */
    copyMeal: function (fromDate, fromMeal, toDate, toMeal) {
      var from = mealFrom(fromMeal).key, to = mealFrom(toMeal).key;
      var src = this.getDay(fromDate).filter(function (e) { return e.mealType === from; });
      var self = this;
      src.forEach(function (e) { self.addDish(toDate, e.dishId, e.servings, to); });
      return src.length;
    },
    /* ---------- 采购清单勾选状态（按日期保存） ---------- */
    shoppingChecked: function (date) {
      var all = safeParseObject(this.storage.getItem(KEY_SHOPPING));
      var arr = all[date];
      return Array.isArray(arr) ? arr.filter(function (x) { return typeof x === 'string'; }) : [];
    },
    setShoppingChecked: function (date, keys) {
      var all = safeParseObject(this.storage.getItem(KEY_SHOPPING));
      if (Array.isArray(keys) && keys.length) all[date] = keys.slice(); else delete all[date];
      this.storage.setItem(KEY_SHOPPING, JSON.stringify(all));
    },
    customDishes: function () {
      var arr = safeParseArray(this.storage.getItem(KEY_CUSTOM_DISHES));
      return arr.map(dishFromJson).filter(Boolean);
    },
    saveCustomDish: function (d) {
      var list = this.customDishes();
      var stored = Object.assign({}, d, { custom: true });
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === stored.id) { idx = i; break; }
      if (idx >= 0) list[idx] = stored; else list.push(stored);
      this._writeCustom(list);
    },
    deleteCustomDish: function (dishId) {
      this._writeCustom(this.customDishes().filter(function (d) { return d.id !== dishId; }));
      var self = this;
      this.recordedDates().forEach(function (date) {
        var plan = self.getDay(date);
        var rest = plan.filter(function (e) { return e.dishId !== dishId; });
        if (rest.length !== plan.length) self.saveDay(date, rest);
      });
    },
    _writeCustom: function (list) {
      this.storage.setItem(KEY_CUSTOM_DISHES, JSON.stringify(list.map(dishToJson)));
    },
    dishCatalog: function () {
      var all = BUILTIN_DISHES.concat(this.customDishes());
      var map = {};
      all.forEach(function (d) { map[d.id] = d; });
      return map;
    },
    /* ---------- 食材营养库 ---------- */
    ingredientOverrides: function () {
      var raw = safeParseObject(this.storage.getItem(KEY_INGREDIENTS));
      var out = {};
      Object.keys(raw).forEach(function (k) {
        var rec = normalizeIngredientRecord(raw[k]);
        if (rec) out[normIngredientName(k)] = rec;
      });
      return out;
    },
    getIngredientDb: function () { return makeIngredientDb(this.ingredientOverrides()); },
    ingredientList: function () {
      var db = this.getIngredientDb(), over = this.ingredientOverrides();
      return Object.keys(db.items).map(function (k) { return db.items[k]; }).map(function (r) {
        return Object.assign({}, r, { custom: !!over[normIngredientName(r.name)] });
      }).sort(function (a, b) {
        return a.name.localeCompare(b.name, 'zh-CN');
      });
    },
    setIngredientNutrition: function (items) {
      var map = this.ingredientOverrides(), count = 0;
      (Array.isArray(items) ? items : [items]).forEach(function (r) {
        var rec = normalizeIngredientRecord(r);
        if (!rec) return;
        map[normIngredientName(rec.name)] = rec;
        count++;
      });
      this.storage.setItem(KEY_INGREDIENTS, JSON.stringify(map));
      return count;
    },
    deleteIngredientNutrition: function (name) {
      var map = this.ingredientOverrides();
      delete map[normIngredientName(name)];
      this.storage.setItem(KEY_INGREDIENTS, JSON.stringify(map));
    },
    resetIngredientNutrition: function () { this.storage.removeItem(KEY_INGREDIENTS); },
    nutritionMode: function () {
      return this.storage.getItem(KEY_NUTRITION_MODE) === 'ingredient' ? 'ingredient' : 'dish';
    },
    setNutritionMode: function (mode) {
      this.storage.setItem(KEY_NUTRITION_MODE, mode === 'ingredient' ? 'ingredient' : 'dish');
    },
    calorieTarget: function () {
      var raw = this.storage.getItem(KEY_CALORIE_TARGET);
      if (raw == null) return DEFAULT_CALORIE_TARGET;
      var v = parseFloat(raw);
      return isFinite(v) && v > 0 ? v : DEFAULT_CALORIE_TARGET;
    },
    setCalorieTarget: function (value) { this.storage.setItem(KEY_CALORIE_TARGET, String(value)); },
    exportData: function () {
      var root = {
        _version: BACKUP_VERSION,
        _exportedAt: new Date().toISOString(),
        _calorie_target: String(this.calorieTarget()),
        _nutrition_mode: this.nutritionMode()
      };
      root[KEY_CUSTOM_DISHES] = this.customDishes().map(dishToJson);
      root[KEY_FAVORITES] = this.favorites();
      root[KEY_INGREDIENTS] = this.ingredientOverrides();
      var plans = {};
      var self = this;
      this.recordedDates().forEach(function (date) {
        plans[date] = self.getDay(date).map(function (e) {
          return { dishId: e.dishId, servings: e.servings, mealType: e.mealType };
        });
      });
      root.plans = plans;
      return JSON.stringify(root, null, 2);
    },
    importData: function (json) {
      try {
        var root = JSON.parse(json);
        var plans = root.plans && typeof root.plans === 'object' ? root.plans : {};
        var customArr = Array.isArray(root[KEY_CUSTOM_DISHES]) ? root[KEY_CUSTOM_DISHES] : [];
        var parsedCustom = customArr.map(dishFromJson).filter(Boolean);
        var parsedDays = [];
        Object.keys(plans).forEach(function (date) {
          if (!isDateKey(date)) return;
          var arr = Array.isArray(plans[date]) ? plans[date] : [];
          var entries = [];
          arr.forEach(function (o) {
            if (!o || !o.dishId) return;
            entries.push({
              dishId: o.dishId,
              servings: typeof o.servings === 'number' ? o.servings : 1,
              mealType: o.mealType ? mealFrom(o.mealType).key : MealType.LUNCH.key
            });
          });
          parsedDays.push({ date: date, entries: entries });
        });
        // 覆盖式：先清旧计划，再写入
        var self = this;
        this.recordedDates().forEach(function (d) { self.storage.removeItem(d); });
        parsedDays.forEach(function (pd) { self.saveDay(pd.date, pd.entries); });
        this._writeCustom(parsedCustom);
        if (Array.isArray(root[KEY_FAVORITES])) {
          this.storage.setItem(KEY_FAVORITES, JSON.stringify(root[KEY_FAVORITES].filter(function (x) { return typeof x === 'string'; })));
        }
        var target = root[KEY_CALORIE_TARGET] != null ? parseFloat(root[KEY_CALORIE_TARGET]) : NaN;
        if (isFinite(target) && target > 0) this.setCalorieTarget(target);
        if (root[KEY_INGREDIENTS] && typeof root[KEY_INGREDIENTS] === 'object') {
          this.storage.setItem(KEY_INGREDIENTS, JSON.stringify(root[KEY_INGREDIENTS]));
        }
        if (root._nutrition_mode === 'ingredient' || root._nutrition_mode === 'dish') {
          this.setNutritionMode(root._nutrition_mode);
        }
        return parsedDays.reduce(function (sum, pd) { return sum + pd.entries.length; }, 0);
      } catch (e) {
        return -1;
      }
    },
    /* 合并导入：保留现有数据，把备份里多出来的部分补进来。
       - 同一天+餐次+菜品：保留份数较大者（重复导入同一份备份不会翻倍）
       - 自定义菜按 id：备份同 id 覆盖，其他保留
       - 食材营养、收藏：取并集，备份同键覆盖
       - 目标/口径：仅当前尚未设置时采用备份值
       返回实际新增或更新的条目数；JSON 无效返回 -1。 */
    mergeData: function (json) {
      try {
        var root = JSON.parse(json);
        if (!root || typeof root !== 'object' || Array.isArray(root)) return -1;
        var plans = root.plans && typeof root.plans === 'object' && !Array.isArray(root.plans) ? root.plans : {};
        var self = this, changes = 0;
        Object.keys(plans).forEach(function (date) {
          if (!isDateKey(date)) return;
          var arr = Array.isArray(plans[date]) ? plans[date] : [];
          var existing = self.getDay(date), changed = false;
          arr.forEach(function (o) {
            if (!o || !o.dishId) return;
            var servings = typeof o.servings === 'number' && o.servings > 0 ? o.servings : 1;
            var mealType = o.mealType ? mealFrom(o.mealType).key : MealType.LUNCH.key;
            var found = false;
            for (var i = 0; i < existing.length; i++) {
              if (existing[i].dishId === o.dishId && existing[i].mealType === mealType) {
                found = true;
                if (servings > existing[i].servings) { existing[i].servings = servings; changed = true; changes++; }
                break;
              }
            }
            if (!found) { existing.push({ dishId: o.dishId, servings: servings, mealType: mealType }); changed = true; changes++; }
          });
          if (changed) self.saveDay(date, existing);
        });
        var customArr = Array.isArray(root[KEY_CUSTOM_DISHES]) ? root[KEY_CUSTOM_DISHES] : [];
        var incomingCustom = customArr.map(dishFromJson).filter(Boolean);
        if (incomingCustom.length) {
          var cur = this.customDishes();
          incomingCustom.forEach(function (d) {
            var idx = -1;
            for (var i = 0; i < cur.length; i++) if (cur[i].id === d.id) { idx = i; break; }
            if (idx >= 0) {
              if (JSON.stringify(dishToJson(cur[idx])) !== JSON.stringify(dishToJson(d))) { cur[idx] = d; changes++; }
            } else { cur.push(d); changes++; }
          });
          this._writeCustom(cur);
        }
        if (root[KEY_INGREDIENTS] && typeof root[KEY_INGREDIENTS] === 'object' && !Array.isArray(root[KEY_INGREDIENTS])) {
          var ingMap = this.ingredientOverrides();
          Object.keys(root[KEY_INGREDIENTS]).forEach(function (k) {
            var rec = normalizeIngredientRecord(root[KEY_INGREDIENTS][k]);
            if (!rec) return;
            var key = normIngredientName(rec.name);
            var before = ingMap[key] ? JSON.stringify(ingMap[key]) : '';
            if (JSON.stringify(rec) !== before) { ingMap[key] = rec; changes++; }
          });
          this.storage.setItem(KEY_INGREDIENTS, JSON.stringify(ingMap));
        }
        if (Array.isArray(root[KEY_FAVORITES])) {
          var favs = this.favorites();
          root[KEY_FAVORITES].forEach(function (id) {
            if (typeof id === 'string' && favs.indexOf(id) < 0) { favs.push(id); changes++; }
          });
          this.storage.setItem(KEY_FAVORITES, JSON.stringify(favs));
        }
        if (this.storage.getItem(KEY_CALORIE_TARGET) == null) {
          var target = root[KEY_CALORIE_TARGET] != null ? parseFloat(root[KEY_CALORIE_TARGET]) : NaN;
          if (isFinite(target) && target > 0) this.setCalorieTarget(target);
        }
        if (this.storage.getItem(KEY_NUTRITION_MODE) == null &&
            (root._nutrition_mode === 'ingredient' || root._nutrition_mode === 'dish')) {
          this.setNutritionMode(root._nutrition_mode);
        }
        return changes;
      } catch (e) {
        return -1;
      }
    },
    clearAll: function () {
      var self = this;
      this.recordedDates().forEach(function (d) { self.storage.removeItem(d); });
      this.storage.removeItem(KEY_CUSTOM_DISHES);
      this.storage.removeItem(KEY_CALORIE_TARGET);
      this.storage.removeItem(KEY_INGREDIENTS);
      this.storage.removeItem(KEY_NUTRITION_MODE);
      this.storage.removeItem(KEY_FAVORITES);
      this.storage.removeItem(KEY_SHOPPING);
    }
  };

  /* ==================== 自定义菜 JSON 序列化 ==================== */
  function dishToJson(d) {
    return {
      id: d.id, name: d.name, category: d.category, custom: true,
      nutrition: {
        calories: d.nutrition.calories, protein: d.nutrition.protein, fat: d.nutrition.fat,
        carbs: d.nutrition.carbs, fiber: d.nutrition.fiber, sodium: d.nutrition.sodium
      },
      ingredients: d.ingredients.map(function (i) {
        return { name: i.name, amount: i.amount, unit: i.unit, type: i.type };
      }),
      tags: d.tags || []
    };
  }
  function dishFromJson(o) {
    try {
      if (!o || !o.id || !o.name) return null;
      var n = o.nutrition || {};
      var ings = Array.isArray(o.ingredients) ? o.ingredients : [];
      return {
        id: o.id, name: o.name, category: categoryFrom(o.category || 'OTHER').key, custom: true,
        nutrition: nutrition(+n.calories || 0, +n.protein || 0, +n.fat || 0, +n.carbs || 0, +n.fiber || 0, +n.sodium || 0),
        ingredients: ings.map(function (i) {
          return { name: i.name, amount: +i.amount || 0, unit: i.unit || 'g', type: i.type === 'SEASONING' ? 'SEASONING' : 'MAIN' };
        }).filter(function (i) { return i.name; }),
        tags: Array.isArray(o.tags) ? o.tags : []
      };
    } catch (e) { return null; }
  }

  /* ==================== 建议规则引擎（对应 buildAdvice） ==================== */
  function buildAdvice(entries, catalog, calorieTarget) {
    var result = [];
    var nutri = totalNutrition(entries, catalog);
    var target = calorieTarget > 0 ? calorieTarget : 2000;
    var cal = nutri.calories;
    function add(level, title, detail) { result.push({ level: level, title: title, detail: detail }); }

    // 1. 热量
    if (cal < target * 0.6) add('WARN', '热量摄入偏低',
      '当日 ' + Math.round(cal) + ' kcal，仅为目标的 ' + Math.round(cal / target * 100) + '%。建议适当增加主食或优质蛋白，避免过度节食。');
    else if (cal < target * 0.9) add('TIP', '热量略低',
      '当日 ' + Math.round(cal) + ' kcal，约为目标的 ' + Math.round(cal / target * 100) + '%。若活动量较大，可加一份主食或坚果补充能量。');
    else if (cal <= target * 1.1) add('GOOD', '热量适中',
      '当日 ' + Math.round(cal) + ' kcal，接近你设定的目标 ' + Math.round(target) + ' kcal，保持得不错。');
    else add('WARN', '热量摄入偏高',
      '当日 ' + Math.round(cal) + ' kcal，超出目标 ' + Math.round(cal - target) + ' kcal。可减少高油高糖菜品或适当增加运动量。');

    // 2. 蛋白质
    if (nutri.protein < 45) add('TIP', '蛋白质不足',
      '蛋白质 ' + Math.round(nutri.protein) + ' g，低于推荐（约 60 g）。建议增加鱼、蛋、瘦肉、豆制品。');
    else add('GOOD', '蛋白质充足',
      '蛋白质 ' + Math.round(nutri.protein) + ' g，满足日常所需，有助于维持肌肉与免疫力。');

    // 3. 脂肪供能比
    var te = totalEnergy(nutri);
    if (te > 0) {
      var fatRatio = nutri.fat * 9 / te * 100;
      if (fatRatio > 35) add('WARN', '脂肪供能偏高',
        '脂肪供能占 ' + Math.round(fatRatio) + '%，超过推荐的 20–30%。建议减少油炸、肥肉，多用蒸煮炖。');
      else if (fatRatio < 15) add('TIP', '脂肪供能偏低',
        '脂肪供能占 ' + Math.round(fatRatio) + '%，略低于推荐。适量优质脂肪（如坚果、橄榄油）有助脂溶性维生素吸收。');
      else add('GOOD', '脂肪比例合理',
        '脂肪供能占 ' + Math.round(fatRatio) + '%，处于推荐的 20–30% 区间。');
    }

    // 4. 蔬菜与膳食纤维
    var veggieCount = entries.filter(function (e) {
      return catalog[e.dishId] && catalog[e.dishId].category === 'VEGETABLE';
    }).length;
    if (veggieCount === 0) add('TIP', '今日缺少蔬菜',
      '没有安排素菜。建议每天摄入 300–500 g 蔬菜，深色蔬菜占一半以上。');
    else if (veggieCount === 1) add('TIP', '蔬菜种类偏少',
      '只有 1 道素菜，建议增加至 2 道以上，并注意深色蔬菜（如西兰花、菠菜）的搭配。');
    else add('GOOD', '蔬菜搭配不错',
      '安排了 ' + veggieCount + ' 道素菜，符合多样搭配的原则。');

    if (nutri.fiber < 15 && nutri.calories > 0) add('TIP', '膳食纤维不足',
      '膳食纤维 ' + Math.round(nutri.fiber) + ' g，建议增至 25 g 左右。可多选粗粮、豆类和高纤维蔬菜。');

    // 5. 钠
    if (nutri.sodium > 2000) add('WARN', '钠摄入偏高',
      '估算钠 ' + Math.round(nutri.sodium) + ' mg，偏高。建议少放盐和酱油，少吃腌制、加工食品。');

    // 6. 多样性
    var cats = {};
    entries.forEach(function (e) { if (catalog[e.dishId]) cats[catalog[e.dishId].category] = 1; });
    var catCount = Object.keys(cats).length;
    if (catCount <= 1 && entries.length >= 2) add('TIP', '食物种类单一',
      '今天菜品集中在单一类别。建议主食、荤菜、素菜、汤羹合理搭配，营养更均衡。');
    else if (catCount >= 3) add('GOOD', '搭配较为均衡',
      '涵盖了 ' + catCount + ' 类食物，种类丰富，继续保持。');

    // 7. 主食
    if (!cats['STAPLE'] && nutri.calories < target * 0.8) add('TIP', '缺少主食',
      '未安排米饭、面食等主食。主食是碳水主要来源，有助于提供稳定能量。');

    // 8. 三餐均衡
    var mealCount = byMeal(entries).length;
    if (mealCount <= 1 && entries.length >= 2) add('TIP', '餐次过于集中',
      '所有菜品都安排在同一餐。建议把菜品分散到早/午/晚，避免单餐摄入过多。');
    else if (mealCount >= 3) add('GOOD', '三餐规律',
      '覆盖了 ' + mealCount + ' 个餐次，进食节奏较规律，有利于血糖稳定。');
    var bkCal = nutritionOf(entries, 'BREAKFAST', catalog).calories;
    if (entries.some(function (e) { return e.mealType === 'BREAKFAST'; }) && bkCal < target * 0.15) add('TIP', '早餐偏少',
      '早餐仅 ' + Math.round(bkCal) + ' kcal。建议早餐占全天 25-30%，可加主食、蛋或牛奶。');

    return result;
  }

  /* ==================== 导出 ==================== */
  return {
    APP_VERSION: APP_VERSION,
    DEFAULT_CALORIE_TARGET: DEFAULT_CALORIE_TARGET,
    IngredientType: IngredientType, DishCategory: DishCategory, CATEGORIES: CATEGORIES, CUISINES: CUISINES,
    MealType: MealType, MEALS: MEALS,
    mealFrom: mealFrom, categoryFrom: categoryFrom, suggestCurrentMeal: suggestCurrentMeal,
    BUILTIN_DISHES: BUILTIN_DISHES,
    nutrition: nutrition, addN: addN, scaleN: scaleN, totalEnergy: totalEnergy, macroPercent: macroPercent,
    todayStr: todayStr, parseDate: parseDate, shiftDate: shiftDate,
    formatDate: formatDate, formatFullDate: formatFullDate, isDateKey: isDateKey,
    SEXES: SEXES, ACTIVITY_LEVELS: ACTIVITY_LEVELS, CALORIE_GOALS: CALORIE_GOALS, AGE_STAGES: AGE_STAGES,
    ageStageFor: ageStageFor, recommendByBody: recommendByBody, recommendByStage: recommendByStage,
    byMeal: byMeal, totalNutrition: totalNutrition, nutritionOf: nutritionOf,
    aggregatedIngredients: aggregatedIngredients, amountText: amountText,
    INGREDIENT_NUTRITION_LIST: INGREDIENT_NUTRITION_LIST,
    normIngredientName: normIngredientName, normalizeIngredientRecord: normalizeIngredientRecord,
    makeIngredientDb: makeIngredientDb, findIngredient: findIngredient, ingredientGrams: ingredientGrams,
    estimateDishNutrition: estimateDishNutrition, effectiveCatalog: effectiveCatalog,
    parseIngredientNutrition: parseIngredientNutrition,
    ingredientCsv: ingredientCsv, ING_CSV_HEADER: ING_CSV_HEADER,
    createMemoryStorage: createMemoryStorage, createBrowserStorage: createBrowserStorage,
    Repository: Repository, dishToJson: dishToJson, dishFromJson: dishFromJson,
    buildAdvice: buildAdvice
  };
});
