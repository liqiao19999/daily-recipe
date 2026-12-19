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
  var APP_VERSION = 'v0.0.0.07';
  var DEFAULT_CALORIE_TARGET = 2000;
  var KEY_CUSTOM_DISHES = '_custom_dishes';
  var KEY_CALORIE_TARGET = '_calorie_target';
  var KEY_INGREDIENTS = '_ingredient_nutrition';
  var KEY_NUTRITION_MODE = '_nutrition_mode';
  var KEY_FAVORITES = '_favorites';
  var KEY_SHOPPING = '_shopping_checked';
  var KEY_DISH_OVERRIDES = '_dish_overrides';
  var KEY_PANTRY = '_pantry';
  var KEY_NUTRIENT_TARGETS = '_nutrient_targets';
  var KEY_WEEK_PLAN = '_week_plan';
  var KEY_WEIGHT_LOG = '_weight_log';
  var KEY_WEIGHT_GOAL = '_weight_goal';
  var KEY_DIET_FILTERS = '_diet_filters';
  var KEY_AUTO_DEDUCT = '_auto_deduct_pantry';
  var KEY_PANTRY_UNDO = '_pantry_undo';
  var KEY_ING_PRICES = '_ing_prices';
  var KEY_HEALTH_LOG = '_health_log';
  var KEY_HEALTH_ENABLED = '_health_enabled';
  var KEY_BACKUP_META = '_backup_meta';
  var KEY_BACKUP_REMIND = '_backup_remind';
  var KEY_FAMILY_SHOPPING = '_family_shopping';
  var KEY_WIDGET_CONFIG = '_widget_config';
  var BACKUP_REMIND_DAYS = 7;
  var DIFFICULTIES = [
    { key: 'EASY', label: '简单' },
    { key: 'MEDIUM', label: '中等' },
    { key: 'HARD', label: '较难' }
  ];
  var DIET_FILTERS = [
    { key: 'seafood', label: '海鲜', words: ['虾', '蟹', '鱼', '贝', '蛤', '蚝', '鱿', '墨鱼', '海参', '鲍', '海带', '紫菜', '三文鱼', '鳕鱼', '带鱼', '鲫鱼', '鲤鱼', '草鱼', '鲈鱼'], tags: ['海鲜', '水产'] },
    { key: 'peanut', label: '花生坚果', words: ['花生', '核桃', '腰果', '杏仁', '松子', '芝麻', '坚果', '榛子'], tags: ['花生', '坚果'] },
    { key: 'dairy', label: '乳制品', words: ['牛奶', '奶油', '芝士', '奶酪', '黄油', '酸奶', '炼乳', '淡奶', '鲜奶'], tags: ['牛奶', '乳制品'] },
    { key: 'egg', label: '鸡蛋', words: ['鸡蛋', '鸭蛋', '鹌鹑蛋', '蛋清', '蛋黄', '皮蛋', '咸蛋', '蛋液'], tags: ['鸡蛋'] },
    { key: 'gluten', label: '麸质（面食）', words: ['面粉', '面条', '挂面', '馒头', '面包', '饺子', '馄饨', '烙饼', '面筋', '吐司', '意面', '麦'], tags: ['面食'] },
    { key: 'pork', label: '猪肉', words: ['猪肉', '五花', '里脊', '排骨', '猪蹄', '猪肝', '培根', '火腿', '腊肉', '腊肠', '香肠', '肉末', '肉丝', '肉片', '肉丸', '肉馅', '午餐肉'], tags: ['猪肉'] },
    { key: 'beef', label: '牛肉', words: ['牛肉', '牛腩', '牛排', '肥牛', '牛筋', '牛腱'], tags: ['牛肉'] },
    { key: 'spicy', label: '辛辣', words: ['辣椒', '干辣椒', '花椒', '剁椒', '泡椒', '辣酱', '小米辣', '芥末', '胡椒', '麻椒'], tags: ['辣', '麻辣', '香辣'] },
    { key: 'vegetarian', label: '素食（只看素菜）', words: [], tags: ['素食', '素菜', '全素'] }
  ];
  var SHOP_SECTION_ORDER = ['veg', 'meat', 'grain', 'bean', 'season'];
  var SHOP_SECTIONS = {
    veg: '蔬菜水果', meat: '肉蛋水产', grain: '米面粮油', bean: '豆制品 / 其他', season: '调料干货'
  };
  var VEG_WORDS = ['菜', '瓜', '菇', '菌', '笋', '葱', '姜', '蒜', '椒', '番茄', '西红柿', '土豆', '马铃薯', '萝卜', '茄子', '豆角', '莲藕', '藕', '西兰花', '芹菜', '生菜', '白菜', '菠菜', '黄瓜', '冬瓜', '南瓜', '木耳', '银耳', '玉米', '豌豆', '豆芽', '山药', '芋头', '秋葵', '芦笋', '紫甘蓝', '洋葱', '香菜', '韭菜', '苦瓜', '丝瓜', '西葫芦', '荷兰豆', '四季豆', '毛豆', '西兰花'];
  var MEAT_WORDS = ['肉', '猪', '牛', '羊', '鸡', '鸭', '鹅', '鱼', '虾', '蟹', '贝', '蛤', '蚝', '鱿', '墨鱼', '蛋', '肠', '火腿', '培根', '腊'];
  var GRAIN_WORDS = ['米', '面', '粉', '馒头', '面包', '饼', '年糕', '油', '燕麦', '小米', '黑米', '糯米', '意面', '吐司', '饺子', '馄饨', '汤圆'];
  var BEAN_WORDS = ['豆', '豆腐', '豆干', '腐竹', '豆皮', '素鸡'];

  var BACKUP_VERSION = 1;
  var DEFAULT_NUTRIENT_TARGETS = { protein: 60, fat: 60, carbs: 275, fiber: 25, sodium: 2000 };
  var NUTRIENT_TARGET_KEYS = ['protein', 'fat', 'carbs', 'fiber', 'sodium'];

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
    { key: 'DONG', label: '东北菜' }, { key: 'XIBEI', label: '西北菜' }, { key: 'YUNGUI', label: '云贵菜' },
    { key: 'JAPAN', label: '日韩' }, { key: 'WEST', label: '西餐' }, { key: 'SEA', label: '东南亚' },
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
    dish('gongbaojiding', '宫保鸡丁', DishCategory.MEAT, 420, 32, 26, 16, 0, 850, ['川菜', '下饭'],
      [m('鸡胸肉', 130), m('花生米', 25), m('干辣椒', 5), s('生抽', 12, 'ml'), s('香醋', 10, 'ml'), s('白糖', 8), s('淀粉', 8)]),
    dish('yuxiangrousi', '鱼香肉丝', DishCategory.MEAT, 390, 24, 24, 20, 0, 920, ['川菜', '下饭'],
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
    dish('mapo doufu', '麻婆豆腐', DishCategory.VEGETABLE, 280, 18, 18, 10, 2, 880, ['川菜', '下饭'],
      [m('嫩豆腐', 250), m('肉末', 40), s('郫县豆瓣', 15), s('花椒粉', 3), s('生抽', 8, 'ml')]),
    dish('cao qingcai', '清炒时蔬', DishCategory.VEGETABLE, 90, 3, 6, 7, 3, 260, ['低脂', '高纤维'],
      [m('绿叶青菜', 250), m('大蒜', 10), s('食用油', 8, 'ml'), s('盐', 2)]),
    dish('disanxian', '地三鲜', DishCategory.VEGETABLE, 320, 5, 22, 26, 3.5, 560, ['家常', '东北菜'],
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
    dish('roujiamo', '肉夹馍', DishCategory.STAPLE, 520, 24, 22, 58, 3, 980, ['西北菜', '小吃'],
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
    dish('niangao', '炒年糕', DishCategory.STAPLE, 330, 8, 6, 66, 2, 620, ['日韩', '小吃'],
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
    dish('guandongzhu', '关东煮', DishCategory.STAPLE, 220, 14, 8, 24, 3, 880, ['日韩', '小吃'],
      [m('白萝卜', 80), m('鸡蛋', 1, '个'), m('豆腐', 50), m('魔芋', 50)]),
    dish('shousi', '寿司', DishCategory.STAPLE, 260, 10, 3, 50, 2, 520, ['日韩', '小吃'],
      [m('米饭', 120), m('海苔', 3), m('三文鱼', 40), m('黄瓜', 20), s('醋', 8, 'ml')]),
    dish('pisa', '披萨', DishCategory.STAPLE, 550, 22, 24, 60, 4, 980, ['西餐', '小吃'],
      [m('面饼', 120), m('芝士', 40), m('火腿', 30), s('番茄酱', 20)]),
    dish('hanbao', '汉堡', DishCategory.STAPLE, 540, 25, 26, 52, 3, 1020, ['西餐', '小吃'],
      [m('面包胚', 100), m('鸡腿肉', 80), m('生菜', 20), m('芝士', 15), s('沙拉酱', 15)]),
    dish('shutiao', '薯条', DishCategory.STAPLE, 350, 4, 18, 45, 3, 420, ['西餐', '小吃'],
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
    dish('basi digua', '拔丝地瓜', DishCategory.VEGETABLE, 380, 3, 12, 62, 3, 180, ['东北菜', '家常', '小吃'],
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
    dish('weizeng tang', '味噌汤', DishCategory.SOUP, 90, 6, 3, 10, 2, 680, ['日韩', '家常', '清淡'],
      [s('味噌', 20), m('豆腐', 80), m('海带', 20), m('葱', 10)]),
    dish('donggua xiapi tang', '冬瓜虾皮汤', DishCategory.SOUP, 90, 5, 3, 10, 1, 520, ['家常', '低脂'],
      [m('冬瓜', 200), m('虾皮', 8), s('姜', 5), s('盐', 2)]),
    dish('shanyao paigu tang', '山药排骨汤', DishCategory.SOUP, 370, 22, 20, 26, 3, 580, ['家常'],
      [m('排骨', 150), m('山药', 150), s('姜', 10), s('盐', 3)]),
    dish('bocai danhua tang', '菠菜蛋花汤', DishCategory.SOUP, 100, 6, 5, 7, 2, 460, ['家常', '低脂'],
      [m('菠菜', 150), m('鸡蛋', 1, '个'), s('盐', 2), s('香油', 3, 'ml')]),

    /* ===== v0.0.0.03 扩充：287 道日常菜品 / 6 个新菜系 ===== */
    dish('guobaorou', '锅包肉', DishCategory.MEAT, 860, 44, 47, 66, 0.4, 695, ['东北菜', '酸甜'],
      [m('猪里脊', 180), s('淀粉', 50), m('鸡蛋', 1, '个'), s('白糖', 20), s('醋', 20, 'ml'), s('生抽', 8, 'ml'), s('食用油', 30, 'ml'), s('葱', 5)]),
    dish('liurouduan', '溜肉段', DishCategory.MEAT, 625, 32, 35, 46, 1.1, 705, ['东北菜', '下饭'],
      [m('猪里脊', 150), s('淀粉', 40), m('青椒', 40), m('胡萝卜', 20), s('生抽', 10, 'ml'), s('醋', 8, 'ml'), s('白糖', 6), s('食用油', 25, 'ml')]),
    dish('zhurou_dun_fentiao', '猪肉炖粉条', DishCategory.MEAT, 985, 11, 64, 75, 1.3, 3120, ['东北菜'],
      [m('五花肉', 120), m('宽粉', 80), m('酸菜', 100), m('葱', 10), m('姜', 8), s('生抽', 12, 'ml'), s('盐', 3)]),
    dish('suancai_bairou', '酸菜白肉', DishCategory.MEAT, 765, 9, 53, 50, 2.6, 3020, ['东北菜'],
      [m('五花肉', 100), m('酸菜', 150), m('粉丝', 50), m('葱', 10), m('姜', 8), s('盐', 3)]),
    dish('xiaoji_dun_mogu', '小鸡炖蘑菇', DishCategory.MEAT, 545, 39, 20, 50, 3.1, 1990, ['东北菜'],
      [m('鸡肉', 200), m('香菇', 80), m('粉丝', 50), m('葱', 10), m('姜', 8), s('生抽', 12, 'ml'), s('盐', 3)]),
    dish('paigu_dun_doujiao', '排骨炖豆角', DishCategory.MEAT, 635, 36, 42, 29, 4.7, 1990, ['东北菜'],
      [m('排骨', 180), m('四季豆', 150), m('土豆', 100), m('姜', 8), s('生抽', 12, 'ml'), s('盐', 3)]),
    dish('shazhucai', '杀猪菜', DishCategory.MEAT, 815, 21, 54, 50, 2.4, 3075, ['东北菜'],
      [m('五花肉', 100), m('酸菜', 150), m('猪血', 100), m('粉丝', 50), m('葱', 10), s('盐', 3)]),
    dish('jiang_dagu', '酱大骨', DishCategory.MEAT, 770, 44, 58, 15, 0.8, 1790, ['东北菜'],
      [m('排骨', 250), s('生抽', 20, 'ml'), s('老抽', 8, 'ml'), s('冰糖', 10), m('八角', 2), m('姜', 10), s('黄酒', 10, 'ml')]),
    dish('dongbei_luandun', '东北乱炖', DishCategory.MEAT, 470, 25, 28, 30, 5, 1950, ['东北菜'],
      [m('排骨', 120), m('土豆', 100), m('茄子', 100), m('番茄', 80), m('青椒', 50), s('生抽', 12, 'ml'), s('盐', 3)]),
    dish('demoli_dunyu', '得莫利炖鱼', DishCategory.MEAT, 550, 55, 14, 52, 2.6, 2055, ['东北菜'],
      [m('鲤鱼', 250), m('豆腐', 100), m('粉丝', 50), m('白菜', 100), s('生抽', 12, 'ml'), m('姜', 8), s('盐', 3)]),
    dish('jianjiao_gandoufu', '尖椒干豆腐', DishCategory.VEGETABLE, 725, 67, 35, 33, 2.7, 1275, ['东北菜'],
      [m('豆腐皮', 150), m('青椒', 80), s('蒜', 5), s('生抽', 8, 'ml'), s('食用油', 10, 'ml'), s('盐', 2)]),
    dish('dongbei_dalapi', '东北大拉皮', DishCategory.VEGETABLE, 315, 7, 13, 44, 2.9, 660, ['东北菜', '凉菜'],
      [m('粉皮', 200), m('黄瓜', 80), m('胡萝卜', 30), m('豆芽', 50), s('蒜', 10), s('香醋', 15, 'ml'), s('生抽', 10, 'ml'), s('香油', 5, 'ml'), s('芝麻酱', 15)]),
    dish('dongbei_fanbao', '东北饭包', DishCategory.STAPLE, 430, 17, 7, 76, 4.6, 910, ['东北菜'],
      [m('米饭', 200), m('土豆', 100), m('鸡蛋', 1, '个'), m('生菜', 80), m('葱', 10), s('大酱', 20)]),
    dish('jiucai_hezi', '韭菜盒子', DishCategory.STAPLE, 605, 20, 16, 95, 3.8, 925, ['东北菜', '早餐', '面食'],
      [m('面粉', 100), m('韭菜', 100), m('鸡蛋', 1, '个'), m('粉丝', 20), s('食用油', 10, 'ml'), s('盐', 2)]),
    dish('nian_doubao', '粘豆包', DishCategory.STAPLE, 510, 10, 2, 114, 2.8, 15, ['东北菜', '早餐', '小吃'],
      [m('糯米粉', 100), m('红豆沙', 50), s('白糖', 10)]),
    dish('kao_lengmian', '烤冷面', DishCategory.OTHER, 700, 28, 19, 103, 3.3, 1320, ['东北菜', '小吃'],
      [m('冷面', 150), m('鸡蛋', 1, '个'), m('火腿肠', 50), m('香菜', 10), m('葱', 10), s('番茄酱', 10), s('白糖', 5), s('醋', 5, 'ml'), s('食用油', 8, 'ml')]),
    dish('malaban', '麻辣拌', DishCategory.OTHER, 720, 32, 26, 89, 8.6, 1090, ['东北菜', '小吃'],
      [m('土豆', 100), m('莲藕', 80), m('金针菇', 80), m('豆腐皮', 50), m('粉丝', 40), s('麻辣底料', 20), s('芝麻酱', 15), s('香醋', 10, 'ml'), s('白糖', 5)]),
    dish('xuemiao_dousha', '雪绵豆沙', DishCategory.OTHER, 765, 16, 29, 108, 4.2, 190, ['东北菜', '小吃'],
      [m('蛋清', 3, '个'), m('红豆沙', 100), s('淀粉', 30), s('白糖', 30), s('食用油', 30, 'ml')]),
    dish('yangrou_paomo', '羊肉泡馍', DishCategory.STAPLE, 560, 28, 17, 76, 2.8, 1650, ['西北菜', '面食'],
      [m('羊肉', 100), m('白吉馍', 100), m('粉丝', 30), m('香菜', 10), m('葱', 10), m('姜', 5), s('盐', 3)]),
    dish('qishan_saozimian', '岐山臊子面', DishCategory.STAPLE, 660, 39, 8, 108, 4.4, 730, ['西北菜', '面食'],
      [m('面条', 150), m('猪肉', 80), m('豆腐干', 50), m('胡萝卜', 30), m('木耳', 20), s('香醋', 15, 'ml'), s('生抽', 10, 'ml'), s('辣椒面', 5), m('葱', 10), m('姜', 5)]),
    dish('youpomian', '油泼面', DishCategory.STAPLE, 615, 17, 15, 104, 4.9, 755, ['西北菜', '面食'],
      [m('面条', 150), m('豆芽', 50), m('绿叶青菜', 50), m('葱', 10), m('蒜', 10), s('辣椒面', 8), s('生抽', 12, 'ml'), s('香醋', 10, 'ml'), s('食用油', 15, 'ml')]),
    dish('lanzhou_niuroulamian', '兰州牛肉面', DishCategory.STAPLE, 550, 29, 4, 97, 2.4, 1260, ['西北菜', '面食'],
      [m('面条', 150), m('牛肉', 80), m('白萝卜', 50), m('香菜', 10), m('葱', 10), m('姜', 5), s('盐', 3)]),
    dish('yangrouchuan', '羊肉串', DishCategory.MEAT, 380, 30, 27, 7, 2.5, 1275, ['西北菜', '小吃'],
      [m('羊肉', 150), s('孜然', 6), s('辣椒面', 5), s('盐', 3), s('食用油', 5, 'ml')]),
    dish('kao_yangpai', '烤羊排', DishCategory.MEAT, 560, 50, 36, 10, 3.1, 1740, ['西北菜'],
      [m('羊肉', 250), s('孜然', 8), s('辣椒面', 5), s('盐', 4), s('黄酒', 10, 'ml'), m('姜', 8)]),
    dish('dapanji', '新疆大盘鸡', DishCategory.MEAT, 770, 56, 40, 48, 8.4, 1260, ['西北菜'],
      [m('鸡腿', 300), m('土豆', 150), m('青椒', 80), m('洋葱', 50), m('干辣椒', 10), s('番茄酱', 20), s('生抽', 15, 'ml'), m('姜', 8), m('大蒜', 10)]),
    dish('shouzhua_fan', '新疆手抓饭', DishCategory.STAPLE, 920, 33, 30, 134, 4, 1315, ['西北菜'],
      [m('大米', 150), m('羊肉', 100), m('胡萝卜', 100), m('洋葱', 50), s('食用油', 15, 'ml'), s('盐', 3), s('孜然', 5)]),
    dish('xinjiang_chaomifen', '新疆炒米粉', DishCategory.STAPLE, 510, 24, 19, 62, 3.4, 1200, ['西北菜', '小吃'],
      [m('米线', 200), m('牛肉', 80), m('芹菜', 60), s('豆瓣酱', 15), s('番茄酱', 15), m('干辣椒', 5), s('食用油', 15, 'ml')]),
    dish('kao_nang', '烤馕', DishCategory.STAPLE, 460, 13, 11, 76, 2.8, 785, ['西北菜', '面食'],
      [m('面粉', 100), s('酵母', 2), s('盐', 2), s('食用油', 8, 'ml'), m('芝麻', 5)]),
    dish('kao_baozi', '烤包子', DishCategory.STAPLE, 555, 28, 13, 81, 3.8, 840, ['西北菜', '早餐'],
      [m('面粉', 100), m('羊肉', 80), m('洋葱', 50), s('孜然', 4), s('盐', 2)]),
    dish('niurou_huimian', '牛肉烩面', DishCategory.STAPLE, 840, 51, 13, 127, 2.7, 1240, ['西北菜', '面食'],
      [m('面条', 150), m('牛肉', 80), m('粉丝', 30), m('豆腐皮', 50), m('香菜', 10), m('葱', 10), s('盐', 3)]),
    dish('hulatang', '胡辣汤', DishCategory.SOUP, 495, 32, 16, 53, 4.1, 1700, ['西北菜', '早餐'],
      [m('面粉', 20), m('牛肉', 50), m('木耳', 20), m('豆腐皮', 30), m('花生', 20), m('粉丝', 30), s('香醋', 10, 'ml'), s('生抽', 8, 'ml'), s('黑胡椒', 3), s('盐', 3)]),
    dish('yangrou_tang', '羊肉汤', DishCategory.SOUP, 245, 21, 14, 11, 2, 1340, ['西北菜'],
      [m('羊肉', 100), m('白萝卜', 150), m('香菜', 10), m('葱', 10), m('姜', 8), s('盐', 3)]),
    dish('liangpi', '凉皮', DishCategory.VEGETABLE, 530, 14, 16, 83, 3.3, 1410, ['西北菜', '凉菜', '小吃'],
      [m('面粉', 100), m('黄瓜', 80), m('豆芽', 60), m('蒜', 10), s('辣椒油', 15, 'ml'), s('香醋', 15, 'ml'), s('生抽', 10, 'ml'), s('盐', 2)]),
    dish('zenggao', '甑糕', DishCategory.STAPLE, 680, 17, 2, 156, 4.8, 5, ['西北菜', '小吃'],
      [m('糯米', 120), m('红枣', 50), m('红豆', 30), s('白糖', 10)]),
    dish('dapanji_banmian', '大盘鸡拌面', DishCategory.STAPLE, 825, 41, 21, 118, 6.4, 940, ['西北菜', '面食'],
      [m('面条', 150), m('鸡腿', 150), m('土豆', 80), m('青椒', 50), m('洋葱', 40), m('干辣椒', 6), s('番茄酱', 15), s('生抽', 12, 'ml')]),
    dish('guoqiao_mixian', '过桥米线', DishCategory.STAPLE, 540, 40, 17, 57, 1.9, 2485, ['云贵菜', '面食'],
      [m('米线', 200), m('鸡肉', 80), m('猪里脊', 50), m('豆芽', 50), m('韭菜', 30), s('鸡汤', 300, 'ml'), s('盐', 3), m('葱', 10)]),
    dish('xiaoguo_mixian', '小锅米线', DishCategory.STAPLE, 475, 22, 17, 59, 2.7, 2645, ['云贵菜', '面食'],
      [m('米线', 200), m('肉末', 80), m('酸菜', 50), m('番茄', 80), m('韭菜', 20), s('豆瓣酱', 10), s('生抽', 10, 'ml'), s('盐', 2)]),
    dish('douhua_mixian', '豆花米线', DishCategory.STAPLE, 635, 28, 32, 59, 3.2, 645, ['云贵菜', '面食'],
      [m('米线', 200), m('嫩豆腐', 150), m('肉末', 50), m('花生', 20), m('葱', 10), s('生抽', 10, 'ml'), s('辣椒油', 10, 'ml')]),
    dish('qiguoji', '汽锅鸡', DishCategory.SOUP, 460, 47, 25, 8, 2.1, 1325, ['云贵菜'],
      [m('鸡肉', 250), m('香菇', 50), m('姜', 10), m('葱', 10), s('盐', 3), m('枸杞', 5)]),
    dish('suantang_yu', '酸汤鱼', DishCategory.MEAT, 420, 55, 16, 17, 4.1, 2525, ['云贵菜'],
      [m('草鱼', 300), m('番茄', 150), m('酸菜', 80), m('豆芽', 100), m('姜', 10), m('大蒜', 10), m('泡椒', 20), s('盐', 3)]),
    dish('suantang_feiniu', '酸汤肥牛', DishCategory.MEAT, 455, 33, 31, 16, 5.1, 1540, ['云贵菜'],
      [m('肥牛', 150), m('金针菇', 100), m('豆芽', 100), m('泡椒', 20), m('番茄', 100), s('香醋', 10, 'ml'), s('盐', 3)]),
    dish('boluo_fan', '菠萝饭', DishCategory.STAPLE, 530, 26, 17, 75, 3.6, 960, ['云贵菜'],
      [m('米饭', 200), m('菠萝', 100), m('虾仁', 50), m('鸡蛋', 1, '个'), m('青豆', 30), m('胡萝卜', 30), s('食用油', 10, 'ml'), s('盐', 2)]),
    dish('ningmeng_shousiji', '柠檬手撕鸡', DishCategory.MEAT, 255, 31, 8, 15, 0.8, 775, ['云贵菜', '凉菜', '低脂'],
      [m('鸡胸肉', 150), m('柠檬', 30), m('小米辣', 10), m('香菜', 10), m('大蒜', 10), s('鱼露', 10, 'ml'), s('白糖', 5)]),
    dish('laonai_yangyu', '老奶洋芋', DishCategory.VEGETABLE, 325, 6, 14, 45, 6.4, 1185, ['云贵菜'],
      [m('土豆', 250), m('葱', 10), s('食用油', 15, 'ml'), s('盐', 3), s('辣椒面', 3)]),
    dish('yangyuba', '洋芋粑', DishCategory.OTHER, 385, 7, 15, 57, 5.2, 795, ['云贵菜', '小吃'],
      [m('土豆', 200), m('面粉', 30), m('葱', 10), s('盐', 2), s('食用油', 15, 'ml')]),
    dish('huaxi_niuroufen', '花溪牛肉粉', DishCategory.STAPLE, 415, 21, 13, 53, 1.3, 1600, ['云贵菜', '面食'],
      [m('米线', 200), m('牛肉', 80), m('香菜', 10), m('葱', 10), m('酸菜', 30), s('辣椒油', 10, 'ml'), s('盐', 3)]),
    dish('changwang_mian', '肠旺面', DishCategory.STAPLE, 770, 29, 30, 96, 2.2, 740, ['云贵菜', '面食'],
      [m('面条', 150), m('猪大肠', 80), m('猪血', 80), m('豆芽', 50), s('辣椒油', 15, 'ml'), m('葱', 10), s('生抽', 10, 'ml')]),
    dish('siwawa', '丝娃娃', DishCategory.OTHER, 455, 9, 10, 84, 2.3, 1040, ['云贵菜', '小吃'],
      [m('春卷皮', 100), m('豆芽', 50), m('黄瓜', 50), m('胡萝卜', 30), m('海带', 30), s('香醋', 15, 'ml'), s('辣椒油', 10, 'ml'), s('生抽', 10, 'ml')]),
    dish('zheergen_chao_larou', '折耳根炒腊肉', DishCategory.MEAT, 760, 17, 65, 21, 5.3, 940, ['云贵菜'],
      [m('腊肉', 120), m('折耳根', 100), m('蒜苗', 50), m('干辣椒', 5), s('食用油', 8, 'ml')]),
    dish('doumi_huoguo', '豆米火锅', DishCategory.SOUP, 915, 28, 54, 75, 10.7, 1310, ['云贵菜'],
      [m('芸豆', 80), m('五花肉', 100), m('土豆', 100), m('白菜', 150), m('葱', 10), m('姜', 5), s('盐', 3)]),
    dish('maoxuewang', '毛血旺', DishCategory.MEAT, 660, 47, 41, 26, 5.8, 2220, ['川菜', '下饭'],
      [m('鸭血', 150), m('午餐肉', 80), m('牛肚', 100), m('豆芽', 100), s('麻辣底料', 25), m('干辣椒', 10), m('花椒', 5), m('大蒜', 10), s('食用油', 15, 'ml')]),
    dish('shuizhu_yu', '水煮鱼', DishCategory.MEAT, 725, 57, 46, 22, 8.4, 1400, ['川菜', '下饭'],
      [m('草鱼', 300), m('豆芽', 150), m('干辣椒', 15), m('花椒', 8), s('麻辣底料', 25), s('食用油', 20, 'ml'), m('姜', 8)]),
    dish('maocai', '冒菜', DishCategory.MEAT, 740, 52, 37, 47, 7, 1545, ['川菜', '小吃'],
      [m('牛肉', 80), m('午餐肉', 50), m('土豆', 80), m('莲藕', 50), m('豆腐皮', 50), m('金针菇', 80), s('麻辣底料', 20), s('芝麻酱', 15)]),
    dish('boboji', '钵钵鸡', DishCategory.MEAT, 730, 52, 45, 28, 3.6, 705, ['川菜', '凉菜', '小吃'],
      [m('鸡肉', 150), m('莲藕', 50), m('木耳', 30), m('豆腐皮', 50), s('辣椒油', 20, 'ml'), s('花椒粉', 3), s('生抽', 10, 'ml'), s('白糖', 5), m('芝麻', 5)]),
    dish('suanlafen', '酸辣粉', DishCategory.STAPLE, 765, 8, 23, 133, 4.9, 645, ['川菜', '小吃', '面食'],
      [m('粉丝', 150), m('花生', 20), m('豆芽', 50), m('香菜', 10), m('葱', 10), s('辣椒油', 15, 'ml'), s('香醋', 15, 'ml'), s('生抽', 10, 'ml')]),
    dish('chongqing_xiaomian', '重庆小面', DishCategory.STAPLE, 705, 20, 24, 102, 4.7, 615, ['川菜', '面食'],
      [m('面条', 150), m('绿叶青菜', 50), m('花生', 20), m('葱', 10), m('大蒜', 10), s('辣椒油', 15, 'ml'), s('花椒粉', 3), s('生抽', 10, 'ml')]),
    dish('hongyou_chaoshou', '红油抄手', DishCategory.STAPLE, 560, 26, 20, 68, 1.2, 945, ['川菜', '小吃'],
      [m('馄饨皮', 100), m('猪肉', 80), m('葱', 10), s('辣椒油', 15, 'ml'), s('生抽', 10, 'ml'), s('香醋', 8, 'ml'), m('大蒜', 5), s('白糖', 3)]),
    dish('zhong_shuijiao', '钟水饺', DishCategory.STAPLE, 545, 25, 20, 67, 1.6, 630, ['川菜', '小吃'],
      [m('饺子皮', 100), m('猪肉', 80), s('辣椒油', 15, 'ml'), s('生抽', 10, 'ml'), s('白糖', 8), m('大蒜', 5)]),
    dish('ganbian_feichang', '干煸肥肠', DishCategory.MEAT, 530, 15, 48, 13, 4.8, 1425, ['川菜', '下饭'],
      [m('猪大肠', 180), m('干辣椒', 10), m('花椒', 5), m('蒜苗', 50), m('姜', 8), s('食用油', 15, 'ml'), s('盐', 3)]),
    dish('ganguo_paigu', '干锅排骨', DishCategory.MEAT, 940, 40, 67, 45, 8.5, 1075, ['川菜', '下饭'],
      [m('排骨', 200), m('莲藕', 100), m('土豆', 100), m('干辣椒', 10), m('花椒', 5), s('豆瓣酱', 15), s('食用油', 20, 'ml')]),
    dish('ganguo_xia', '干锅虾', DishCategory.MEAT, 550, 43, 22, 47, 7.6, 1325, ['川菜', '下饭'],
      [m('大虾', 200), m('土豆', 100), m('莲藕', 80), m('芹菜', 50), m('干辣椒', 10), s('豆瓣酱', 15), s('食用油', 20, 'ml')]),
    dish('yuer_shaoji', '芋儿鸡', DishCategory.MEAT, 750, 51, 40, 44, 3, 1360, ['川菜'],
      [m('鸡肉', 250), m('芋头', 200), m('泡椒', 20), s('豆瓣酱', 15), m('姜', 8), m('大蒜', 10), s('食用油', 15, 'ml')]),
    dish('douhua_yu', '豆花鱼', DishCategory.MEAT, 725, 66, 44, 18, 5.1, 1160, ['川菜'],
      [m('草鱼', 300), m('嫩豆腐', 200), m('豆芽', 100), m('干辣椒', 10), s('麻辣底料', 20), s('食用油', 15, 'ml')]),
    dish('suanni_bairou', '蒜泥白肉', DishCategory.MEAT, 855, 10, 77, 16, 0.7, 750, ['川菜', '凉菜'],
      [m('五花肉', 110), m('黄瓜', 100), m('大蒜', 15), s('辣椒油', 15, 'ml'), s('生抽', 12, 'ml'), s('白糖', 5), s('香油', 5, 'ml')]),
    dish('koushui_ji', '口水鸡', DishCategory.MEAT, 635, 39, 46, 14, 2.6, 835, ['川菜', '凉菜'],
      [m('鸡肉', 180), m('花生', 20), s('辣椒油', 20, 'ml'), s('花椒粉', 3), s('生抽', 12, 'ml'), s('香醋', 10, 'ml'), s('白糖', 5), m('葱', 10), m('大蒜', 8)]),
    dish('fuqi_feipian', '夫妻肺片', DishCategory.MEAT, 530, 41, 36, 8, 3.2, 1390, ['川菜', '凉菜'],
      [m('卤牛肉', 80), m('牛肚', 80), m('花生', 20), s('辣椒油', 20, 'ml'), s('花椒粉', 3), s('生抽', 12, 'ml'), m('香菜', 10), m('芝麻', 5)]),
    dish('bingfen', '红糖冰粉', DishCategory.OTHER, 250, 4, 7, 43, 1.7, 10, ['川菜', '小吃'],
      [m('冰粉', 10), s('红糖', 25), m('花生', 15), m('葡萄干', 10)]),
    dish('hongtang_ciba', '红糖糍粑', DishCategory.OTHER, 765, 11, 15, 146, 1.2, 10, ['川菜', '小吃'],
      [m('糯米粉', 150), s('红糖', 30), s('食用油', 15, 'ml')]),
    dish('yuxiang_doufu', '鱼香豆腐', DishCategory.VEGETABLE, 475, 27, 31, 24, 2.1, 1575, ['川菜', '下饭'],
      [m('嫩豆腐', 250), m('肉末', 50), m('木耳', 20), m('胡萝卜', 30), s('豆瓣酱', 15), s('香醋', 10, 'ml'), s('白糖', 8), s('生抽', 10, 'ml'), s('食用油', 15, 'ml')]),
    dish('ganbian_sijidou', '干煸四季豆', DishCategory.VEGETABLE, 335, 14, 23, 23, 6.5, 625, ['川菜', '下饭'],
      [m('四季豆', 250), m('肉末', 40), m('干辣椒', 8), m('花椒', 3), s('生抽', 10, 'ml'), s('食用油', 15, 'ml')]),
    dish('kouwei_xia', '口味虾', DishCategory.MEAT, 550, 61, 23, 22, 5.9, 1480, ['湘菜'],
      [m('小龙虾', 300), m('干辣椒', 15), m('花椒', 5), s('豆瓣酱', 15), m('姜', 10), m('大蒜', 15), s('食用油', 20, 'ml')]),
    dish('xiangla_xie', '香辣蟹', DishCategory.MEAT, 565, 56, 28, 23, 5.1, 1685, ['湘菜'],
      [m('螃蟹', 300), m('干辣椒', 12), m('花椒', 5), s('豆瓣酱', 15), m('姜', 10), m('大蒜', 10), s('食用油', 20, 'ml')]),
    dish('lawei_hezheng', '腊味合蒸', DishCategory.MEAT, 780, 23, 67, 17, 1.5, 1990, ['湘菜'],
      [m('腊肉', 80), m('腊肠', 60), m('姜', 5), m('干辣椒', 5), s('白糖', 3)]),
    dish('luogan_chao_larou', '萝卜干炒腊肉', DishCategory.MEAT, 770, 17, 67, 21, 4.7, 2120, ['湘菜'],
      [m('腊肉', 120), m('萝卜干', 80), m('蒜苗', 50), m('干辣椒', 5), s('食用油', 10, 'ml')]),
    dish('suandoujiao_roumo', '酸豆角肉末', DishCategory.MEAT, 415, 21, 29, 15, 3.9, 2235, ['湘菜', '下饭'],
      [m('酸豆角', 120), m('肉末', 100), m('小米辣', 10), m('大蒜', 8), s('食用油', 10, 'ml')]),
    dish('leijiao_pidan', '擂辣椒皮蛋', DishCategory.VEGETABLE, 265, 16, 15, 16, 2.2, 1305, ['湘菜', '凉菜'],
      [m('青椒', 150), m('皮蛋', 2, '个'), m('大蒜', 10), s('生抽', 10, 'ml'), s('香醋', 8, 'ml'), s('香油', 5, 'ml')]),
    dish('duojiao_jinzhengu', '剁椒金针菇', DishCategory.VEGETABLE, 160, 6, 8, 19, 5.9, 1670, ['湘菜', '低脂'],
      [m('金针菇', 200), s('剁椒', 30), m('大蒜', 10), m('葱', 10), s('食用油', 8, 'ml'), s('生抽', 8, 'ml')]),
    dish('duojiao_zheng_paigu', '剁椒蒸排骨', DishCategory.MEAT, 590, 35, 46, 8, 0.7, 1790, ['湘菜'],
      [m('排骨', 200), s('剁椒', 30), m('大蒜', 10), m('姜', 5), m('葱', 10), s('生抽', 8, 'ml')]),
    dish('ganguo_chashugu', '干锅茶树菇', DishCategory.VEGETABLE, 855, 26, 59, 50, 15.2, 645, ['湘菜'],
      [m('茶树菇', 80), m('五花肉', 80), m('青椒', 50), m('干辣椒', 8), s('豆瓣酱', 10), s('食用油', 15, 'ml')]),
    dish('waipo_cai_chaodan', '外婆菜炒蛋', DishCategory.VEGETABLE, 380, 18, 27, 17, 4.3, 2645, ['湘菜', '下饭'],
      [m('外婆菜', 100), m('鸡蛋', 2, '个'), m('小米辣', 10), m('葱', 10), s('食用油', 10, 'ml')]),
    dish('paojiao_niurou', '泡椒牛肉', DishCategory.MEAT, 360, 32, 20, 12, 1.8, 1395, ['湘菜'],
      [m('牛肉', 150), m('泡椒', 50), m('芹菜', 80), m('姜', 8), m('大蒜', 8), s('生抽', 10, 'ml'), s('食用油', 15, 'ml')]),
    dish('changde_niuroufen', '常德牛肉粉', DishCategory.STAPLE, 480, 25, 18, 53, 1, 1830, ['湘菜', '面食'],
      [m('米线', 200), m('牛肉', 100), m('香菜', 10), m('葱', 10), s('辣椒油', 15, 'ml'), s('生抽', 10, 'ml'), s('盐', 3)]),
    dish('pijiu_ya', '啤酒鸭', DishCategory.MEAT, 985, 52, 72, 16, 2.7, 1715, ['湘菜'],
      [m('鸭肉', 300), s('啤酒', 200, 'ml'), m('姜', 10), m('干辣椒', 8), s('生抽', 15, 'ml'), s('豆瓣酱', 10), s('食用油', 15, 'ml')]),
    dish('tangyou_baba', '糖油粑粑', DishCategory.OTHER, 690, 9, 15, 131, 1, 10, ['湘菜', '小吃'],
      [m('糯米粉', 120), s('红糖', 30), s('蜂蜜', 10), s('食用油', 15, 'ml')]),
    dish('chiyou_ji', '豉油鸡', DishCategory.MEAT, 600, 56, 30, 21, 0.4, 2390, ['粤菜'],
      [m('鸡肉', 300), s('生抽', 30, 'ml'), s('老抽', 8, 'ml'), s('冰糖', 15), m('姜', 10), m('葱', 10), s('黄酒', 10, 'ml')]),
    dish('yanju_ji', '盐焗鸡', DishCategory.MEAT, 515, 54, 30, 2, 0.4, 2135, ['粤菜'],
      [m('鸡肉', 300), m('姜', 10), m('葱', 10), s('盐', 5), s('黄酒', 10, 'ml')]),
    dish('cuipi_shaorou', '脆皮烧肉', DishCategory.MEAT, 860, 11, 80, 4, 0.4, 1630, ['粤菜'],
      [m('五花肉', 150), s('盐', 4), s('五香粉', 2)]),
    dish('baizhuo_caixin', '白灼菜心', DishCategory.VEGETABLE, 125, 5, 8, 9, 3.1, 675, ['粤菜', '低脂'],
      [m('菜心', 250), s('生抽', 10, 'ml'), s('食用油', 8, 'ml'), m('姜', 5)]),
    dish('haoyou_shengcai', '蚝油生菜', DishCategory.VEGETABLE, 135, 4, 8, 14, 3.4, 785, ['粤菜', '低脂'],
      [m('生菜', 250), s('蚝油', 15), m('大蒜', 10), s('食用油', 8, 'ml')]),
    dish('qingzheng_duobaoyu', '清蒸多宝鱼', DishCategory.MEAT, 415, 61, 16, 3, 0.4, 1200, ['粤菜', '高蛋白', '低脂'],
      [m('多宝鱼', 300), m('葱', 10), m('姜', 10), s('蒸鱼豉油', 15, 'ml'), s('食用油', 8, 'ml')]),
    dish('qingzheng_shibanyu', '清蒸石斑鱼', DishCategory.MEAT, 435, 60, 19, 3, 0.4, 1140, ['粤菜', '高蛋白', '低脂'],
      [m('石斑鱼', 300), m('葱', 10), m('姜', 10), s('蒸鱼豉油', 15, 'ml'), s('食用油', 8, 'ml')]),
    dish('suanrong_zheng_shanbei', '蒜蓉蒸扇贝', DishCategory.MEAT, 395, 35, 11, 40, 0.7, 1600, ['粤菜'],
      [m('扇贝', 300), m('大蒜', 20), m('粉丝', 30), s('生抽', 10, 'ml'), s('食用油', 10, 'ml'), m('葱', 5)]),
    dish('jiangcong_chao_xie', '姜葱炒蟹', DishCategory.MEAT, 475, 54, 22, 16, 0.8, 1360, ['粤菜'],
      [m('螃蟹', 300), m('姜', 15), m('葱', 30), s('黄酒', 10, 'ml'), s('生抽', 10, 'ml'), s('食用油', 15, 'ml'), s('淀粉', 5)]),
    dish('ganchao_niuhe', '干炒牛河', DishCategory.STAPLE, 555, 28, 18, 70, 2.5, 1255, ['粤菜', '面食'],
      [m('河粉', 250), m('牛肉', 100), m('豆芽', 80), m('葱', 20), s('生抽', 15, 'ml'), s('老抽', 5, 'ml'), s('食用油', 15, 'ml')]),
    dish('baozaifan', '腊味煲仔饭', DishCategory.STAPLE, 910, 32, 51, 80, 1.4, 2525, ['粤菜'],
      [m('米饭', 250), m('腊肠', 80), m('绿叶青菜', 60), m('鸡蛋', 1, '个'), s('生抽', 10, 'ml'), s('食用油', 8, 'ml')]),
    dish('huadan_niuroufan', '滑蛋牛肉饭', DishCategory.STAPLE, 665, 40, 23, 72, 0.9, 785, ['粤菜'],
      [m('米饭', 250), m('牛肉', 100), m('鸡蛋', 2, '个'), m('葱', 10), s('生抽', 10, 'ml'), s('淀粉', 5), s('食用油', 10, 'ml')]),
    dish('yuntun_mian', '云吞面', DishCategory.STAPLE, 815, 43, 7, 144, 2.8, 2110, ['粤菜', '面食'],
      [m('面条', 150), m('馄饨皮', 80), m('猪肉', 80), m('虾仁', 30), m('绿叶青菜', 50), s('生抽', 10, 'ml'), s('盐', 3)]),
    dish('niunan_mian', '牛腩面', DishCategory.STAPLE, 830, 40, 30, 96, 2.8, 2000, ['粤菜', '面食'],
      [m('面条', 150), m('牛腩', 150), m('绿叶青菜', 50), s('生抽', 12, 'ml'), m('八角', 2), m('姜', 8), s('盐', 3)]),
    dish('zhudu_ji', '猪肚鸡', DishCategory.SOUP, 530, 60, 28, 7, 1.4, 1405, ['粤菜', '高蛋白'],
      [m('鸡肉', 200), m('猪肚', 150), m('姜', 10), s('白胡椒', 3), s('盐', 3), m('枸杞', 5)]),
    dish('yezi_ji', '椰子鸡', DishCategory.SOUP, 785, 49, 61, 13, 3.8, 1345, ['粤菜', '清淡'],
      [m('鸡肉', 250), m('椰浆', 150, 'ml'), m('姜', 10), m('枸杞', 5), s('盐', 3)]),
    dish('pidan_shourou_zhou', '皮蛋瘦肉粥', DishCategory.STAPLE, 370, 21, 9, 51, 0.7, 1165, ['粤菜', '早餐', '清淡'],
      [m('大米', 60), m('皮蛋', 1, '个'), m('猪肉', 50), m('姜', 5), m('葱', 10), s('盐', 2)]),
    dish('jidi_zhou', '及第粥', DishCategory.STAPLE, 405, 32, 8, 52, 0.7, 885, ['粤菜', '早餐'],
      [m('大米', 60), m('猪肝', 50), m('猪肚', 50), m('猪肉', 50), m('姜', 5), m('葱', 10), s('盐', 2)]),
    dish('tingzai_zhou', '艇仔粥', DishCategory.STAPLE, 510, 26, 16, 66, 2.2, 1035, ['粤菜', '早餐'],
      [m('大米', 60), m('草鱼', 60), m('虾仁', 30), m('花生', 15), m('油条', 30), m('葱', 10), s('盐', 2)]),
    dish('xiajiao', '虾饺', DishCategory.STAPLE, 375, 32, 6, 49, 1.7, 965, ['粤菜', '早餐', '小吃'],
      [m('饺子皮', 80), m('虾仁', 100), m('猪肉', 30), m('笋', 30), s('盐', 2), s('香油', 3, 'ml')]),
    dish('chashao_bao', '叉烧包', DishCategory.STAPLE, 550, 29, 7, 92, 2.1, 550, ['粤菜', '早餐'],
      [m('面粉', 100), m('猪肉', 80), s('叉烧酱', 20), s('白糖', 8), s('酵母', 2)]),
    dish('naihuang_bao', '奶黄包', DishCategory.STAPLE, 630, 20, 18, 97, 2.1, 105, ['粤菜', '早餐'],
      [m('面粉', 100), m('鸡蛋', 1, '个'), m('牛奶', 50, 'ml'), s('白糖', 20), s('黄油', 10), s('酵母', 2)]),
    dish('boluo_bao', '菠萝包', DishCategory.STAPLE, 800, 22, 27, 116, 2.5, 100, ['粤菜', '早餐', '小吃'],
      [m('面粉', 120), m('鸡蛋', 1, '个'), s('黄油', 20), s('白糖', 25), m('牛奶', 30, 'ml'), s('酵母', 2)]),
    dish('putao_danta', '葡式蛋挞', DishCategory.OTHER, 655, 14, 44, 52, 1, 415, ['粤菜', '小吃'],
      [m('蛋挞皮', 100), m('鸡蛋', 1, '个'), m('淡奶油', 50, 'ml'), m('牛奶', 50, 'ml'), s('白糖', 15)]),
    dish('shuangpinai', '双皮奶', DishCategory.OTHER, 210, 13, 7, 25, 0, 195, ['粤菜', '小吃'],
      [m('牛奶', 200, 'ml'), m('蛋清', 2, '个'), s('白糖', 15)]),
    dish('jiangzhuangnai', '姜撞奶', DishCategory.OTHER, 175, 6, 7, 27, 0.5, 95, ['粤菜', '小吃'],
      [m('牛奶', 200, 'ml'), m('姜', 20), s('白糖', 15)]),
    dish('yangzhi_ganlu', '杨枝甘露', DishCategory.OTHER, 470, 6, 27, 58, 4.1, 55, ['粤菜', '小吃'],
      [m('芒果', 150), m('西米', 30), m('椰浆', 100, 'ml'), m('牛奶', 80, 'ml'), s('白糖', 10)]),
    dish('jiuzhuan_dachang', '九转大肠', DishCategory.MEAT, 685, 18, 61, 19, 0.7, 950, ['鲁菜'],
      [m('猪大肠', 250), s('白糖', 15), s('香醋', 12, 'ml'), s('生抽', 10, 'ml'), s('黄酒', 10, 'ml'), m('姜', 8), m('八角', 2), s('食用油', 15, 'ml')]),
    dish('tanzirou', '坛子肉', DishCategory.MEAT, 955, 31, 75, 23, 1.2, 1400, ['鲁菜'],
      [m('五花肉', 120), m('鸡蛋', 2, '个'), m('豆腐干', 50), s('生抽', 15, 'ml'), s('老抽', 5, 'ml'), s('冰糖', 10), m('八角', 2), m('姜', 8)]),
    dish('zha_ouhe', '炸藕盒', DishCategory.MEAT, 745, 36, 35, 73, 5.3, 1000, ['鲁菜', '小吃'],
      [m('莲藕', 200), m('猪肉', 100), m('面粉', 50), m('鸡蛋', 1, '个'), s('盐', 2), s('食用油', 25, 'ml')]),
    dish('bayu_shuijiao', '鲅鱼饺子', DishCategory.STAPLE, 600, 40, 10, 84, 3.1, 915, ['鲁菜', '面食'],
      [m('面粉', 110), m('鲅鱼', 100), m('韭菜', 50), m('猪肉', 30), m('姜', 5), s('盐', 2), s('香油', 3, 'ml')]),
    dish('ganzha_liji', '干炸里脊', DishCategory.MEAT, 650, 37, 40, 36, 0.7, 940, ['鲁菜'],
      [m('猪里脊', 150), s('淀粉', 40), m('鸡蛋', 1, '个'), s('盐', 2), s('花椒粉', 2), s('食用油', 25, 'ml')]),
    dish('tangcu_liji', '糖醋里脊', DishCategory.MEAT, 750, 39, 40, 60, 0.5, 435, ['鲁菜', '酸甜'],
      [m('猪里脊', 150), s('淀粉', 40), m('鸡蛋', 1, '个'), s('番茄酱', 25), s('白糖', 20), s('香醋', 15, 'ml'), s('食用油', 25, 'ml')]),
    dish('culiu_baicai', '醋溜白菜', DishCategory.VEGETABLE, 175, 5, 10, 20, 4.4, 645, ['鲁菜', '低脂'],
      [m('白菜', 250), m('干辣椒', 5), s('香醋', 15, 'ml'), s('生抽', 8, 'ml'), s('白糖', 5), s('食用油', 10, 'ml')]),
    dish('naitang_jiyu', '奶汤鲫鱼', DishCategory.SOUP, 360, 43, 19, 2, 0.3, 1295, ['鲁菜'],
      [m('鲫鱼', 250), m('姜', 8), m('葱', 10), s('盐', 3), s('食用油', 10, 'ml')]),
    dish('yuanbao_liji', '芫爆里脊', DishCategory.MEAT, 360, 32, 23, 7, 0.8, 595, ['鲁菜'],
      [m('猪里脊', 150), m('香菜', 50), m('葱', 10), m('蒜', 5), s('香醋', 8, 'ml'), s('生抽', 8, 'ml'), s('食用油', 12, 'ml')]),
    dish('mogu_shao_baicai', '香菇烧白菜', DishCategory.VEGETABLE, 155, 6, 8, 18, 5, 1395, ['鲁菜'],
      [m('香菇', 80), m('白菜', 250), s('蚝油', 10), s('食用油', 8, 'ml'), s('盐', 2)]),
    dish('yanshui_ya', '盐水鸭', DishCategory.MEAT, 740, 49, 57, 4, 1, 2195, ['苏菜'],
      [m('鸭肉', 300), s('盐', 5), m('花椒', 3), m('姜', 10), m('葱', 10), s('黄酒', 10, 'ml')]),
    dish('yaxue_fensi_tang', '鸭血粉丝汤', DishCategory.SOUP, 565, 41, 9, 79, 2.3, 1375, ['苏菜'],
      [m('鸭血', 150), m('粉丝', 80), m('豆腐皮', 50), m('香菜', 10), m('葱', 10), s('盐', 3), s('白胡椒', 2)]),
    dish('xiefen_shizitou', '蟹粉狮子头', DishCategory.MEAT, 435, 58, 15, 15, 0.3, 1545, ['苏菜'],
      [m('猪肉', 200), m('螃蟹', 100), m('姜', 5), m('葱', 10), s('淀粉', 10), s('盐', 3), s('黄酒', 8, 'ml')]),
    dish('xiehuang_doufu', '蟹黄豆腐', DishCategory.VEGETABLE, 345, 33, 16, 18, 1.1, 1060, ['苏菜'],
      [m('嫩豆腐', 250), m('螃蟹', 100), m('姜', 5), m('葱', 10), s('淀粉', 8), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('xiangyou_shanhu', '响油鳝糊', DishCategory.MEAT, 325, 38, 12, 17, 0.3, 855, ['苏菜'],
      [m('鳝鱼', 200), m('大蒜', 15), m('葱', 10), s('生抽', 12, 'ml'), s('白糖', 8), s('香醋', 8, 'ml'), s('食用油', 10, 'ml')]),
    dish('wuxi_paigu', '无锡排骨', DishCategory.MEAT, 805, 43, 58, 25, 0.7, 1340, ['苏菜', '酸甜'],
      [m('排骨', 250), s('生抽', 15, 'ml'), s('老抽', 5, 'ml'), s('冰糖', 20), s('黄酒', 10, 'ml'), m('八角', 2), m('姜', 8), s('香醋', 8, 'ml')]),
    dish('yangchun_mian', '阳春面', DishCategory.STAPLE, 520, 14, 9, 95, 2.2, 725, ['苏菜', '面食', '清淡'],
      [m('面条', 150), m('葱', 15), s('生抽', 12, 'ml'), s('猪油', 8), m('绿叶青菜', 50)]),
    dish('xuecai_rousi', '雪菜肉丝', DishCategory.MEAT, 265, 23, 16, 9, 1.6, 1860, ['苏菜'],
      [m('猪肉', 100), m('雪菜', 100), m('小米辣', 5), s('食用油', 10, 'ml'), s('白糖', 3)]),
    dish('luzhi_doufugan', '卤汁豆腐干', DishCategory.VEGETABLE, 335, 33, 8, 37, 2.5, 1325, ['苏菜'],
      [m('豆腐干', 200), s('生抽', 15, 'ml'), s('老抽', 5, 'ml'), s('冰糖', 10), m('八角', 2)]),
    dish('xianrou_yuebing', '鲜肉月饼', DishCategory.OTHER, 680, 28, 25, 86, 2.1, 510, ['苏菜', '小吃'],
      [m('面粉', 100), m('猪肉', 80), s('白糖', 10), s('生抽', 8, 'ml'), s('食用油', 20, 'ml')]),
    dish('jiuniang_yuanzi', '酒酿圆子', DishCategory.OTHER, 535, 15, 6, 105, 0.9, 80, ['苏菜', '小吃'],
      [m('糯米粉', 80), m('酒酿', 150), m('鸡蛋', 1, '个'), m('枸杞', 3), s('白糖', 10)]),
    dish('songsao_yugeng', '宋嫂鱼羹', DishCategory.SOUP, 340, 45, 12, 13, 1.1, 1625, ['浙菜'],
      [m('鲈鱼', 200), m('香菇', 30), m('鸡蛋', 1, '个'), s('淀粉', 10), s('香醋', 8, 'ml'), s('生抽', 8, 'ml'), m('姜', 5), m('葱', 10), s('盐', 2)]),
    dish('xihu_chuncai_geng', '西湖莼菜羹', DishCategory.SOUP, 275, 30, 9, 17, 2.3, 2085, ['浙菜'],
      [m('莼菜', 150), m('鸡胸肉', 80), m('蛋清', 1, '个'), s('淀粉', 8), s('盐', 2), s('高汤', 300, 'ml')]),
    dish('youmen_chunsun', '油焖春笋', DishCategory.VEGETABLE, 235, 6, 14, 24, 3.8, 705, ['浙菜', '低脂'],
      [m('笋', 250), s('生抽', 12, 'ml'), s('白糖', 10), s('食用油', 15, 'ml')]),
    dish('meigancai_kourou', '梅干菜扣肉', DishCategory.MEAT, 810, 12, 64, 29, 4.8, 2245, ['浙菜'],
      [m('五花肉', 120), m('梅干菜', 60), s('白糖', 8), s('生抽', 12, 'ml'), s('老抽', 5, 'ml')]),
    dish('xuecai_huangyu_tang', '雪菜黄鱼汤', DishCategory.SOUP, 275, 46, 7, 7, 1.5, 2915, ['浙菜'],
      [m('黄鱼', 250), m('雪菜', 80), m('姜', 8), m('葱', 10), s('黄酒', 10, 'ml'), s('盐', 3)]),
    dish('pianer_chuan', '片儿川', DishCategory.STAPLE, 640, 28, 14, 100, 3.6, 1700, ['浙菜', '面食'],
      [m('面条', 150), m('猪肉', 60), m('笋', 80), m('雪菜', 60), s('生抽', 10, 'ml'), s('食用油', 10, 'ml')]),
    dish('xiabao_shan_mian', '虾爆鳝面', DishCategory.STAPLE, 700, 46, 14, 97, 1.6, 895, ['浙菜', '面食'],
      [m('面条', 150), m('鳝鱼', 100), m('虾仁', 80), m('葱', 10), s('生抽', 12, 'ml'), s('食用油', 12, 'ml')]),
    dish('guihua_nuomiu', '桂花糯米藕', DishCategory.OTHER, 640, 11, 1, 149, 5.9, 120, ['浙菜', '小吃'],
      [m('莲藕', 250), m('糯米', 80), s('红糖', 30), s('白糖', 15)]),
    dish('ningbo_tangyuan', '宁波汤圆', DishCategory.OTHER, 735, 13, 30, 105, 5, 5, ['浙菜', '小吃'],
      [m('糯米粉', 100), m('黑芝麻', 30), s('猪油', 15), s('白糖', 20)]),
    dish('dingsheng_gao', '定胜糕', DishCategory.OTHER, 575, 10, 2, 129, 2.6, 15, ['浙菜', '小吃'],
      [m('米粉', 80), m('糯米粉', 40), m('红豆沙', 40), s('白糖', 15)]),
    dish('gancai_menrou', '干菜焖肉', DishCategory.MEAT, 820, 12, 64, 31, 4.8, 1945, ['浙菜'],
      [m('五花肉', 120), m('梅干菜', 60), s('冰糖', 10), s('生抽', 12, 'ml'), s('黄酒', 10, 'ml')]),
    dish('donggua_yu_wan', '温州鱼丸汤', DishCategory.SOUP, 200, 16, 8, 16, 1.2, 1565, ['浙菜', '清淡'],
      [m('鱼丸', 150), m('紫菜', 5), m('葱', 10), s('盐', 2), s('香油', 3, 'ml')]),
    dish('shacha_mian', '沙茶面', DishCategory.STAPLE, 815, 51, 20, 109, 3.4, 1845, ['闽菜', '面食'],
      [m('面条', 150), s('沙茶酱', 25), m('虾仁', 50), m('鱿鱼', 50), m('豆腐干', 50), m('豆芽', 50), s('高汤', 300, 'ml')]),
    dish('haili_jian', '海蛎煎', DishCategory.OTHER, 405, 29, 27, 15, 0.3, 1620, ['闽菜', '小吃'],
      [m('生蚝', 150), m('鸡蛋', 2, '个'), m('粉皮', 40), m('葱', 15), s('盐', 2), s('食用油', 15, 'ml')]),
    dish('jiangmu_ya', '姜母鸭', DishCategory.MEAT, 880, 49, 67, 16, 1.4, 1110, ['闽菜'],
      [m('鸭肉', 300), m('姜', 50), s('黄酒', 20, 'ml'), s('生抽', 15, 'ml'), s('香油', 10, 'ml'), s('冰糖', 8)]),
    dish('yawan_tang', '鱼丸汤', DishCategory.SOUP, 200, 16, 8, 16, 1.2, 1565, ['闽菜', '清淡'],
      [m('鱼丸', 150), m('紫菜', 5), m('葱', 10), s('盐', 2), s('香油', 3, 'ml')]),
    dish('rouyan', '肉燕', DishCategory.SOUP, 380, 35, 12, 33, 1.4, 2090, ['闽菜', '小吃'],
      [m('猪肉', 120), s('淀粉', 30), m('紫菜', 5), m('葱', 10), s('盐', 2), s('高汤', 300, 'ml')]),
    dish('guobianhu', '锅边糊', DishCategory.OTHER, 145, 6, 2, 29, 1.6, 1505, ['闽菜', '早餐'],
      [m('米浆', 150), m('虾皮', 5), m('香菇', 30), m('葱', 10), s('生抽', 8, 'ml'), s('盐', 2)]),
    dish('zui_paigu', '醉排骨', DishCategory.MEAT, 905, 36, 65, 45, 0.4, 915, ['闽菜', '酸甜'],
      [m('排骨', 200), s('淀粉', 30), s('番茄酱', 20), s('白糖', 12), s('香醋', 10, 'ml'), s('生抽', 10, 'ml'), s('食用油', 20, 'ml'), m('蒜', 8)]),
    dish('nanjian_gan', '南煎肝', DishCategory.MEAT, 430, 40, 18, 27, 0.2, 730, ['闽菜'],
      [m('猪肝', 200), s('淀粉', 10), s('生抽', 10, 'ml'), s('白糖', 6), s('香醋', 6, 'ml'), s('黄酒', 8, 'ml'), m('葱', 10), s('食用油', 12, 'ml')]),
    dish('yuni', '芋泥', DishCategory.OTHER, 465, 6, 18, 71, 3.2, 85, ['闽菜', '小吃'],
      [m('芋头', 250), s('白糖', 25), s('猪油', 15), m('芝麻', 5)]),
    dish('shaxian_banmian', '沙县拌面', DishCategory.STAPLE, 600, 18, 16, 97, 2.8, 640, ['闽菜', '面食', '早餐'],
      [m('面条', 150), s('花生酱', 20), s('生抽', 10, 'ml'), s('香油', 5, 'ml'), m('葱', 10)]),
    dish('bianrou', '沙县扁肉', DishCategory.SOUP, 470, 37, 12, 53, 0.9, 2280, ['闽菜', '小吃', '早餐'],
      [m('馄饨皮', 80), m('猪肉', 100), m('葱', 10), s('盐', 2), s('高汤', 300, 'ml')]),
    dish('shoushu_yuwan', '福州鱼丸', DishCategory.SOUP, 295, 31, 12, 15, 0.1, 2610, ['闽菜'],
      [m('鱼丸', 120), m('猪肉', 50), m('葱', 10), s('盐', 2), s('高汤', 300, 'ml')]),
    dish('mao_doufu', '徽州毛豆腐', DishCategory.VEGETABLE, 300, 21, 19, 14, 2.4, 800, ['徽菜'],
      [m('豆腐', 250), s('辣椒面', 5), m('葱', 10), s('食用油', 10, 'ml'), s('盐', 2)]),
    dish('yipin_guo', '一品锅', DishCategory.MEAT, 1035, 37, 67, 58, 3.7, 2065, ['徽菜'],
      [m('五花肉', 100), m('鸡肉', 100), m('豆腐', 100), m('白菜', 150), m('粉丝', 50), m('笋', 50), s('生抽', 12, 'ml'), s('盐', 3)]),
    dish('huangshan_shaobing', '黄山烧饼', DishCategory.OTHER, 625, 24, 21, 84, 5.2, 1410, ['徽菜', '小吃', '早餐'],
      [m('面粉', 100), m('猪肉', 50), m('梅干菜', 30), s('食用油', 15, 'ml'), m('芝麻', 5), s('盐', 2)]),
    dish('sungun_shaorou', '笋干烧肉', DishCategory.MEAT, 910, 13, 80, 16, 1.1, 765, ['徽菜'],
      [m('五花肉', 150), m('笋', 60), s('生抽', 12, 'ml'), s('冰糖', 8), m('姜', 8)]),
    dish('juecai_chao_larou', '蕨菜炒腊肉', DishCategory.MEAT, 725, 18, 65, 13, 4.4, 930, ['徽菜'],
      [m('腊肉', 120), m('蕨菜', 150), m('干辣椒', 5), s('食用油', 8, 'ml')]),
    dish('daobanxiang', '刀板香', DishCategory.MEAT, 630, 16, 58, 9, 1.5, 920, ['徽菜'],
      [m('腊肉', 120), m('笋', 80), m('葱', 10), m('姜', 5), s('黄酒', 10, 'ml')]),
    dish('huotui_donggua_tang', '火腿冬瓜汤', DishCategory.SOUP, 295, 14, 22, 9, 1.7, 1585, ['徽菜', '清淡'],
      [m('火腿', 80), m('冬瓜', 200), m('姜', 5), m('葱', 10), s('盐', 2)]),
    dish('huizhou_yuanzi', '徽州圆子', DishCategory.MEAT, 490, 38, 28, 22, 0.7, 945, ['徽菜'],
      [m('猪肉', 150), m('荸荠', 50), m('鸡蛋', 1, '个'), s('淀粉', 15), s('盐', 2), s('食用油', 15, 'ml')]),
    dish('qinzi_dong', '亲子丼', DishCategory.STAPLE, 720, 45, 31, 64, 1.5, 1255, ['日韩'],
      [m('米饭', 200), m('鸡腿', 150), m('鸡蛋', 2, '个'), m('洋葱', 50), s('生抽', 12, 'ml'), s('白糖', 5), s('高汤', 80, 'ml')]),
    dish('niudong', '牛丼', DishCategory.STAPLE, 685, 36, 32, 65, 1.6, 1105, ['日韩'],
      [m('米饭', 200), m('肥牛', 150), m('洋葱', 60), s('生抽', 12, 'ml'), s('白糖', 5), s('高汤', 80, 'ml')]),
    dish('zhupai_fan', '猪排饭', DishCategory.STAPLE, 945, 49, 37, 103, 3, 920, ['日韩'],
      [m('米饭', 200), m('猪里脊', 150), m('面粉', 30), m('鸡蛋', 1, '个'), m('面包糠', 30), m('洋葱', 50), s('生抽', 10, 'ml'), s('食用油', 20, 'ml')]),
    dish('zhaoshao_jitui_fan', '照烧鸡腿饭', DishCategory.STAPLE, 705, 37, 32, 70, 1.5, 760, ['日韩'],
      [m('米饭', 200), m('鸡腿', 180), s('照烧酱', 25), m('西兰花', 50), s('食用油', 8, 'ml')]),
    dish('rishi_galijifan', '日式咖喱鸡饭', DishCategory.STAPLE, 805, 37, 32, 91, 4.9, 1345, ['日韩'],
      [m('米饭', 200), m('鸡肉', 150), m('土豆', 100), m('胡萝卜', 60), m('洋葱', 50), s('咖喱块', 30), s('食用油', 8, 'ml')]),
    dish('manyu_fan', '鳗鱼饭', DishCategory.STAPLE, 590, 35, 20, 69, 1.4, 795, ['日韩'],
      [m('米饭', 200), m('鳗鱼', 150), s('照烧酱', 25), m('芝麻', 3), m('海苔', 3)]),
    dish('tianfuluo', '天妇罗', DishCategory.MEAT, 670, 40, 35, 49, 1.3, 1080, ['日韩', '小吃'],
      [m('大虾', 150), m('面粉', 60), m('鸡蛋', 1, '个'), s('食用油', 30, 'ml'), s('盐', 2)]),
    dish('yuzishao', '玉子烧', DishCategory.OTHER, 285, 20, 19, 7, 0, 610, ['日韩', '早餐'],
      [m('鸡蛋', 3, '个'), m('牛奶', 20, 'ml'), s('白糖', 5), s('盐', 1), s('食用油', 5, 'ml')]),
    dish('fantuan', '日式饭团', DishCategory.STAPLE, 425, 21, 14, 55, 1.5, 255, ['日韩', '早餐'],
      [m('米饭', 200), m('海苔', 5), m('芝麻', 3), m('金枪鱼', 50), s('沙拉酱', 15)]),
    dish('chao_paofan', '茶泡饭', DishCategory.STAPLE, 260, 7, 2, 54, 1.3, 410, ['日韩', '清淡'],
      [m('米饭', 200), m('龙井茶', 150, 'ml'), m('海苔', 3), m('芝麻', 3), s('盐', 1)]),
    dish('qiaomai_liangmian', '荞麦凉面', DishCategory.STAPLE, 575, 20, 8, 109, 7.9, 745, ['日韩', '面食', '凉菜'],
      [m('荞麦面', 150), m('海苔', 3), m('葱', 10), s('生抽', 12, 'ml'), s('香醋', 8, 'ml'), s('香油', 5, 'ml')]),
    dish('wudong_mian', '乌冬面', DishCategory.STAPLE, 405, 24, 10, 53, 3.4, 2290, ['日韩', '面食'],
      [m('乌冬面', 200), m('香菇', 50), m('绿叶青菜', 50), m('鸡蛋', 1, '个'), s('生抽', 12, 'ml'), s('高汤', 300, 'ml')]),
    dish('tungu_lamian', '豚骨拉面', DishCategory.STAPLE, 895, 33, 37, 99, 1.9, 1890, ['日韩', '面食'],
      [m('面条', 150), m('五花肉', 50), m('鸡蛋', 1, '个'), m('海苔', 3), m('葱', 10), s('高汤', 300, 'ml'), s('生抽', 10, 'ml')]),
    dish('shouxi_guo', '寿喜锅', DishCategory.SOUP, 785, 46, 39, 66, 4.2, 1125, ['日韩'],
      [m('肥牛', 150), m('豆腐', 100), m('白菜', 150), m('香菇', 50), m('粉丝', 50), s('生抽', 15, 'ml'), s('白糖', 8), m('鸡蛋', 1, '个')]),
    dish('zhangyu_shaowan', '章鱼小丸子', DishCategory.OTHER, 615, 30, 27, 62, 2.1, 270, ['日韩', '小吃'],
      [m('面粉', 80), m('鸡蛋', 1, '个'), m('鱿鱼', 80), m('葱', 10), s('沙拉酱', 15), m('海苔', 3), s('食用油', 10, 'ml')]),
    dish('daban_shao', '大阪烧', DishCategory.OTHER, 625, 27, 27, 69, 4.1, 885, ['日韩', '小吃'],
      [m('面粉', 80), m('圆白菜', 120), m('鸡蛋', 1, '个'), m('虾仁', 50), s('沙拉酱', 15), s('生抽', 10, 'ml'), s('食用油', 10, 'ml')]),
    dish('tongluo_shao', '铜锣烧', DishCategory.OTHER, 570, 19, 12, 95, 3.7, 105, ['日韩', '小吃'],
      [m('面粉', 80), m('鸡蛋', 1, '个'), m('牛奶', 40, 'ml'), s('蜂蜜', 10), m('红豆沙', 50), s('食用油', 5, 'ml')]),
    dish('sanwenyu_cishen', '三文鱼刺身', DishCategory.MEAT, 330, 31, 20, 3, 0.1, 1050, ['日韩', '高蛋白', '低脂'],
      [m('三文鱼', 150), s('生抽', 15, 'ml'), s('芥末', 5)]),
    dish('shiguo_banfan', '石锅拌饭', DishCategory.STAPLE, 450, 16, 11, 75, 4.1, 750, ['日韩'],
      [m('米饭', 200), m('鸡蛋', 1, '个'), m('豆芽', 50), m('菠菜', 50), m('胡萝卜', 40), m('香菇', 40), s('韩式辣酱', 20), s('香油', 5, 'ml')]),
    dish('budui_guo', '部队锅', DishCategory.SOUP, 735, 38, 28, 82, 3.9, 2575, ['日韩'],
      [m('午餐肉', 80), m('火腿肠', 50), m('豆腐', 100), m('年糕', 50), m('泡菜', 100), m('芝士', 20), m('面条', 50), s('韩式辣酱', 20)]),
    dish('hanguo_zhaji', '韩式炸鸡', DishCategory.MEAT, 820, 36, 44, 70, 2.2, 870, ['日韩'],
      [m('鸡腿', 180), m('面粉', 40), s('淀粉', 20), s('韩式辣酱', 25), s('蜂蜜', 10), s('食用油', 20, 'ml'), m('芝麻', 3)]),
    dish('paocai_tang', '泡菜汤', DishCategory.SOUP, 645, 21, 48, 21, 4, 1400, ['日韩'],
      [m('泡菜', 150), m('豆腐', 150), m('五花肉', 80), m('葱', 10), s('韩式辣酱', 10)]),
    dish('dajiang_tang', '大酱汤', DishCategory.SOUP, 270, 23, 6, 31, 3.8, 1240, ['日韩'],
      [s('大酱', 20), m('豆腐', 100), m('土豆', 80), m('西葫芦', 60), m('洋葱', 40), m('蛤蜊', 100)]),
    dish('nendoufu_tang', '韩式嫩豆腐汤', DishCategory.SOUP, 280, 27, 11, 18, 1.2, 875, ['日韩'],
      [m('嫩豆腐', 200), m('鸡蛋', 1, '个'), s('韩式辣酱', 15), m('蛤蜊', 80), m('葱', 10)]),
    dish('hanguo_kao_wuhuarou', '韩式烤五花肉', DishCategory.MEAT, 820, 13, 69, 21, 3.9, 1240, ['日韩'],
      [m('五花肉', 120), m('泡菜', 100), m('生菜', 100), m('大蒜', 10), s('韩式辣酱', 15), s('香油', 5, 'ml')]),
    dish('hanguo_lengmian', '韩式冷面', DishCategory.STAPLE, 600, 32, 8, 98, 4.3, 1690, ['日韩', '面食', '凉菜'],
      [m('冷面', 150), m('牛肉', 50), m('黄瓜', 50), m('鸡蛋', 1, '个'), m('泡菜', 50), s('香醋', 10, 'ml'), s('生抽', 8, 'ml'), s('白糖', 5)]),
    dish('zicai_baofan', '紫菜包饭', DishCategory.STAPLE, 485, 21, 15, 68, 2.3, 525, ['日韩'],
      [m('米饭', 200), m('紫菜', 5), m('鸡蛋', 1, '个'), m('胡萝卜', 40), m('黄瓜', 50), m('火腿肠', 50), s('香油', 5, 'ml')]),
    dish('paocai_bing', '泡菜饼', DishCategory.OTHER, 480, 18, 15, 66, 4.8, 1125, ['日韩', '小吃'],
      [m('泡菜', 150), m('面粉', 80), m('鸡蛋', 1, '个'), m('葱', 10), s('食用油', 10, 'ml')]),
    dish('shenji_tang', '参鸡汤', DishCategory.SOUP, 640, 50, 26, 50, 1.4, 1325, ['日韩'],
      [m('鸡肉', 250), m('糯米', 50), m('红枣', 10), m('枸杞', 5), m('姜', 8), s('盐', 3)]),
    dish('tudou_paigu_tang', '韩式土豆排骨汤', DishCategory.SOUP, 720, 39, 48, 33, 5.4, 735, ['日韩'],
      [m('排骨', 200), m('土豆', 150), m('干辣椒', 5), s('大酱', 15), m('姜', 8), m('葱', 10)]),
    dish('la_chao_youyu', '辣炒鱿鱼', DishCategory.MEAT, 340, 36, 13, 20, 2.3, 870, ['日韩'],
      [m('鱿鱼', 200), m('洋葱', 60), m('青椒', 50), s('韩式辣酱', 20), s('食用油', 12, 'ml')]),
    dish('paocai_chaofan', '泡菜炒饭', DishCategory.STAPLE, 380, 14, 10, 58, 3, 790, ['日韩'],
      [m('米饭', 200), m('泡菜', 100), m('鸡蛋', 1, '个'), m('葱', 10), s('香油', 5, 'ml'), m('海苔', 3)]),
    dish('haixian_congbing', '海鲜葱饼', DishCategory.OTHER, 580, 38, 18, 66, 2.6, 260, ['日韩', '小吃'],
      [m('面粉', 80), m('葱', 80), m('虾仁', 60), m('鱿鱼', 60), m('鸡蛋', 1, '个'), s('食用油', 12, 'ml')]),
    dish('fanqie_roujiang_yimian', '番茄肉酱意面', DishCategory.STAPLE, 940, 40, 31, 126, 7.4, 1150, ['西餐'],
      [m('意面', 150), m('肉末', 100), m('番茄', 150), s('番茄酱', 30), m('洋葱', 50), m('大蒜', 8), s('橄榄油', 10, 'ml'), s('盐', 2)]),
    dish('naiyou_peigen_yimian', '奶油培根意面', DishCategory.STAPLE, 955, 41, 37, 114, 5.2, 1375, ['西餐'],
      [m('意面', 150), m('培根', 50), s('淡奶油', 60, 'ml'), m('鸡蛋', 1, '个'), m('芝士', 15), s('黑胡椒', 2), s('盐', 2)]),
    dish('heijiao_niuliu_yimian', '黑椒牛柳意面', DishCategory.STAPLE, 805, 44, 17, 120, 7.1, 660, ['西餐'],
      [m('意面', 150), m('牛肉', 120), m('彩椒', 60), m('洋葱', 50), s('黑胡椒', 3), s('生抽', 10, 'ml'), s('食用油', 10, 'ml')]),
    dish('mogu_naiyou_yimian', '蘑菇奶油意面', DishCategory.STAPLE, 925, 22, 40, 120, 6.9, 825, ['西餐'],
      [m('意面', 150), m('香菇', 80), s('淡奶油', 80, 'ml'), m('大蒜', 8), s('橄榄油', 10, 'ml'), s('盐', 2)]),
    dish('suanxiang_xiaren_yimian', '蒜香虾仁意面', DishCategory.STAPLE, 760, 41, 14, 117, 5.5, 985, ['西餐'],
      [m('意面', 150), m('虾仁', 120), m('大蒜', 15), s('橄榄油', 12, 'ml'), s('辣椒面', 2), s('盐', 2)]),
    dish('xishi_haixian_fan', '西班牙海鲜饭', DishCategory.STAPLE, 570, 49, 13, 66, 2.5, 1875, ['西餐'],
      [m('米饭', 200), m('虾仁', 100), m('鱿鱼', 80), m('蛤蜊', 100), m('番茄', 100), m('洋葱', 50), s('橄榄油', 10, 'ml'), s('盐', 3)]),
    dish('heijiao_niupai', '黑椒牛排', DishCategory.MEAT, 620, 57, 38, 11, 2, 725, ['西餐', '高蛋白'],
      [m('牛排', 200), s('黑胡椒', 3), s('生抽', 10, 'ml'), s('橄榄油', 8, 'ml'), m('大蒜', 8), m('西兰花', 80)]),
    dish('kaisa_shala', '凯撒沙拉', DishCategory.VEGETABLE, 430, 28, 26, 24, 2.9, 420, ['西餐', '凉菜', '低脂'],
      [m('生菜', 150), m('鸡胸肉', 100), m('吐司', 30), m('芝士', 15), s('沙拉酱', 20), s('黑胡椒', 1)]),
    dish('shuguo_shala', '蔬果沙拉', DishCategory.VEGETABLE, 280, 12, 17, 23, 4.3, 190, ['西餐', '凉菜', '低脂'],
      [m('生菜', 100), m('番茄', 100), m('黄瓜', 100), m('玉米粒', 50), m('鸡蛋', 1, '个'), s('沙拉酱', 15)]),
    dish('tudou_ni', '土豆泥', DishCategory.OTHER, 355, 7, 17, 45, 5.5, 825, ['西餐'],
      [m('土豆', 250), m('牛奶', 50, 'ml'), s('黄油', 15), s('盐', 2)]),
    dish('nangua_nongtang', '南瓜浓汤', DishCategory.SOUP, 225, 6, 13, 24, 2.9, 835, ['西餐'],
      [m('南瓜', 300), m('牛奶', 100, 'ml'), s('黄油', 10), m('洋葱', 30), s('盐', 2)]),
    dish('mogu_naiyou_tang', '蘑菇奶油汤', DishCategory.SOUP, 435, 10, 33, 28, 2.8, 875, ['西餐'],
      [m('香菇', 100), m('牛奶', 150, 'ml'), s('淡奶油', 50, 'ml'), m('面粉', 15), s('黄油', 10), s('盐', 2)]),
    dish('huotui_sanmingzhi', '火腿三明治', DishCategory.STAPLE, 595, 23, 31, 57, 3.4, 1130, ['西餐', '早餐'],
      [m('吐司', 100), m('火腿', 50), m('芝士', 20), m('生菜', 30), m('番茄', 50), s('沙拉酱', 10)]),
    dish('regou', '热狗', DishCategory.OTHER, 610, 23, 35, 50, 2, 1935, ['西餐', '小吃'],
      [m('面包胚', 80), m('香肠', 60), m('生菜', 20), s('番茄酱', 15), s('沙拉酱', 10)]),
    dish('huafubing', '华夫饼', DishCategory.OTHER, 550, 18, 18, 78, 1.7, 115, ['西餐', '早餐', '小吃'],
      [m('面粉', 80), m('鸡蛋', 1, '个'), m('牛奶', 80, 'ml'), s('白糖', 15), s('黄油', 10)]),
    dish('songbing', '松饼', DishCategory.OTHER, 520, 18, 16, 75, 1.7, 115, ['西餐', '早餐', '小吃'],
      [m('面粉', 80), m('鸡蛋', 1, '个'), m('牛奶', 80, 'ml'), s('白糖', 12), s('黄油', 8)]),
    dish('tilamisu', '提拉米苏', DishCategory.OTHER, 780, 35, 61, 29, 2.4, 705, ['西餐', '小吃'],
      [m('芝士', 100), s('淡奶油', 80, 'ml'), m('鸡蛋', 1, '个'), s('白糖', 20), s('可可粉', 8)]),
    dish('zhishi_dangao', '芝士蛋糕', DishCategory.OTHER, 840, 42, 51, 56, 0.6, 760, ['西餐', '小吃'],
      [m('芝士', 100), s('淡奶油', 40, 'ml'), m('鸡蛋', 2, '个'), s('白糖', 30), m('面粉', 30)]),
    dish('pingguo_pai', '苹果派', DishCategory.OTHER, 765, 12, 26, 121, 5.8, 20, ['西餐', '小吃'],
      [m('面粉', 100), m('苹果', 150), s('白糖', 20), s('黄油', 25), s('淀粉', 8)]),
    dish('moxige_niurou_juan', '墨西哥牛肉卷', DishCategory.STAPLE, 545, 34, 17, 64, 2.8, 220, ['西餐'],
      [m('面粉', 80), m('牛肉', 100), m('生菜', 50), m('番茄', 50), m('芝士', 15), s('沙拉酱', 10)]),
    dish('naiyou_mogu_huifan', '奶油蘑菇烩饭', DishCategory.STAPLE, 675, 20, 38, 66, 3.3, 950, ['西餐'],
      [m('米饭', 200), m('香菇', 80), s('淡奶油', 60, 'ml'), m('洋葱', 40), m('芝士', 20), s('高汤', 200, 'ml'), s('橄榄油', 8, 'ml')]),
    dish('fashi_tusi', '法式吐司', DishCategory.STAPLE, 480, 16, 19, 63, 2.5, 550, ['西餐', '早餐'],
      [m('吐司', 100), m('鸡蛋', 1, '个'), m('牛奶', 50, 'ml'), s('白糖', 8), s('黄油', 8)]),
    dish('kao_shucai', '烤时蔬', DishCategory.VEGETABLE, 160, 6, 8, 21, 4.5, 820, ['西餐', '低脂'],
      [m('西兰花', 100), m('彩椒', 80), m('西葫芦', 80), m('洋葱', 50), s('橄榄油', 8, 'ml'), s('盐', 2), s('黑胡椒', 2)]),
    dish('niuyouguo_tusi', '牛油果吐司', DishCategory.STAPLE, 350, 14, 13, 45, 2.9, 835, ['西餐', '早餐'],
      [m('吐司', 80), m('鸡蛋', 1, '个'), m('生菜', 30), m('番茄', 50), s('橄榄油', 5, 'ml'), s('盐', 1)]),
    dish('dongyingong_tang', '冬阴功汤', DishCategory.SOUP, 460, 33, 28, 24, 5.2, 1680, ['东南亚'],
      [m('大虾', 150), m('香菇', 50), m('番茄', 100), m('椰浆', 100, 'ml'), s('冬阴功酱', 25), m('柠檬', 20), m('小米辣', 8), s('鱼露', 8, 'ml')]),
    dish('taishi_boluo_chaofan', '泰式菠萝炒饭', DishCategory.STAPLE, 670, 35, 26, 81, 4.9, 560, ['东南亚'],
      [m('米饭', 200), m('虾仁', 80), m('菠萝', 100), m('鸡蛋', 1, '个'), m('腰果', 20), m('青豆', 30), s('咖喱粉', 3), s('鱼露', 5, 'ml'), s('食用油', 10, 'ml')]),
    dish('taishi_lv_galiji', '泰式绿咖喱鸡', DishCategory.MEAT, 730, 42, 57, 17, 6.8, 500, ['东南亚'],
      [m('鸡肉', 200), m('椰浆', 150, 'ml'), s('咖喱粉', 8), m('茄子', 50), m('青椒', 50), s('鱼露', 5, 'ml')]),
    dish('taishi_chao_hefen', '泰式炒河粉', DishCategory.STAPLE, 610, 33, 24, 66, 4.2, 810, ['东南亚'],
      [m('河粉', 200), m('虾仁', 80), m('鸡蛋', 1, '个'), m('豆芽', 80), m('韭菜', 30), m('花生', 20), s('鱼露', 8, 'ml'), s('白糖', 5), s('食用油', 10, 'ml')]),
    dish('mangguo_nuomifan', '芒果糯米饭', DishCategory.OTHER, 610, 10, 20, 103, 3.7, 15, ['东南亚', '小吃'],
      [m('糯米', 100), m('芒果', 100), m('椰浆', 80, 'ml'), s('白糖', 12)]),
    dish('yuenan_hefen', '越南河粉', DishCategory.SOUP, 460, 36, 9, 59, 2.3, 1850, ['东南亚'],
      [m('河粉', 200), m('牛肉', 100), m('豆芽', 80), m('香菜', 10), m('葱', 10), s('鱼露', 8, 'ml'), s('高汤', 300, 'ml'), m('小米辣', 5)]),
    dish('yuenan_chunjuan', '越南春卷', DishCategory.OTHER, 435, 24, 2, 83, 2.5, 1035, ['东南亚', '小吃'],
      [m('春卷皮', 100), m('虾仁', 80), m('豆芽', 50), m('生菜', 50), m('黄瓜', 50), s('鱼露', 8, 'ml'), s('香醋', 10, 'ml')]),
    dish('yuenan_fagun', '越式法棍', DishCategory.STAPLE, 490, 27, 14, 64, 3.3, 1030, ['东南亚', '早餐'],
      [m('法棍', 100), m('猪肉', 80), m('黄瓜', 50), m('胡萝卜', 40), m('香菜', 10), s('鱼露', 5, 'ml'), s('沙拉酱', 10)]),
    dish('hainan_jifan', '海南鸡饭', DishCategory.STAPLE, 635, 43, 25, 58, 1.2, 820, ['东南亚'],
      [m('米饭', 200), m('鸡肉', 200), m('黄瓜', 50), s('生抽', 12, 'ml'), s('香油', 5, 'ml'), m('姜', 8), m('大蒜', 8)]),
    dish('rougucha', '肉骨茶', DishCategory.SOUP, 750, 45, 58, 11, 2, 2320, ['东南亚'],
      [m('排骨', 250), m('香菇', 50), m('大蒜', 15), s('五香粉', 3), s('生抽', 12, 'ml'), s('老抽', 5, 'ml'), s('盐', 3)]),
    dish('lasa', '咖喱叻沙', DishCategory.SOUP, 715, 46, 34, 61, 6.5, 525, ['东南亚'],
      [m('米线', 150), m('虾仁', 80), m('豆腐皮', 50), m('豆芽', 80), m('椰浆', 100, 'ml'), s('咖喱粉', 8), s('鱼露', 5, 'ml')]),
    dish('shadie_chuan', '沙嗲串', DishCategory.MEAT, 475, 34, 33, 13, 2.7, 615, ['东南亚', '小吃'],
      [m('鸡肉', 150), s('花生酱', 20), s('咖喱粉', 3), m('椰浆', 30, 'ml'), s('白糖', 5), s('生抽', 8, 'ml')]),
    dish('yinni_chaofan', '印尼炒饭', DishCategory.STAPLE, 555, 33, 21, 60, 2.2, 780, ['东南亚'],
      [m('米饭', 200), m('鸡蛋', 1, '个'), m('虾仁', 60), m('鸡肉', 50), m('洋葱', 40), s('咖喱粉', 3), s('生抽', 10, 'ml'), s('食用油', 10, 'ml')]),
    dish('yezhi_ximilu', '椰汁西米露', DishCategory.OTHER, 640, 7, 39, 73, 3.9, 70, ['东南亚', '小吃'],
      [m('西米', 50), m('椰浆', 150, 'ml'), m('牛奶', 100, 'ml'), s('白糖', 12), m('芒果', 50)]),
    dish('mangguo_banji', '芒果班戟', DishCategory.OTHER, 635, 17, 35, 63, 2.4, 145, ['东南亚', '小吃'],
      [m('面粉', 50), m('鸡蛋', 1, '个'), m('牛奶', 100, 'ml'), s('淡奶油', 60, 'ml'), m('芒果', 100), s('白糖', 10), s('黄油', 5)]),
    dish('dongyin_gong_haixian_tang', '泰式海鲜冬阴功', DishCategory.SOUP, 495, 46, 29, 18, 2.9, 1995, ['东南亚'],
      [m('大虾', 100), m('鱿鱼', 80), m('蛤蜊', 100), m('椰浆', 100, 'ml'), s('冬阴功酱', 25), m('柠檬', 20), m('小米辣', 5), s('鱼露', 6, 'ml')]),
    dish('hongshao_paigu', '红烧排骨', DishCategory.MEAT, 770, 43, 58, 16, 0.7, 1150, ['家常', '下饭'],
      [m('排骨', 250), s('生抽', 12, 'ml'), s('老抽', 5, 'ml'), s('冰糖', 12), m('姜', 8), m('八角', 2), s('黄酒', 10, 'ml')]),
    dish('yangcong_chao_niurou', '洋葱炒牛肉', DishCategory.MEAT, 330, 32, 15, 16, 1.7, 670, ['家常', '高蛋白'],
      [m('牛肉', 150), m('洋葱', 100), s('生抽', 10, 'ml'), s('淀粉', 5), s('食用油', 10, 'ml')]),
    dish('heijiao_niuliu', '黑椒牛柳', DishCategory.MEAT, 340, 32, 16, 18, 2.6, 670, ['家常', '高蛋白'],
      [m('牛肉', 150), m('彩椒', 80), m('洋葱', 50), s('黑胡椒', 3), s('生抽', 10, 'ml'), s('淀粉', 5), s('食用油', 10, 'ml')]),
    dish('gali_niurou', '咖喱牛肉', DishCategory.MEAT, 530, 35, 21, 48, 5.4, 1155, ['家常'],
      [m('牛肉', 150), m('土豆', 150), m('胡萝卜', 80), s('咖喱块', 25), m('洋葱', 40), s('食用油', 8, 'ml')]),
    dish('tudou_dunji', '土豆炖鸡', DishCategory.MEAT, 610, 49, 33, 28, 3.6, 850, ['家常'],
      [m('鸡肉', 250), m('土豆', 150), s('生抽', 12, 'ml'), m('姜', 8), m('葱', 10), s('食用油', 8, 'ml')]),
    dish('xianggu_huaji', '香菇滑鸡', DishCategory.MEAT, 465, 39, 28, 14, 2.9, 700, ['家常'],
      [m('鸡肉', 200), m('香菇', 100), m('姜', 8), m('葱', 10), s('生抽', 10, 'ml'), s('淀粉', 5), s('食用油', 8, 'ml')]),
    dish('huangmen_ji', '黄焖鸡', DishCategory.MEAT, 525, 37, 27, 36, 5.1, 1300, ['家常', '下饭'],
      [m('鸡腿', 200), m('香菇', 80), m('青椒', 50), m('土豆', 100), s('生抽', 15, 'ml'), s('老抽', 5, 'ml'), s('冰糖', 8), m('姜', 8)]),
    dish('sanbei_ji', '三杯鸡', DishCategory.MEAT, 575, 47, 34, 16, 0.4, 1020, ['家常'],
      [m('鸡肉', 250), m('姜', 10), m('大蒜', 15), s('生抽', 15, 'ml'), s('黄酒', 15, 'ml'), s('香油', 10, 'ml'), s('白糖', 8)]),
    dish('jiangbao_jiding', '酱爆鸡丁', DishCategory.MEAT, 455, 36, 26, 20, 2.4, 1075, ['家常', '下饭'],
      [m('鸡胸肉', 150), m('黄瓜', 80), m('花生', 20), s('甜面酱', 20), s('白糖', 5), s('食用油', 10, 'ml')]),
    dish('gali_ji', '咖喱鸡', DishCategory.MEAT, 580, 41, 28, 40, 4.5, 1170, ['家常'],
      [m('鸡肉', 200), m('土豆', 120), m('胡萝卜', 60), s('咖喱块', 25), m('洋葱', 40)]),
    dish('fenzheng_rou', '粉蒸肉', DishCategory.MEAT, 850, 13, 65, 38, 0.8, 1350, ['家常'],
      [m('五花肉', 120), m('大米', 40), s('生抽', 12, 'ml'), s('豆瓣酱', 10), m('姜', 5), m('葱', 10)]),
    dish('yanjian_rou', '盐煎肉', DishCategory.MEAT, 980, 13, 90, 10, 1.5, 1250, ['家常', '下饭'],
      [m('五花肉', 150), m('青椒', 80), s('豆瓣酱', 12), s('生抽', 8, 'ml'), s('食用油', 10, 'ml')]),
    dish('hongshao_daiyu', '红烧带鱼', DishCategory.MEAT, 415, 36, 24, 14, 0.3, 1015, ['家常'],
      [m('带鱼', 200), m('葱', 10), m('姜', 8), s('生抽', 12, 'ml'), s('香醋', 8, 'ml'), s('白糖', 5), s('食用油', 15, 'ml')]),
    dish('qingzheng_changyu', '清蒸鲳鱼', DishCategory.MEAT, 415, 47, 24, 3, 0.3, 875, ['家常', '低脂'],
      [m('鲳鱼', 250), m('葱', 10), m('姜', 8), s('蒸鱼豉油', 12, 'ml'), s('食用油', 6, 'ml')]),
    dish('xiangjian_sanwenyu', '香煎三文鱼', DishCategory.MEAT, 385, 30, 27, 2, 0.5, 870, ['家常', '高蛋白', '低脂'],
      [m('三文鱼', 150), s('黑胡椒', 2), s('盐', 2), s('橄榄油', 8, 'ml'), m('柠檬', 10)]),
    dish('fanqie_yupian', '番茄鱼片', DishCategory.MEAT, 410, 46, 21, 13, 2.8, 1485, ['家常'],
      [m('草鱼', 250), m('番茄', 150), m('豆芽', 80), m('姜', 8), s('番茄酱', 20), s('盐', 3), s('食用油', 8, 'ml')]),
    dish('hongshao_zhuti', '红烧猪蹄', DishCategory.MEAT, 725, 58, 47, 16, 0.7, 1480, ['家常'],
      [m('猪蹄', 250), s('生抽', 15, 'ml'), s('老抽', 6, 'ml'), s('冰糖', 12), m('八角', 2), m('姜', 8), s('黄酒', 10, 'ml')]),
    dish('lu_zhuti', '卤猪蹄', DishCategory.MEAT, 735, 59, 47, 19, 1.7, 1885, ['家常'],
      [m('猪蹄', 250), s('生抽', 20, 'ml'), s('老抽', 8, 'ml'), s('冰糖', 12), m('八角', 2), m('桂皮', 3), m('姜', 10)]),
    dish('lu_jitui', '卤鸡腿', DishCategory.MEAT, 435, 34, 26, 16, 1.6, 1640, ['家常'],
      [m('鸡腿', 200), s('生抽', 20, 'ml'), s('老抽', 6, 'ml'), s('冰糖', 10), m('八角', 2), m('桂皮', 3), m('姜', 8)]),
    dish('mizhi_kaochi', '蜜汁烤翅', DishCategory.MEAT, 440, 35, 26, 12, 0.5, 905, ['家常'],
      [m('鸡翅中', 200), s('生抽', 12, 'ml'), s('蜂蜜', 10), s('番茄酱', 10), s('黑胡椒', 2)]),
    dish('jiaoyan_xia', '椒盐虾', DishCategory.MEAT, 370, 36, 16, 20, 0.6, 1475, ['家常'],
      [m('大虾', 200), s('花椒粉', 2), s('盐', 3), s('淀粉', 15), s('食用油', 15, 'ml'), m('葱', 10)]),
    dish('suanrong_fensi_xia', '蒜蓉粉丝虾', DishCategory.MEAT, 465, 38, 11, 54, 1, 885, ['家常'],
      [m('大虾', 200), m('粉丝', 50), m('大蒜', 20), s('生抽', 10, 'ml'), s('食用油', 10, 'ml')]),
    dish('qingjiao_chaodan', '青椒炒蛋', DishCategory.VEGETABLE, 255, 14, 19, 8, 2.1, 925, ['家常'],
      [m('青椒', 150), m('鸡蛋', 2, '个'), s('盐', 2), s('食用油', 10, 'ml')]),
    dish('fanqie_jidan_mian', '番茄鸡蛋面', DishCategory.STAPLE, 670, 27, 18, 99, 3.1, 935, ['家常', '面食'],
      [m('面条', 150), m('番茄', 150), m('鸡蛋', 2, '个'), m('葱', 10), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('congyou_banmian', '葱油拌面', DishCategory.STAPLE, 605, 14, 15, 103, 1.9, 1170, ['家常', '面食'],
      [m('面条', 150), m('葱', 30), s('生抽', 15, 'ml'), s('老抽', 5, 'ml'), s('白糖', 8), s('食用油', 15, 'ml')]),
    dish('suantai_chao_rou', '蒜薹炒肉', DishCategory.MEAT, 330, 24, 16, 25, 3.8, 640, ['家常'],
      [m('蒜薹', 150), m('猪肉', 100), s('生抽', 10, 'ml'), s('食用油', 10, 'ml')]),
    dish('jiucai_chao_xiaren', '韭菜炒虾仁', DishCategory.MEAT, 215, 26, 9, 10, 2.1, 1075, ['家常'],
      [m('韭菜', 150), m('虾仁', 120), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('sigua_chaodan', '丝瓜炒蛋', DishCategory.VEGETABLE, 250, 15, 17, 9, 1.2, 930, ['家常'],
      [m('丝瓜', 200), m('鸡蛋', 2, '个'), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('xihulu_chaodan', '西葫芦炒蛋', DishCategory.VEGETABLE, 245, 14, 17, 8, 1.2, 930, ['家常'],
      [m('西葫芦', 200), m('鸡蛋', 2, '个'), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('qingchao_helangdou', '清炒荷兰豆', DishCategory.VEGETABLE, 185, 10, 8, 17, 5.3, 800, ['家常', '低脂'],
      [m('荷兰豆', 200), m('大蒜', 8), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('haoyou_xingbaogu', '蚝油杏鲍菇', DishCategory.VEGETABLE, 155, 4, 8, 18, 4.1, 1030, ['家常', '低脂'],
      [m('杏鲍菇', 200), s('蚝油', 12), s('生抽', 8, 'ml'), m('蒜', 8), s('食用油', 8, 'ml')]),
    dish('shousi_xingbaogu', '手撕杏鲍菇', DishCategory.VEGETABLE, 120, 4, 5, 15, 4.3, 605, ['家常', '凉菜'],
      [m('杏鲍菇', 200), m('小米辣', 10), m('香菜', 10), s('生抽', 10, 'ml'), s('香醋', 8, 'ml'), s('香油', 5, 'ml')]),
    dish('ganbian_xingbaogu', '干煸杏鲍菇', DishCategory.VEGETABLE, 170, 4, 10, 17, 5.9, 465, ['家常'],
      [m('杏鲍菇', 200), m('干辣椒', 5), m('花椒', 3), s('生抽', 8, 'ml'), s('食用油', 10, 'ml')]),
    dish('hongshao_donggua', '红烧冬瓜', DishCategory.VEGETABLE, 120, 2, 8, 11, 2.2, 960, ['家常', '低脂'],
      [m('冬瓜', 300), s('生抽', 10, 'ml'), s('蚝油', 8), m('葱', 10), s('食用油', 8, 'ml')]),
    dish('suanrong_bocai', '蒜蓉菠菜', DishCategory.VEGETABLE, 140, 7, 8, 14, 4.4, 995, ['家常', '低脂'],
      [m('菠菜', 250), m('大蒜', 10), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('shanyao_chao_muer', '山药炒木耳', DishCategory.VEGETABLE, 200, 5, 8, 29, 3.1, 820, ['家常', '低脂'],
      [m('山药', 200), m('木耳', 30), m('青椒', 50), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('tangban_fanqie', '糖拌番茄', DishCategory.VEGETABLE, 110, 2, 1, 25, 2.5, 15, ['家常', '凉菜'],
      [m('番茄', 250), s('白糖', 15)]),
    dish('liangban_sansi', '凉拌三丝', DishCategory.VEGETABLE, 285, 5, 5, 58, 3.3, 680, ['家常', '凉菜', '低脂'],
      [m('黄瓜', 100), m('胡萝卜', 80), m('豆芽', 100), m('粉丝', 50), s('香醋', 12, 'ml'), s('生抽', 10, 'ml'), s('香油', 5, 'ml')]),
    dish('liangban_fuzhu', '凉拌腐竹', DishCategory.VEGETABLE, 665, 51, 38, 30, 3.2, 640, ['家常', '凉菜'],
      [m('腐竹', 100), m('黄瓜', 80), m('花生', 20), s('香醋', 12, 'ml'), s('生抽', 10, 'ml'), s('辣椒油', 8, 'ml')]),
    dish('pidan_doufu', '皮蛋豆腐', DishCategory.VEGETABLE, 370, 29, 21, 14, 0.9, 1430, ['家常', '凉菜', '低脂'],
      [m('嫩豆腐', 250), m('皮蛋', 2, '个'), m('葱', 10), s('生抽', 12, 'ml'), s('香醋', 8, 'ml'), s('香油', 5, 'ml')]),
    dish('liangban_haidaisi', '凉拌海带丝', DishCategory.VEGETABLE, 115, 4, 8, 9, 1.1, 1265, ['家常', '凉菜', '低脂'],
      [m('海带', 200), m('大蒜', 10), s('香醋', 12, 'ml'), s('生抽', 10, 'ml'), s('辣椒油', 8, 'ml')]),
    dish('suanmi_qiezi', '蒜泥茄子', DishCategory.VEGETABLE, 130, 4, 5, 21, 3.4, 730, ['家常', '凉菜', '低脂'],
      [m('茄子', 250), m('大蒜', 15), s('生抽', 12, 'ml'), s('香醋', 10, 'ml'), s('香油', 5, 'ml')]),
    dish('qiangban_tudousi', '炝拌土豆丝', DishCategory.VEGETABLE, 240, 5, 8, 37, 5.8, 825, ['家常', '凉菜'],
      [m('土豆', 200), m('干辣椒', 5), s('香醋', 12, 'ml'), s('盐', 2), s('食用油', 8, 'ml')]),
    dish('shuizhu_jidan', '水煮鸡蛋', DishCategory.OTHER, 145, 13, 10, 1, 0, 530, ['家常', '早餐', '高蛋白', '低脂'],
      [m('鸡蛋', 2, '个'), s('盐', 1)]),
    dish('jiandan', '煎蛋', DishCategory.OTHER, 185, 13, 14, 1, 0, 530, ['家常', '早餐', '高蛋白'],
      [m('鸡蛋', 2, '个'), s('食用油', 5, 'ml'), s('盐', 1)]),
    dish('chayedan', '茶叶蛋', DishCategory.OTHER, 235, 20, 15, 5, 1.1, 2245, ['家常', '早餐', '小吃'],
      [m('鸡蛋', 3, '个'), m('龙井茶', 5), s('生抽', 15, 'ml'), m('八角', 2), m('桂皮', 2), s('盐', 3)]),
    dish('suannai_shuiguobei', '酸奶水果杯', DishCategory.OTHER, 235, 5, 4, 46, 3.4, 60, ['家常', '早餐', '低脂'],
      [m('酸奶', 150), m('香蕉', 80), m('苹果', 100)]),
    dish('yanmai_niunai_zhou', '燕麦牛奶粥', DishCategory.STAPLE, 345, 14, 10, 52, 5.9, 95, ['家常', '早餐', '低脂'],
      [m('燕麦', 50), m('牛奶', 200, 'ml'), m('香蕉', 50)]),
    dish('liangban_muer_peanut', '凉拌木耳花生', DishCategory.VEGETABLE, 255, 10, 18, 13, 5.4, 625, ['家常', '凉菜', '低脂'],
      [m('木耳', 100), m('花生', 30), m('香菜', 10), s('香醋', 12, 'ml'), s('生抽', 10, 'ml'), s('香油', 5, 'ml')]),
    dish('haidai_paigu_tang', '海带豆腐汤', DishCategory.SOUP, 160, 13, 8, 9, 1.2, 1120, ['家常', '低脂'],
      [m('海带', 100), m('豆腐', 150), m('葱', 10), s('盐', 2), s('香油', 3, 'ml')])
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
    ing('龙井茶', 0, 0, 0, 0, 0, 0),

    /* ===== v0.0.0.03 扩充：131 种日常食材 ===== */
    ing('猪蹄', 260, 22.6, 18.8, 0, 0, 101),
    ing('猪肝', 129, 19.3, 3.5, 5, 0, 68),
    ing('猪肚', 110, 15.2, 5.1, 0.7, 0, 75),
    ing('猪大肠', 191, 6.9, 18.7, 0, 0, 137),
    ing('猪血', 55, 12.2, 0.3, 0.9, 0, 56),
    ing('鸭血', 55, 12, 0.3, 1, 0, 120),
    ing('鸡爪', 254, 23.9, 16.4, 2.7, 0, 169),
    ing('鸡胗', 118, 19.2, 2.8, 4, 0, 74),
    ing('牛肚', 72, 14.5, 1.6, 0, 0, 60),
    ing('腊肉', 498, 11.4, 48, 2.4, 0, 763),
    ing('腊肠', 584, 22, 48, 15, 0, 2300),
    ing('培根', 181, 22, 9, 2.6, 0, 800),
    ing('火腿肠', 212, 14, 10.4, 15.6, 0, 771, { gpu: 50 }),
    ing('午餐肉', 229, 12, 16, 8, 0, 900),
    ing('牛排', 250, 26, 15, 0, 0, 60),
    ing('肥牛', 250, 18, 20, 0.5, 0, 60),
    ing('鱿鱼', 75, 17, 0.8, 0, 0, 134),
    ing('带鱼', 127, 17.7, 4.9, 3.1, 0, 150),
    ing('黄鱼', 97, 17.7, 2.5, 0.8, 0, 120),
    ing('鲳鱼', 140, 18.5, 7.3, 0, 0, 62),
    ing('多宝鱼', 110, 20, 3, 0, 0, 100),
    ing('石斑鱼', 117, 19.5, 4, 0, 0, 80),
    ing('鳝鱼', 89, 18, 1.4, 1.2, 0, 70),
    ing('小龙虾', 93, 18.9, 1.1, 1, 0, 190),
    ing('螃蟹', 103, 17.5, 2.6, 2.3, 0, 260),
    ing('蛤蜊', 62, 10.1, 1.1, 2.8, 0, 425),
    ing('生蚝', 73, 10.9, 2.1, 5, 0, 462),
    ing('扇贝', 60, 11.1, 0.6, 2.6, 0, 339),
    ing('鱼丸', 107, 10, 3.5, 9, 0, 500),
    ing('蟹柳', 95, 8, 1, 13, 0, 900),
    ing('金枪鱼', 116, 26, 0.8, 0, 0, 300),
    ing('虾滑', 95, 12, 3, 5, 0, 600),
    ing('鲅鱼', 120, 20, 4, 0, 0, 80),
    ing('鳗鱼', 180, 18, 12, 0, 0, 100),
    ing('腐竹', 461, 44.6, 21.7, 22.3, 1, 27),
    ing('油豆腐', 245, 17, 17.6, 6, 0.6, 5),
    ing('素鸡', 194, 16.5, 12.5, 4.2, 1.5, 375),
    ing('腐乳', 135, 12, 8, 4, 0, 3000),
    ing('毛豆', 131, 13.1, 5, 10.5, 4, 8),
    ing('荷兰豆', 55, 4.9, 0.3, 7.5, 2.6, 9),
    ing('豌豆', 81, 5.4, 0.3, 17, 2.4, 4),
    ing('豇豆', 32, 2.9, 0.2, 5.8, 2.3, 4),
    ing('空心菜', 20, 2.2, 0.3, 3.6, 1.4, 53),
    ing('茼蒿', 24, 1.9, 0.3, 3.9, 1.2, 161),
    ing('苋菜', 31, 2.8, 0.4, 5, 2.2, 42),
    ing('荠菜', 31, 2.9, 0.4, 4.7, 1.7, 31),
    ing('西葫芦', 19, 0.8, 0.2, 3.8, 0.6, 5),
    ing('丝瓜', 20, 1, 0.2, 4.2, 0.6, 3),
    ing('佛手瓜', 18, 1.2, 0.1, 3.8, 1.2, 1),
    ing('秋葵', 37, 2, 0.1, 7.1, 3.9, 4),
    ing('彩椒', 26, 1, 0.2, 6, 1.4, 2),
    ing('蒜薹', 66, 2, 0.1, 15, 2.5, 5),
    ing('蒜苗', 40, 2.1, 0.4, 8, 1.8, 5),
    ing('芋头', 81, 2.2, 0.2, 18, 1, 33),
    ing('板栗', 214, 4.2, 0.7, 42, 1.7, 9),
    ing('荸荠', 61, 1.4, 0.2, 14.2, 1.1, 15),
    ing('百合', 166, 3.2, 0.1, 38, 1.7, 5),
    ing('莲子', 350, 17.2, 2, 67, 3, 5),
    ing('杏鲍菇', 31, 1.3, 0.1, 6, 2, 2),
    ing('茶树菇', 280, 23, 2, 50, 15, 10),
    ing('雪菜', 25, 2.5, 0.3, 4, 1.5, 1800),
    ing('梅干菜', 140, 5, 1, 28, 8, 2000),
    ing('莼菜', 20, 1.5, 0.2, 3, 1.5, 10),
    ing('折耳根', 60, 2, 0.2, 12, 3, 20),
    ing('萝卜干', 70, 1.5, 0.2, 15, 3, 1500),
    ing('酸豆角', 60, 2, 0.5, 10, 3, 1800),
    ing('外婆菜', 150, 5, 8, 15, 4, 2500),
    ing('薏米', 361, 12.8, 3.3, 71, 2, 3),
    ing('黑米', 341, 9.4, 2.5, 72, 3.9, 7),
    ing('糙米', 348, 7.7, 2.7, 75, 3.4, 7),
    ing('燕麦', 377, 15, 6.7, 61, 10.6, 4),
    ing('藜麦', 368, 14, 6, 64, 7, 5),
    ing('绿豆', 329, 21.6, 0.8, 62, 6.4, 3),
    ing('黑豆', 401, 36, 16, 33, 10, 7),
    ing('河粉', 110, 2, 0.2, 25, 0.5, 10),
    ing('米线', 110, 2.2, 0.2, 25, 0.4, 8),
    ing('意面', 351, 12, 1.5, 72, 3.2, 6),
    ing('乌冬面', 105, 3, 0.4, 22, 0.8, 150),
    ing('荞麦面', 340, 12, 2, 70, 5, 10),
    ing('宽粉', 340, 1, 0.2, 84, 0, 5),
    ing('冷面', 280, 9, 1, 58, 2, 500),
    ing('粉皮', 60, 0.3, 0.1, 14.5, 0.3, 5),
    ing('饺子皮', 260, 8, 1, 55, 1.5, 5),
    ing('春卷皮', 330, 6, 1, 75, 1, 300),
    ing('吐司', 280, 8.5, 4.5, 52, 2.5, 450),
    ing('法棍', 280, 9, 1.5, 56, 2.5, 550),
    ing('贝果', 257, 10, 1.5, 50, 2.5, 450),
    ing('可颂', 406, 8, 22, 45, 2.5, 450),
    ing('蛋挞皮', 320, 5, 20, 32, 1, 300),
    ing('西米', 355, 0.5, 0.1, 88, 0.5, 5),
    ing('冰粉', 350, 0, 0, 90, 0, 5),
    ing('酒酿', 90, 1.5, 0.3, 20, 0, 5),
    ing('酸奶', 72, 2.5, 2.7, 9.3, 0, 39),
    ing('淡奶油', 350, 2.5, 35, 5, 0, 40),
    ing('炼乳', 321, 8, 9, 55, 0, 120),
    ing('芒果', 35, 0.6, 0.2, 8.3, 1.3, 2),
    ing('柠檬', 37, 1.1, 1.2, 6.2, 1.3, 1),
    ing('苹果', 52, 0.3, 0.2, 14, 2.4, 1),
    ing('香蕉', 93, 1.1, 0.2, 22, 1.2, 1),
    ing('抹茶粉', 300, 25, 5, 40, 20, 5),
    ing('可可粉', 250, 20, 14, 50, 30, 10),
    ing('巧克力', 550, 6, 35, 55, 3, 50),
    ing('花生酱', 594, 25, 50, 20, 6, 300),
    ing('核桃', 654, 15, 65, 14, 10, 2),
    ing('杏仁', 578, 21, 50, 22, 12, 1),
    ing('腰果', 553, 18, 44, 30, 3.3, 12),
    ing('葡萄干', 299, 3, 0.5, 79, 3.7, 12),
    ing('椰浆', 230, 2.3, 23.8, 5.5, 2, 15),
    ing('咖喱块', 450, 5, 30, 40, 2, 4000),
    ing('咖喱粉', 325, 14, 14, 40, 30, 40),
    ing('冬阴功酱', 150, 3, 8, 18, 2, 3500),
    ing('沙茶酱', 540, 12, 45, 20, 3, 1800),
    ing('鱼露', 50, 8, 0, 5, 0, 7000),
    ing('料酒', 60, 1, 0, 5, 0, 1000),
    ing('鸡精', 200, 10, 1, 40, 0, 20000),
    ing('味精', 300, 40, 0, 30, 0, 12000),
    ing('泡菜', 24, 1.5, 0.2, 4, 2, 700),
    ing('韩式辣酱', 280, 6, 2, 60, 3, 3000),
    ing('大酱', 180, 12, 6, 20, 3, 4000),
    ing('照烧酱', 250, 4, 1, 58, 0.5, 2500),
    ing('寿司醋', 120, 0, 0, 30, 0, 1500),
    ing('芥末', 150, 5, 5, 20, 2, 2000),
    ing('红糖', 389, 0.7, 0, 96, 0, 30),
    ing('啤酒', 43, 0.4, 0, 3.5, 0, 4),
    ing('菜心', 20, 1.8, 0.3, 3, 1.2, 40),
    ing('牛油果', 160, 2, 15, 9, 7, 7),
    ing('蕨菜', 30, 2.5, 0.2, 5, 2, 10),
    ing('芸豆', 296, 21, 1.3, 60, 8, 5),
    ing('红豆沙', 240, 5, 1, 52, 4, 30),
    ing('油条', 388, 6.9, 17.6, 51, 0.9, 585, { gpu: 60 }),
    ing('香肠', 508, 24, 40, 11, 0, 2300)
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

  /* ==================== 冰箱库存 / 营养目标 / 评分 / 热力图 / 随机推荐 ==================== */
  function normalizeNutrientTargets(obj) {
    var out = {};
    var src = obj && typeof obj === 'object' ? obj : {};
    NUTRIENT_TARGET_KEYS.forEach(function (k) {
      var v = parseFloat(src[k]);
      out[k] = isFinite(v) && v > 0 ? v : DEFAULT_NUTRIENT_TARGETS[k];
    });
    return out;
  }
  /* 单项营养评分（0-100）：达到目标区间为 100；钠是上限项，超过按超出比例扣分 */
  function nutrientScore(entries, catalog, calorieTarget, nutrientTargets) {
    var n = totalNutrition(entries, catalog);
    var ct = calorieTarget > 0 ? calorieTarget : DEFAULT_CALORIE_TARGET;
    var nt = normalizeNutrientTargets(nutrientTargets);
    var defs = [
      { key: 'calories', label: '热量', unit: 'kcal', actual: n.calories, target: ct, limit: false },
      { key: 'protein', label: '蛋白质', unit: 'g', actual: n.protein, target: nt.protein, limit: false },
      { key: 'fat', label: '脂肪', unit: 'g', actual: n.fat, target: nt.fat, limit: false },
      { key: 'carbs', label: '碳水', unit: 'g', actual: n.carbs, target: nt.carbs, limit: false },
      { key: 'fiber', label: '膳食纤维', unit: 'g', actual: n.fiber, target: nt.fiber, limit: false },
      { key: 'sodium', label: '钠', unit: 'mg', actual: n.sodium, target: nt.sodium, limit: true }
    ];
    var items = defs.map(function (d) {
      var ratio = d.target > 0 ? d.actual / d.target : 0;
      var status = 'good', score = 100;
      if (d.limit) {
        if (ratio > 1) { status = 'high'; score = Math.max(0, 100 - (ratio - 1) * 100); }
        else if (d.actual === 0) { status = 'good'; score = 100; }
      } else {
        if (ratio < 0.85) { status = 'low'; score = Math.max(0, ratio / 0.85 * 100); }
        else if (ratio > 1.15) { status = 'high'; score = Math.max(0, 100 - (ratio - 1.15) * 100); }
      }
      return {
        key: d.key, label: d.label, unit: d.unit, actual: d.actual, target: d.target,
        ratio: ratio, status: status, score: Math.round(score), limit: d.limit
      };
    });
    var avg = items.reduce(function (s, x) { return s + x.score; }, 0) / items.length;
    avg = Math.round(avg);
    var level = avg >= 85 ? '优秀' : (avg >= 70 ? '良好' : (avg >= 50 ? '一般' : '需改善'));
    return { score: avg, level: level, items: items, targets: nt, calorieTarget: ct };
  }
  /* 热量热力等级：0 无记录，1 很低，2 偏低，3 适中，4 偏高 */
  function heatLevel(calories, target) {
    if (!(calories > 0)) return 0;
    var t = target > 0 ? target : DEFAULT_CALORIE_TARGET;
    var r = calories / t;
    if (r < 0.5) return 1;
    if (r < 0.85) return 2;
    if (r <= 1.1) return 3;
    return 4;
  }
  function normPantryName(name) { return String(name == null ? '' : name).trim(); }
  function normalizePantryList(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (x) {
      if (!x) return;
      var name = normPantryName(typeof x === 'string' ? x : x.name);
      if (!name) return;
      var amount = parseFloat(x.amount);
      if (!isFinite(amount) || amount < 0) amount = 0;
      var unit = (x.unit && String(x.unit).trim()) || 'g';
      var key = normIngredientName(name);
      var item = { name: name, amount: amount, unit: unit };
      if (x.expire && isDateKey(x.expire)) item.expire = x.expire;
      if (seen[key] != null) out[seen[key]] = item;
      else { seen[key] = out.length; out.push(item); }
    });
    return out;
  }
  /* 库存是否覆盖某项食材：同名即可；库存未填数量视为不限量；填了数量则需同单位且不少于所需 */
  function pantryCovers(pantryList, name, amount, unit) {
    var key = normIngredientName(name);
    var list = normalizePantryList(pantryList);
    for (var i = 0; i < list.length; i++) {
      if (normIngredientName(list[i].name) !== key) continue;
      if (!(list[i].amount > 0)) return true;
      if (unit && list[i].unit === unit && list[i].amount >= (parseFloat(amount) || 0) - 1e-9) return true;
      return false;
    }
    return false;
  }
  function pantryHas(pantryList, name) {
    var key = normIngredientName(name);
    return normalizePantryList(pantryList).some(function (p) { return normIngredientName(p.name) === key; });
  }
  /* 多日食材汇总：dayEntries = [{ date, entries }, ...]；返回同 aggregatedIngredients 结构并附带 days 出现天数 */
  function aggregateIngredientsRange(dayEntries, catalog) {
    var map = {}, order = [];
    (Array.isArray(dayEntries) ? dayEntries : []).forEach(function (de) {
      if (!de) return;
      var date = de.date || '';
      var items = aggregatedIngredients(de.entries || [], catalog);
      items.forEach(function (ing) {
        var key = ing.name + '|' + ing.unit + '|' + ing.type;
        if (!map[key]) {
          map[key] = { name: ing.name, amount: ing.amount, unit: ing.unit, type: ing.type, days: [] };
          order.push(key);
        } else {
          map[key].amount += ing.amount;
        }
        if (date && map[key].days.indexOf(date) < 0) map[key].days.push(date);
      });
    });
    var typeOrd = { MAIN: 0, SEASONING: 1 };
    return order.map(function (k) { return map[k]; }).sort(function (a, b) {
      if (typeOrd[a.type] !== typeOrd[b.type]) return typeOrd[a.type] - typeOrd[b.type];
      return b.amount - a.amount;
    });
  }
  /* 「今天吃什么」：按餐次适配 + 剩余热量 + 冰箱库存覆盖率 + 收藏加权随机挑菜。
     opts: { remaining: 数值或 null, exclude: [菜品 id], count: 3, favorites: [id], pantry: [...], rng: fn, catalog: {...} }
     返回 [{ id, name, category, calories, reason, pantryHits, pantryTotal }] */
  function recommendDishes(catalogMap, mealKey, opts) {
    opts = opts || {};
    var meal = mealFrom(mealKey).key;
    var exclude = Array.isArray(opts.exclude) ? opts.exclude : [];
    var favorites = Array.isArray(opts.favorites) ? opts.favorites : [];
    var pantry = Array.isArray(opts.pantry) ? opts.pantry : [];
    var rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    var slots = meal === 'BREAKFAST' ? ['STAPLE', 'SOUP', 'VEGETABLE']
      : (meal === 'SNACK' ? ['OTHER', 'STAPLE', 'VEGETABLE'] : ['MEAT', 'VEGETABLE', 'STAPLE']);
    var remaining = typeof opts.remaining === 'number' && isFinite(opts.remaining) ? opts.remaining : null;
    var filters = normalizeDietFilters(opts.filters);
    var all = Object.keys(catalogMap || {}).map(function (k) { return catalogMap[k]; }).filter(function (d) {
      return d && d.id && d.name && dishMatchesFilters(d, filters);
    });
    if (remaining != null && remaining >= 100) {
      var within = all.filter(function (d) { return d.nutrition.calories <= remaining; });
      if (within.length >= Math.min(count, 3)) all = within;
    }
    function mealFit(d) {
      var tags = d.tags || [];
      var isBreakfastTag = tags.indexOf('早餐') >= 0;
      if (meal === 'BREAKFAST') {
        if (isBreakfastTag) return 3;
        if (d.category === 'STAPLE' || d.category === 'SOUP') return 2;
        if (d.category === 'VEGETABLE' || d.category === 'OTHER') return 1.2;
        return 0.4;
      }
      if (meal === 'SNACK') {
        if (d.category === 'OTHER' || tags.indexOf('小吃') >= 0 || tags.indexOf('甜品') >= 0) return 2.5;
        if (d.category === 'STAPLE' || d.category === 'VEGETABLE') return 1.2;
        return 0.4;
      }
      if (d.category === 'MEAT' || d.category === 'VEGETABLE' || d.category === 'STAPLE') return 1.6;
      if (d.category === 'SOUP') return 1.2;
      return 1;
    }
    function makeCand(d) {
      var ings = (d.ingredients || []).filter(function (i) { return i.type !== 'SEASONING'; });
      var hits = 0;
      ings.forEach(function (i) { if (pantryHas(pantry, i.name)) hits++; });
      var cov = ings.length ? hits / ings.length : 0;
      var fav = favorites.indexOf(d.id) >= 0;
      var fit = mealFit(d);
      var score = fit + cov * 4 + (fav ? 0.6 : 0);
      var roll = rng();
      return {
        d: d, hits: hits, total: ings.length, cov: cov, fav: fav, fit: fit,
        score: score + roll * 1.8, roll: roll
      };
    }
    function pickFrom(pool) {
      pool.sort(function (a, b) { return b.score - a.score; });
      return pool.length ? pool[0] : null;
    }
    var picked = [], pickedCal = 0;
    var count = typeof opts.count === 'number' && opts.count > 0 ? Math.floor(opts.count) : 3;
    var used = {};
    exclude.concat([]).forEach(function (id) { used[id] = 1; });
    slots.forEach(function (slotCat, idx) {
      if (picked.length >= count) return;
      var cands = all.filter(function (d) { return !used[d.id]; }).map(makeCand);
      if (!cands.length) return;
      var pool = cands.filter(function (c) { return c.d.category === slotCat; });
      if (!pool.length) pool = cands;
      if (remaining != null && remaining > 0) {
        var left = remaining - pickedCal;
        var allowance = Math.max(left, 150);
        var fitting = pool.filter(function (c) { return c.d.nutrition.calories <= allowance; });
        if (fitting.length) pool = fitting;
        else pool = pool.slice().sort(function (a, b) { return a.d.nutrition.calories - b.d.nutrition.calories; });
      }
      var best = pickFrom(pool);
      if (!best) return;
      picked.push(best);
      used[best.d.id] = 1;
      pickedCal += best.d.nutrition.calories;
    });
    // 若分类槽位不足，补齐到 count（排除已选）
    while (picked.length < count) {
      var rest = all.filter(function (d) { return !used[d.id]; }).map(makeCand);
      if (!rest.length) break;
      var b = pickFrom(rest);
      picked.push(b); used[b.d.id] = 1; pickedCal += b.d.nutrition.calories;
    }
    return picked.map(function (c) {
      var d = c.d, reason;
      if (c.total > 0 && c.hits > 0) reason = '冰箱已有 ' + c.hits + '/' + c.total + ' 种主料';
      else if (c.fav) reason = '常吃收藏';
      else if (d.category === 'VEGETABLE') reason = '来点蔬菜';
      else if (d.category === 'STAPLE') reason = '配个主食';
      else if (meal === 'BREAKFAST') reason = '适合早餐';
      else reason = '换换口味';
      return {
        id: d.id, name: d.name, category: d.category, calories: d.nutrition.calories,
        tags: d.tags || [], reason: reason, pantryHits: c.hits, pantryTotal: c.total
      };
    });
  }

  /* ---------- 做法步骤 / 难度 ---------- */
  function normalizeSteps(steps) {
    var arr = Array.isArray(steps) ? steps : (typeof steps === 'string' ? steps.split(/\r?\n/) : []);
    var out = [];
    arr.forEach(function (s) {
      var t = String(s == null ? '' : s).trim().replace(/^\d+[.、)．]\s*/, '');
      if (t) out.push(t);
    });
    return out;
  }
  function normalizeDifficulty(v) {
    var s = String(v == null ? '' : v).trim().toUpperCase();
    for (var i = 0; i < DIFFICULTIES.length; i++) if (DIFFICULTIES[i].key === s) return s;
    return '';
  }
  function normalizeCookMinutes(v) {
    var n = parseFloat(v);
    if (!isFinite(n) || n <= 0) return 0;
    return Math.min(600, Math.round(n));
  }
  function difficultyLabel(key) {
    for (var i = 0; i < DIFFICULTIES.length; i++) if (DIFFICULTIES[i].key === key) return DIFFICULTIES[i].label;
    return '';
  }

  /* ---------- 食材保质期与临期 ---------- */
  function pantryExpiryInfo(expire, today) {
    if (!isDateKey(expire)) return null;
    var t = isDateKey(today) ? today : todayStr();
    var diff = Math.round((parseDate(expire) - parseDate(t)) / 86400000);
    var status = diff < 0 ? 'expired' : (diff <= 3 ? 'soon' : 'ok');
    var label = diff < 0 ? ('已过期 ' + (-diff) + ' 天') : (diff === 0 ? '今天到期' : ('剩 ' + diff + ' 天'));
    return { daysLeft: diff, status: status, label: label };
  }
  function expiringPantry(list, today, withinDays) {
    var days = typeof withinDays === 'number' ? withinDays : 3;
    var t = isDateKey(today) ? today : todayStr();
    var out = [];
    normalizePantryList(list).forEach(function (p) {
      var info = pantryExpiryInfo(p.expire, t);
      if (!info || info.daysLeft > days) return;
      out.push({ name: p.name, amount: p.amount, unit: p.unit, expire: p.expire, daysLeft: info.daysLeft, status: info.status, label: info.label });
    });
    out.sort(function (a, b) { return a.daysLeft - b.daysLeft; });
    return out;
  }

  /* ---------- 冰箱库存扣减 ---------- */
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function deductPantry(pantryList, ingredients, servings) {
    var list = normalizePantryList(pantryList).map(function (p) {
      var item = { name: p.name, amount: p.amount, unit: p.unit };
      if (p.expire) item.expire = p.expire;
      return item;
    });
    var sv = typeof servings === 'number' && isFinite(servings) && servings > 0 ? servings : 1;
    var req = {}, reqOrder = [];
    (Array.isArray(ingredients) ? ingredients : []).forEach(function (i) {
      if (!i || !i.name) return;
      var key = normIngredientName(i.name) + '|' + (i.unit || 'g');
      if (!req[key]) { req[key] = { name: i.name, unit: i.unit || 'g', amount: 0 }; reqOrder.push(key); }
      req[key].amount += (parseFloat(i.amount) || 0) * sv;
    });
    var changes = [];
    reqOrder.forEach(function (key) {
      var r = req[key];
      if (!(r.amount > 0)) return;
      var idx = -1;
      for (var j = 0; j < list.length; j++) {
        if (normIngredientName(list[j].name) === normIngredientName(r.name)) { idx = j; break; }
      }
      if (idx < 0) return;
      var p = list[idx];
      if (!(p.amount > 0)) return;          // 不限量不扣
      if (p.unit !== r.unit) return;        // 单位不同不硬扣
      var before = p.amount;
      var left = before - r.amount;
      if (left <= 1e-6) {
        changes.push({ name: p.name, unit: p.unit, before: before, after: 0, removed: true });
        list.splice(idx, 1);
      } else {
        p.amount = round3(left);
        changes.push({ name: p.name, unit: p.unit, before: before, after: p.amount, removed: false });
      }
    });
    return { pantry: list, changes: changes };
  }

  /* ---------- 忌口 / 过敏过滤 ---------- */
  function dishFilterWords(key) {
    for (var i = 0; i < DIET_FILTERS.length; i++) if (DIET_FILTERS[i].key === key) return DIET_FILTERS[i];
    return null;
  }
  function normalizeDietFilters(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (k) {
      if (typeof k === 'string' && dishFilterWords(k) && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }
  function dishDietText(d) {
    var parts = [d.name || ''];
    (d.tags || []).forEach(function (t) { parts.push(t); });
    (d.ingredients || []).forEach(function (i) { parts.push(i.name || ''); });
    return parts.join(' ');
  }
  function dishMatchesFilters(d, filters) {
    if (!d) return false;
    var fs = normalizeDietFilters(filters);
    if (!fs.length) return true;
    var text = dishDietText(d);
    for (var i = 0; i < fs.length; i++) {
      var def = dishFilterWords(fs[i]);
      if (!def) continue;
      if (fs[i] === 'vegetarian') {
        var tags = d.tags || [];
        var isVeg = d.category === 'VEGETABLE' || tags.indexOf('素食') >= 0 || tags.indexOf('素菜') >= 0 || tags.indexOf('全素') >= 0;
        if (!isVeg) return false;
        continue;
      }
      var hit = false;
      for (var w = 0; w < def.words.length; w++) {
        if (text.indexOf(def.words[w]) >= 0) { hit = true; break; }
      }
      if (hit) return false;
    }
    return true;
  }
  function filterDishesByFilters(list, filters) {
    var fs = normalizeDietFilters(filters);
    return (Array.isArray(list) ? list : []).filter(function (d) { return dishMatchesFilters(d, fs); });
  }

  /* ---------- 超市分区 ---------- */
  function shoppingSection(name, type) {
    if (type === 'SEASONING') return 'season';
    var nm = String(name == null ? '' : name);
    function has(list) { for (var i = 0; i < list.length; i++) if (nm.indexOf(list[i]) >= 0) return true; return false; }
    if (has(VEG_WORDS)) return 'veg';
    if (has(MEAT_WORDS)) return 'meat';
    if (has(GRAIN_WORDS)) return 'grain';
    if (has(BEAN_WORDS)) return 'bean';
    return 'bean';
  }
  function shoppingSectionLabel(key) { return SHOP_SECTIONS[key] || SHOP_SECTIONS.bean; }
  function shoppingSectionRank(key) {
    var i = SHOP_SECTION_ORDER.indexOf(key);
    return i < 0 ? SHOP_SECTION_ORDER.length : i;
  }
  function groupBySupermarket(items) {
    var groups = SHOP_SECTION_ORDER.map(function (k) { return { key: k, label: SHOP_SECTIONS[k], items: [] }; });
    (Array.isArray(items) ? items : []).forEach(function (x) {
      var key = x && x.section ? x.section : shoppingSection(x && x.name, x && x.type);
      for (var i = 0; i < groups.length; i++) if (groups[i].key === key) { groups[i].items.push(x); break; }
    });
    return groups.filter(function (g) { return g.items.length > 0; });
  }

  /* ---------- 今日营养缺口 ---------- */
  function nutritionGaps(entries, catalog, calorieTarget, nutrientTargets) {
    var n = totalNutrition(entries || [], catalog || {});
    var ct = calorieTarget > 0 ? calorieTarget : DEFAULT_CALORIE_TARGET;
    var nt = normalizeNutrientTargets(nutrientTargets);
    function item(actual, target, kind) {
      var ratio = target > 0 ? actual / target : 0;
      var status;
      if (kind === 'calories') status = ratio < 0.85 ? 'low' : (ratio > 1.1 ? 'high' : 'ok');
      else if (kind === 'sodium') status = ratio > 1 ? 'high' : 'ok';
      else status = ratio < 0.85 ? 'low' : 'ok';
      return { actual: actual, target: target, gap: target - actual, ratio: ratio, status: status };
    }
    return {
      calories: item(n.calories, ct, 'calories'),
      protein: item(n.protein, nt.protein, 'protein'),
      fat: item(n.fat, nt.fat, 'fat'),
      carbs: item(n.carbs, nt.carbs, 'carbs'),
      fiber: item(n.fiber, nt.fiber, 'fiber'),
      sodium: item(n.sodium, nt.sodium, 'sodium')
    };
  }

  /* ---------- 周报 / 月报 ---------- */
  function periodReport(dayEntries, catalog, calorieTarget, nutrientTargets) {
    var ct = calorieTarget > 0 ? calorieTarget : DEFAULT_CALORIE_TARGET;
    var nt = normalizeNutrientTargets(nutrientTargets);
    var days = Array.isArray(dayEntries) ? dayEntries : [];
    var recorded = 0, totalCal = 0, sumP = 0, sumF = 0, sumC = 0, sumFi = 0, sumNa = 0, scoreSum = 0, onTarget = 0;
    var dishCount = {};
    days.forEach(function (de) {
      if (!de || !Array.isArray(de.entries) || !de.entries.length) return;
      recorded++;
      var n = totalNutrition(de.entries, catalog || {});
      totalCal += n.calories; sumP += n.protein; sumF += n.fat; sumC += n.carbs; sumFi += n.fiber; sumNa += n.sodium;
      var sc = nutrientScore(de.entries, catalog || {}, ct, nt);
      scoreSum += sc.score;
      if (n.calories >= ct * 0.85 && n.calories <= ct * 1.1) onTarget++;
      de.entries.forEach(function (e) {
        var d = catalog && catalog[e.dishId];
        if (d) dishCount[d.name] = (dishCount[d.name] || 0) + 1;
      });
    });
    var topDishes = Object.keys(dishCount).map(function (name) { return { name: name, count: dishCount[name] }; })
      .sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'); }).slice(0, 5);
    var avgScore = recorded ? Math.round(scoreSum / recorded) : 0;
    return {
      days: days.length, recordedDays: recorded,
      totalCalories: recorded ? totalCal : 0,
      avgCalories: recorded ? totalCal / recorded : 0,
      avgProtein: recorded ? sumP / recorded : 0,
      avgFat: recorded ? sumF / recorded : 0,
      avgCarbs: recorded ? sumC / recorded : 0,
      avgFiber: recorded ? sumFi / recorded : 0,
      avgSodium: recorded ? sumNa / recorded : 0,
      avgScore: avgScore,
      level: avgScore >= 85 ? '优秀' : (avgScore >= 70 ? '良好' : (avgScore >= 50 ? '一般' : '需改善')),
      onTargetDays: onTarget,
      topDishes: topDishes,
      calorieTarget: ct, nutrientTargets: nt
    };
  }

  /* ---------- 分享码：UTF-8 安全的精简 base64 ---------- */
  var B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function utf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
        var c2 = str.charCodeAt(++i);
        c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xC0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c < 0x10000) { out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
      else { out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return out;
  }
  function bytesUtf8(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length;) {
      var b = bytes[i++];
      if (b < 0x80) out += String.fromCharCode(b);
      else if (b >= 0xC0 && b < 0xE0) {
        out += String.fromCharCode(((b & 31) << 6) | (bytes[i++] & 63));
      } else if (b >= 0xE0 && b < 0xF0) {
        var cp = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
        out += String.fromCharCode(cp);
      } else {
        var cp2 = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
        cp2 -= 0x10000;
        out += String.fromCharCode(0xD800 + (cp2 >> 10), 0xDC00 + (cp2 & 1023));
      }
    }
    return out;
  }
  function b64EncodeBytes(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i += 3) {
      var b0 = bytes[i], b1 = bytes[i + 1], b2 = bytes[i + 2];
      out += B64_CHARS[b0 >> 2];
      out += B64_CHARS[((b0 & 3) << 4) | ((b1 || 0) >> 4)];
      out += i + 1 < bytes.length ? B64_CHARS[((b1 & 15) << 2) | ((b2 || 0) >> 6)] : '=';
      out += i + 2 < bytes.length ? B64_CHARS[b2 & 63] : '=';
    }
    return out;
  }
  function b64DecodeBytes(str) {
    var clean = String(str || '').replace(/[^A-Za-z0-9+/=]/g, '');
    var out = [];
    for (var i = 0; i < clean.length; i += 4) {
      var a = B64_CHARS.indexOf(clean[i]), b = B64_CHARS.indexOf(clean[i + 1]);
      var c = clean[i + 2] === '=' ? -1 : B64_CHARS.indexOf(clean[i + 2]);
      var d = clean[i + 3] === '=' ? -1 : B64_CHARS.indexOf(clean[i + 3]);
      if (a < 0 || b < 0) break;
      out.push((a << 2) | (b >> 4));
      if (c >= 0) out.push(((b & 15) << 4) | (c >> 2));
      if (c >= 0 && d >= 0) out.push(((c & 3) << 6) | d);
    }
    return out;
  }
  function encodeShareCode(payload) {
    try { return 'SR1-' + b64EncodeBytes(utf8Bytes(JSON.stringify(payload))); }
    catch (e) { return ''; }
  }
  function decodeShareCode(code) {
    try {
      var s = String(code == null ? '' : code).replace(/\s+/g, '');
      if (s.indexOf('SR1-') !== 0) return null;
      var obj = JSON.parse(bytesUtf8(b64DecodeBytes(s.slice(4))));
      return obj && typeof obj === 'object' ? obj : null;
    } catch (e) { return null; }
  }

  /* ==================== 单位换算（成本估算 / 库存合并共用） ==================== */
  var MASS_UNITS = { g: 1, '克': 1, kg: 1000, '千克': 1000, '公斤': 1000, '斤': 500, '两': 50 };
  var VOLUME_UNITS = { ml: 1, '毫升': 1, l: 1000, '升': 1000 };
  var COUNT_UNITS = {
    '个': 1, '只': 1, '颗': 1, '粒': 1, '枚': 1, '根': 1, '条': 1, '块': 1, '片': 1, '瓣': 1, '头': 1, '棵': 1, '朵': 1,
    '把': 1, '束': 1, '串': 1, '张': 1, '支': 1, '盒': 1, '瓶': 1, '袋': 1, '包': 1, '罐': 1, '听': 1, '杯': 1, '碗': 1, '份': 1
  };
  var _defaultIngDb = null;
  function defaultIngDb() { return _defaultIngDb || (_defaultIngDb = makeIngredientDb()); }
  function unitOf(u) { var s = String(u == null ? '' : u).trim(); return s === 'L' ? 'l' : s; }
  /* 把数量 + 单位换算成克：质量/体积按密度，count 单位按食材库 gramPerUnit（defaultCount 可给默认个重）；未知返回 null */
  function unitToGrams(amount, unit, rec, defaultCount) {
    var u = unitOf(unit), a = parseFloat(amount);
    if (!isFinite(a)) return null;
    if (MASS_UNITS[u] != null) return a * MASS_UNITS[u];
    if (VOLUME_UNITS[u] != null) return a * VOLUME_UNITS[u] * (rec && rec.density > 0 ? rec.density : 1);
    if (COUNT_UNITS[u] != null) {
      var g = rec && rec.gramPerUnit > 0 ? rec.gramPerUnit : (defaultCount || 0);
      return g > 0 ? a * g : null;
    }
    return null;
  }
  function gramsToUnit(grams, unit, rec) {
    var u = unitOf(unit), g = parseFloat(grams);
    if (!isFinite(g)) return null;
    if (MASS_UNITS[u] != null) return g / MASS_UNITS[u];
    if (VOLUME_UNITS[u] != null) return g / (VOLUME_UNITS[u] * (rec && rec.density > 0 ? rec.density : 1));
    if (COUNT_UNITS[u] != null) {
      var per = rec && rec.gramPerUnit > 0 ? rec.gramPerUnit : 0;
      return per > 0 ? g / per : null;
    }
    return null;
  }
  /* 把 fromUnit 的数量换算成 toUnit；同单位直接返回，不可换算返回 null */
  function convertAmount(name, amount, fromUnit, toUnit) {
    var a = parseFloat(amount);
    if (!isFinite(a) || a < 0) return null;
    var f = unitOf(fromUnit), t = unitOf(toUnit);
    if (f === t) return a;
    if (!f || !t) return null;
    var rec = findIngredient(name, defaultIngDb());
    var g = unitToGrams(a, f, rec, 0);
    if (g == null) return null;
    var out = gramsToUnit(g, t, rec);
    if (out == null || !isFinite(out)) return null;
    return Math.round(out * 100) / 100;
  }
  function unitPriority(u) { return u === 'g' ? 0 : u === 'ml' ? 1 : 2; }
  /* 推断某种食材在菜谱库里的常用单位（出现次数最多；并列优先 g / ml；自定义菜与模板兜底） */
  function ingredientUnitForName(name, catalog) {
    var key = normIngredientName(name);
    if (!key) return '份';
    var counts = {}, order = [], list = [];
    if (catalog) {
      Object.keys(catalog).forEach(function (k) { if (catalog[k]) list.push(catalog[k]); });
    } else {
      list = BUILTIN_DISHES;
    }
    list.forEach(function (d) {
      ((d && d.ingredients) || []).forEach(function (i) {
        if (normIngredientName(i.name) !== key) return;
        var u = (i.unit && String(i.unit).trim()) || 'g';
        if (counts[u] == null) { counts[u] = 0; order.push(u); }
        counts[u]++;
      });
    });
    if (order.length) {
      var best = order[0];
      order.forEach(function (u) {
        if (counts[u] > counts[best] || (counts[u] === counts[best] && unitPriority(u) < unitPriority(best))) best = u;
      });
      return best;
    }
    var tpl = findPantryTemplate(name);
    return tpl ? tpl.unit : '份';
  }

  /* ==================== 食材单价与成本估算 ==================== */
  function priceUnitLabel(unit) {
    var u = unitOf(unit) || '份';
    if (u === 'g') return '元/500g';
    if (u === 'ml') return '元/500ml';
    return '元/' + u;
  }
  function priceBasis(unit) { var u = unitOf(unit); return (u === 'g' || u === 'ml') ? 500 : 1; }
  function normalizePriceList(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (x) {
      if (!x) return;
      var name = normPantryName(typeof x === 'string' ? x : x.name);
      var price = parseFloat(x.price);
      if (!name || !isFinite(price) || price <= 0) return;
      price = Math.round(price * 100) / 100;
      var key = normIngredientName(name);
      var item = { name: name, price: price };
      var u = x.unit != null ? String(x.unit).trim() : '';
      if (u) item.unit = u;
      if (seen[key] != null) out[seen[key]] = item;
      else { seen[key] = out.length; out.push(item); }
    });
    return out;
  }
  function findIngredientPrice(priceList, name) {
    var key = normIngredientName(name);
    var list = Array.isArray(priceList) ? priceList : [];
    for (var i = 0; i < list.length; i++) if (normIngredientName(list[i].name) === key) return list[i];
    return null;
  }
  function pricePerGram(price, unit, name) {
    var rec = findIngredient(name, defaultIngDb());
    var g = unitToGrams(priceBasis(unit), unit, rec, 50);
    if (g == null || g <= 0) return null;
    return price / g;
  }
  /* 单价带保存时的单位：同单位直接按 500(g/ml) 或 1 计价；不同单位（如大虾按只定价、菜谱按 g）换算成克估算；
     旧数据没有 unit 字段时沿用「按食材自身单位」的旧口径 */
  function ingredientCost(priceList, name, amount, unit) {
    var p = findIngredientPrice(priceList, name);
    if (!p) return 0;
    var amt = parseFloat(amount);
    if (!isFinite(amt) || amt <= 0) return 0;
    var pUnit = p.unit || '';
    if (!pUnit || pUnit === unitOf(unit)) return p.price / priceBasis(unit) * amt;
    var rec = findIngredient(name, defaultIngDb());
    var ppg = pricePerGram(p.price, pUnit, name);
    var ag = unitToGrams(amt, unit, rec, 50);
    if (ppg != null && ag != null) return ppg * ag;
    return p.price / priceBasis(unit) * amt;
  }
  function dishCost(dish, priceList, servings) {
    if (!dish || !dish.ingredients) return 0;
    var sv = typeof servings === 'number' && servings > 0 ? servings : 1;
    var sum = 0;
    dish.ingredients.forEach(function (i) { sum += ingredientCost(priceList, i.name, i.amount, i.unit); });
    return sum * sv;
  }
  function entriesCost(entries, catalog, priceList) {
    var sum = 0;
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      var d = catalog && catalog[e.dishId];
      if (d) sum += dishCost(d, priceList, e.servings);
    });
    return sum;
  }
  function ingredientsCost(items, priceList) {
    var sum = 0;
    (Array.isArray(items) ? items : []).forEach(function (i) { sum += ingredientCost(priceList, i.name, i.amount, i.unit); });
    return sum;
  }
  function pricedIngredientCount(items, priceList) {
    var n = 0;
    (Array.isArray(items) ? items : []).forEach(function (i) { if (findIngredientPrice(priceList, i.name)) n++; });
    return n;
  }

  /* ==================== 文字识餐：从菜名 / 小票文本匹配菜谱 ==================== */
  var RECOG_FILLERS = {
    '合计': 1, '总计': 1, '小计': 1, '优惠': 1, '配送': 1, '配送费': 1, '包装': 1, '包装费': 1,
    '备注': 1, '订单': 1, '实付': 1, '应付': 1, '已付': 1, '元': 1, '份': 1, '数量': 1,
    '商品': 1, '名称': 1, '堂食': 1, '外卖': 1, '打包': 1, '谢谢': 1, '谢谢惠顾': 1, '欢迎光临': 1
  };
  /* 常见同义写法统一到菜谱库用词（对菜名与输入文本同时生效）：西红柿炒鸡蛋 → 番茄炒蛋、拔丝地瓜 → 拔丝红薯 等 */
  var RECOG_CANON = [
    ['西红柿', '番茄'], ['马铃薯', '土豆'], ['洋芋', '土豆'], ['卷心菜', '包菜'], ['圆白菜', '包菜'],
    ['菜花', '花菜'], ['芫荽', '香菜'], ['地瓜', '红薯'], ['番薯', '红薯'], ['柿子椒', '青椒'],
    ['青菜', '油菜'], ['鸡胸肉', '鸡胸'], ['猪里脊', '里脊'], ['五花肉', '五花'],
    ['鸡蛋', '蛋']
  ];
  var RECOG_SKIP = /[\s·•.,，、:：;；!！?？'"“”‘’()（）\[\]【】\-_/\\+~～]/;
  function normTextName(s) {
    return String(s == null ? '' : s).replace(/[\s·•.,，、:：;；!！?？'"“”‘’()（）\[\]【】\-_/\\+]/g, '').toLowerCase();
  }
  /* 归一化并保留「归一化字符 → 原文下标」映射，便于匹配后回原文解析份数 */
  function normalizeRecogText(src) {
    var chars = [], map = [];
    for (var i = 0; i < src.length; i++) {
      var ch = src.charAt(i);
      if (RECOG_SKIP.test(ch)) continue;
      chars.push(ch.toLowerCase()); map.push(i);
    }
    var text = chars.join('');
    RECOG_CANON.forEach(function (pair) {
      var from = pair[0], to = pair[1], idx = 0, at;
      while ((at = text.indexOf(from, idx)) >= 0) {
        var rm = [];
        for (var k = 0; k < to.length; k++) rm.push(k === to.length - 1 ? map[at + from.length - 1] : map[at]);
        text = text.slice(0, at) + to + text.slice(at + from.length);
        map = map.slice(0, at).concat(rm, map.slice(at + from.length));
        idx = at + to.length;
      }
    });
    return { text: text, map: map };
  }
  function recogCanonName(s) { return normalizeRecogText(String(s == null ? '' : s)).text; }
  function parseServingAfter(str) {
    var m = String(str || '').match(/^\s*[,，、:：;；\-]*\s*(?:[×xX*]\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:份|碗|盘|个|杯|块|只))/);
    if (!m) return { servings: 1, len: 0 };
    var v = parseFloat(m[1] || m[2]);
    if (!isFinite(v) || v <= 0 || v > 20) return { servings: 1, len: 0 };
    return { servings: v, len: m[0].length };
  }
  /* 从一段文本（菜名列表、外卖订单、小票文本）识别出菜谱库里的菜与份数（支持空格 / 标点 / 常见同义词） */
  function matchDishesFromText(text, catalog, opts) {
    var src = String(text == null ? '' : text);
    var norm = normalizeRecogText(src);
    var dishes = Object.keys(catalog || {}).map(function (k) { return catalog[k]; }).filter(Boolean);
    var byLen = dishes.map(function (d) {
      return { d: d, cn: recogCanonName(d.name) };
    }).filter(function (x) { return !!x.cn; }).sort(function (a, b) {
      return b.cn.length - a.cn.length || a.cn.localeCompare(b.cn, 'zh-CN');
    });
    var spans = [], rawItems = [];
    byLen.forEach(function (x) {
      var cn = x.cn, from = 0, at;
      while ((at = norm.text.indexOf(cn, from)) >= 0) {
        var endN = at + cn.length;
        var overlap = false;
        for (var i = 0; i < spans.length; i++) {
          if (at < spans[i].end && endN > spans[i].start) { overlap = true; break; }
        }
        if (!overlap) {
          spans.push({ start: at, end: endN });
          var endOrig = norm.map[endN - 1] + 1;
          var startOrig = norm.map[at];
          var after = src.slice(endOrig, endOrig + 14);
          var ps = parseServingAfter(after);
          rawItems.push({ dishId: x.d.id, name: x.d.name, servings: ps.servings, index: startOrig });
        }
        from = at + cn.length;
      }
    });
    rawItems.sort(function (a, b) { return a.index - b.index; });
    var items = [], seen = {};
    rawItems.forEach(function (it) {
      if (seen[it.dishId] == null) {
        seen[it.dishId] = items.length;
        items.push({ dishId: it.dishId, name: it.name, servings: it.servings, index: it.index });
      } else {
        items[seen[it.dishId]].servings += it.servings;
      }
    });
    var unmatched = [];
    var matchedCanon = items.map(function (it) { return recogCanonName(it.name); }).filter(Boolean);
    var parts = src.split(/[\n\r,，、;；。|/\\+\t]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    parts.forEach(function (p) {
      var cleaned = p
        .replace(/[¥￥]\s*\d+(?:\.\d+)?/g, ' ')
        .replace(/\d+(?:\.\d+)?\s*(?:元|块|份|碗|盘|个|只|杯|盒|瓶|听|串|根|g|克|ml|毫升|kg|千克|斤|两)?/g, ' ')
        .replace(/[×xX*]\s*\d+(?:\.\d+)?/g, ' ')
        .replace(/[（(].*?[)）]/g, ' ')
        .replace(/^[\s\d.、:：\-+*#]+/, '')
        .replace(/[\s\d.、:：\-+*#]+$/, '')
        .trim();
      if (!cleaned || RECOG_FILLERS[cleaned]) return;
      var partCanon = recogCanonName(p);
      for (var j = 0; j < matchedCanon.length; j++) {
        if (partCanon && partCanon.indexOf(matchedCanon[j]) >= 0) return;
      }
      if (unmatched.indexOf(cleaned) < 0) unmatched.push(cleaned);
    });
    return { items: items, unmatched: unmatched.slice(0, 8) };
  }

  /* ==================== 营养趋势（近 N 天） ==================== */
  function nutritionTrend(dayEntries, catalog, endDate, days) {
    days = Math.max(1, Math.min(90, parseInt(days, 10) || 7));
    var map = {};
    (Array.isArray(dayEntries) ? dayEntries : []).forEach(function (de) {
      if (de && isDateKey(de.date)) map[de.date] = Array.isArray(de.entries) ? de.entries : [];
    });
    var out = [];
    for (var i = days - 1; i >= 0; i--) {
      var date = shiftDate(endDate, -i);
      var es = map[date] || [];
      var n = totalNutrition(es, catalog || {});
      out.push({
        date: date, recorded: es.length > 0,
        calories: n.calories, protein: n.protein, fat: n.fat, carbs: n.carbs, fiber: n.fiber, sodium: n.sodium
      });
    }
    return out;
  }

  /* ==================== 常买食材模板（一键补齐冰箱） ==================== */
  var PANTRY_TEMPLATES = [
    { name: '鸡蛋', amount: 10, unit: '个', expireDays: 30 },
    { name: '牛奶', amount: 2, unit: '盒', expireDays: 7 },
    { name: '鸡胸肉', amount: 500, unit: 'g', expireDays: 3 },
    { name: '五花肉', amount: 500, unit: 'g', expireDays: 3 },
    { name: '西红柿', amount: 4, unit: '个', expireDays: 7 },
    { name: '土豆', amount: 4, unit: '个', expireDays: 14 },
    { name: '西兰花', amount: 2, unit: '颗', expireDays: 5 },
    { name: '胡萝卜', amount: 3, unit: '根', expireDays: 14 },
    { name: '豆腐', amount: 2, unit: '盒', expireDays: 3 },
    { name: '大米', amount: 2000, unit: 'g', expireDays: 180 },
    { name: '面条', amount: 500, unit: 'g', expireDays: 90 },
    { name: '生抽', amount: 1, unit: '瓶', expireDays: 365 }
  ];
  function restockPantryTemplates(pantryList, today, names) {
    var pantry = normalizePantryList(pantryList);
    var want = Array.isArray(names) && names.length ? names.map(normIngredientName) : null;
    var added = [], skipped = [];
    PANTRY_TEMPLATES.forEach(function (t) {
      if (want && want.indexOf(normIngredientName(t.name)) < 0) return;
      var key = normIngredientName(t.name), idx = -1;
      for (var i = 0; i < pantry.length; i++) if (normIngredientName(pantry[i].name) === key) { idx = i; break; }
      if (idx >= 0 && pantry[idx].amount > 0) { skipped.push(t.name); return; }
      var expire = isDateKey(today) && t.expireDays > 0 ? shiftDate(today, t.expireDays) : '';
      var item = { name: t.name, amount: t.amount, unit: t.unit };
      if (expire) item.expire = expire;
      if (idx >= 0) pantry[idx] = item; else pantry.push(item);
      added.push(t.name);
    });
    return { pantry: pantry, added: added, skipped: skipped };
  }
  function findPantryTemplate(name) {
    var key = normIngredientName(name);
    for (var i = 0; i < PANTRY_TEMPLATES.length; i++) if (normIngredientName(PANTRY_TEMPLATES[i].name) === key) return PANTRY_TEMPLATES[i];
    return null;
  }

  /* ==================== 备份间隔 / 家人采购清单 / 健康数据 ==================== */
  function backupDaysSince(meta, today) {
    if (!meta || !meta.lastExportAt) return -1;
    var d = new Date(meta.lastExportAt);
    if (isNaN(d.getTime())) return -1;
    var t = typeof today === 'string' && isDateKey(today) ? parseDate(today) : new Date();
    var a = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.max(0, Math.round((a - b) / 86400000));
  }
  function normalizeShoppingItems(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (x) {
      if (!x) return;
      var name = normPantryName(typeof x === 'string' ? x : x.name);
      if (!name) return;
      var amount = parseFloat(x.amount);
      if (!isFinite(amount) || amount < 0) amount = 0;
      var unit = (x.unit && String(x.unit).trim()) || 'g';
      var type = x.type === 'SEASONING' ? 'SEASONING' : 'MAIN';
      var key = normIngredientName(name) + '|' + unit + '|' + type;
      if (seen[key] == null) { seen[key] = out.length; out.push({ name: name, amount: amount, unit: unit, type: type }); }
      else out[seen[key]].amount += amount;
    });
    return out;
  }
  function normalizeHealthLog(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function (d) {
      if (!isDateKey(d) || !raw[d] || typeof raw[d] !== 'object') return;
      var steps = Math.max(0, Math.round(parseFloat(raw[d].steps) || 0));
      var active = Math.max(0, Math.round(parseFloat(raw[d].activeKcal) || 0));
      if (steps > 0 || active > 0) out[d] = { steps: steps, activeKcal: active };
    });
    return out;
  }

  function normalizeEntries(arr) {
    var entries = [];
    (Array.isArray(arr) ? arr : []).forEach(function (o) {
      if (!o || !o.dishId) return;
      entries.push({
        dishId: o.dishId,
        servings: typeof o.servings === 'number' && o.servings > 0 ? o.servings : 1,
        mealType: o.mealType ? mealFrom(o.mealType).key : MealType.LUNCH.key
      });
    });
    return entries;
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
    /* ---------- 冰箱库存（家里有什么） ---------- */
    pantry: function () {
      var raw = this.storage.getItem(KEY_PANTRY);
      if (!raw) return [];
      try { return normalizePantryList(JSON.parse(raw)); } catch (e) { return []; }
    },
    setPantry: function (list) {
      var norm = normalizePantryList(list);
      if (norm.length) this.storage.setItem(KEY_PANTRY, JSON.stringify(norm));
      else this.storage.removeItem(KEY_PANTRY);
      return norm;
    },
    addPantryItem: function (item) {
      var name = normPantryName(item && (typeof item === 'string' ? item : item.name));
      if (!name) return null;
      var list = this.pantry();
      var amount = parseFloat(item && item.amount);
      if (!isFinite(amount) || amount < 0) amount = 0;
      var unit = (item && item.unit && String(item.unit).trim()) || 'g';
      var expireIn = item && typeof item.expire === 'string' ? item.expire.trim() : '';
      var key = normIngredientName(name);
      var found = false;
      for (var i = 0; i < list.length; i++) {
        if (normIngredientName(list[i].name) !== key) continue;
        list[i].name = name;
        // 已有记录且本次填了数量：已有具体数量则累加，原先不限量则改为该数量；本次未填数量：改为不限量（0）
        if (amount > 0) list[i].amount = list[i].amount > 0 ? list[i].amount + amount : amount;
        else list[i].amount = 0;
        list[i].unit = unit;
        if (expireIn) { if (isDateKey(expireIn)) list[i].expire = expireIn; else delete list[i].expire; }
        found = true;
        break;
      }
      if (!found) {
        var ni = { name: name, amount: amount, unit: unit };
        if (isDateKey(expireIn)) ni.expire = expireIn;
        list.push(ni);
      }
      return this.setPantry(list);
    },
    removePantryItem: function (name) {
      var key = normIngredientName(name);
      var list = this.pantry().filter(function (p) { return normIngredientName(p.name) !== key; });
      return this.setPantry(list);
    },
    clearPantry: function () { this.storage.removeItem(KEY_PANTRY); this.storage.removeItem(KEY_PANTRY_UNDO); },
    /* ---------- 冰箱库存：自动扣减与撤销 ---------- */
    autoDeductPantry: function () { return this.storage.getItem(KEY_AUTO_DEDUCT) !== '0'; },
    setAutoDeductPantry: function (on) { this.storage.setItem(KEY_AUTO_DEDUCT, on ? '1' : '0'); },
    deductPantryForDish: function (dish, servings) {
      if (!dish || !Array.isArray(dish.ingredients) || !dish.ingredients.length) return [];
      var before = this.pantry();
      var res = deductPantry(before, dish.ingredients, servings);
      if (!res.changes.length) return [];
      this.setPantry(res.pantry);
      this.storage.setItem(KEY_PANTRY_UNDO, JSON.stringify({
        label: dish.name || '', at: new Date().toISOString(), pantry: before, changes: res.changes
      }));
      return res.changes;
    },
    lastPantryDeduct: function () {
      var raw = this.storage.getItem(KEY_PANTRY_UNDO);
      if (!raw) return null;
      try { var o = JSON.parse(raw); return o && Array.isArray(o.pantry) ? o : null; } catch (e) { return null; }
    },
    undoPantryDeduct: function () {
      var last = this.lastPantryDeduct();
      if (!last) return null;
      this.setPantry(last.pantry);
      this.storage.removeItem(KEY_PANTRY_UNDO);
      return last;
    },
    /* ---------- 一周菜单规划 ---------- */
    weekPlanAll: function () {
      var raw = safeParseObject(this.storage.getItem(KEY_WEEK_PLAN));
      var out = {};
      Object.keys(raw).forEach(function (date) {
        if (!isDateKey(date)) return;
        var entries = normalizeEntries(raw[date]);
        if (entries.length) out[date] = entries;
      });
      return out;
    },
    _writeWeekPlan: function (map) {
      if (map && Object.keys(map).length) this.storage.setItem(KEY_WEEK_PLAN, JSON.stringify(map));
      else this.storage.removeItem(KEY_WEEK_PLAN);
    },
    getPlanDay: function (date) {
      var all = this.weekPlanAll();
      return all[date] ? all[date] : [];
    },
    savePlanDay: function (date, entries) {
      var all = this.weekPlanAll();
      var list = normalizeEntries(entries);
      if (list.length) all[date] = list; else delete all[date];
      this._writeWeekPlan(all);
      return list;
    },
    addPlanDish: function (date, dishId, servings, mealType) {
      servings = servings == null ? 1 : servings;
      mealType = mealType || MealType.LUNCH.key;
      var list = this.getPlanDay(date), idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].dishId === dishId && list[i].mealType === mealType) { idx = i; break; }
      }
      if (idx >= 0) list[idx].servings += servings;
      else list.push({ dishId: dishId, servings: servings, mealType: mealType });
      this.savePlanDay(date, list);
      return list;
    },
    removePlanDish: function (date, dishId, mealType) {
      var rest = this.getPlanDay(date).filter(function (e) {
        return !(e.dishId === dishId && (mealType == null || e.mealType === mealType));
      });
      this.savePlanDay(date, rest);
      return rest;
    },
    clearPlanDay: function (date) {
      var all = this.weekPlanAll();
      delete all[date];
      this._writeWeekPlan(all);
    },
    /* ---------- 体重与目标 ---------- */
    weightLog: function () {
      var raw = safeParseArray(this.storage.getItem(KEY_WEIGHT_LOG));
      var seen = {};
      raw.forEach(function (o) {
        if (!o || !isDateKey(o.date)) return;
        var w = parseFloat(o.weight);
        if (!isFinite(w) || w < 20 || w > 400) return;
        seen[o.date] = Math.round(w * 10) / 10;
      });
      return Object.keys(seen).sort().map(function (d) { return { date: d, weight: seen[d] }; });
    },
    addWeight: function (date, weight) {
      if (!isDateKey(date)) return null;
      var w = parseFloat(weight);
      if (!isFinite(w) || w < 20 || w > 400) return null;
      w = Math.round(w * 10) / 10;
      var map = {}, log = this.weightLog();
      log.forEach(function (o) { map[o.date] = o.weight; });
      map[date] = w;
      var list = Object.keys(map).sort().map(function (d) { return { date: d, weight: map[d] }; });
      this.storage.setItem(KEY_WEIGHT_LOG, JSON.stringify(list));
      return list;
    },
    removeWeight: function (date) {
      var list = this.weightLog().filter(function (o) { return o.date !== date; });
      if (list.length) this.storage.setItem(KEY_WEIGHT_LOG, JSON.stringify(list));
      else this.storage.removeItem(KEY_WEIGHT_LOG);
      return list;
    },
    weightGoal: function () {
      var raw = safeParseObject(this.storage.getItem(KEY_WEIGHT_GOAL));
      var key = 'MAINTAIN';
      for (var i = 0; i < CALORIE_GOALS.length; i++) if (CALORIE_GOALS[i].key === raw.key) { key = raw.key; break; }
      var target = parseFloat(raw.target);
      if (!isFinite(target) || target <= 0) target = 0;
      return { key: key, target: Math.round(target * 10) / 10 };
    },
    setWeightGoal: function (goal) {
      var cur = this.weightGoal();
      if (goal && typeof goal === 'object') {
        if (goal.key) {
          for (var i = 0; i < CALORIE_GOALS.length; i++) if (CALORIE_GOALS[i].key === goal.key) cur.key = goal.key;
        }
        if (goal.target != null) {
          var t = parseFloat(goal.target);
          cur.target = isFinite(t) && t > 0 ? Math.round(t * 10) / 10 : 0;
        }
      }
      this.storage.setItem(KEY_WEIGHT_GOAL, JSON.stringify(cur));
      return cur;
    },
    latestWeight: function () {
      var log = this.weightLog();
      return log.length ? log[log.length - 1] : null;
    },
    /* ---------- 忌口 / 过敏过滤 ---------- */
    dietFilters: function () {
      var raw = safeParseArray(this.storage.getItem(KEY_DIET_FILTERS));
      return normalizeDietFilters(raw);
    },
    setDietFilters: function (list) {
      var norm = normalizeDietFilters(list);
      if (norm.length) this.storage.setItem(KEY_DIET_FILTERS, JSON.stringify(norm));
      else this.storage.removeItem(KEY_DIET_FILTERS);
      return norm;
    },
    /* ---------- 分餐 / 整日整周复制 ---------- */
    copyDay: function (fromDate, toDate) {
      var src = this.getDay(fromDate), n = 0;
      var self = this;
      src.forEach(function (e) { self.addDish(toDate, e.dishId, e.servings, e.mealType); n++; });
      return n;
    },
    copyWeek: function (fromStart, toStart) {
      var total = 0;
      for (var i = 0; i < 7; i++) {
        total += this.copyDay(shiftDate(fromStart, i), shiftDate(toStart, i));
      }
      return total;
    },
    /* ---------- 分享码：导出自定义菜 + 一周菜单（可选待买清单 / 冰箱库存） ---------- */
    sharePayload: function (opts) {
      opts = opts || {};
      var payload = {
        app: 'daily-recipe', v: 1,
        dishes: this.customDishes().map(dishToJson),
        weekPlan: this.weekPlanAll()
      };
      if (Array.isArray(opts.shopping) && opts.shopping.length) payload.shopping = normalizeShoppingItems(opts.shopping);
      if (Array.isArray(opts.pantry) && opts.pantry.length) payload.pantry = normalizePantryList(opts.pantry);
      return payload;
    },
    importSharePayload: function (payload) {
      if (!payload || typeof payload !== 'object') return { dishes: 0, planDays: 0, planEntries: 0 };
      var addedDishes = 0, addedPlanDays = 0, addedPlanEntries = 0;
      var self = this;
      if (Array.isArray(payload.dishes)) {
        payload.dishes.forEach(function (raw) {
          var d = dishFromJson(raw);
          if (!d) return;
          d.custom = true;
          d.id = d.id || ('custom_' + Date.now() + '_' + addedDishes);
          var exists = self.customDishes().some(function (x) { return x.id === d.id; });
          self.saveCustomDish(d);
          if (!exists) addedDishes++;
        });
      }
      if (payload.weekPlan && typeof payload.weekPlan === 'object') {
        Object.keys(payload.weekPlan).forEach(function (date) {
          if (!isDateKey(date)) return;
          var incoming = normalizeEntries(payload.weekPlan[date]);
          if (!incoming.length) return;
          var cur = self.getPlanDay(date), changed = false;
          incoming.forEach(function (e) {
            var found = false;
            for (var i = 0; i < cur.length; i++) {
              if (cur[i].dishId === e.dishId && cur[i].mealType === e.mealType) {
                found = true;
                if (e.servings > cur[i].servings) { cur[i].servings = e.servings; changed = true; addedPlanEntries++; }
                break;
              }
            }
            if (!found) { cur.push({ dishId: e.dishId, servings: e.servings, mealType: e.mealType }); changed = true; addedPlanEntries++; }
          });
          if (changed) { self.savePlanDay(date, cur); addedPlanDays++; }
        });
      }
      var addedShopping = 0, mergedPantry = 0;
      if (Array.isArray(payload.shopping)) {
        var curFam = self.familyShopping();
        normalizeShoppingItems(payload.shopping).forEach(function (item) {
          if (pantryCovers(self.pantry(), item.name, item.amount, item.unit)) return;
          var found = false;
          for (var fi = 0; fi < curFam.length; fi++) {
            if (normIngredientName(curFam[fi].name) === normIngredientName(item.name) && curFam[fi].unit === item.unit) {
              found = true;
              if (item.amount > curFam[fi].amount) { curFam[fi].amount = item.amount; addedShopping++; }
              break;
            }
          }
          if (!found) { curFam.push(item); addedShopping++; }
        });
        self.setFamilyShopping(curFam);
      }
      if (Array.isArray(payload.pantry)) {
        var curPm = self.pantry();
        normalizePantryList(payload.pantry).forEach(function (pp) {
          var pk = normIngredientName(pp.name), idxP = -1;
          for (var pi = 0; pi < curPm.length; pi++) if (normIngredientName(curPm[pi].name) === pk) { idxP = pi; break; }
          if (idxP < 0) { curPm.push(pp); mergedPantry++; }
          else if (pp.unit === curPm[idxP].unit && pp.amount > curPm[idxP].amount) { curPm[idxP].amount = pp.amount; mergedPantry++; }
        });
        self.setPantry(curPm);
      }
      return { dishes: addedDishes, planDays: addedPlanDays, planEntries: addedPlanEntries, shopping: addedShopping, pantry: mergedPantry };
    },
    /* ---------- 每日营养目标（蛋白/脂肪/碳水/纤维/钠） ---------- */
    nutrientTargets: function () {
      var raw = this.storage.getItem(KEY_NUTRIENT_TARGETS);
      var obj = null;
      if (raw) { try { obj = JSON.parse(raw); } catch (e) { obj = null; } }
      return normalizeNutrientTargets(obj);
    },
    setNutrientTargets: function (partial) {
      var cur = this.nutrientTargets();
      if (partial && typeof partial === 'object') {
        NUTRIENT_TARGET_KEYS.forEach(function (k) {
          if (partial[k] == null) return;
          var v = parseFloat(partial[k]);
          if (isFinite(v) && v > 0) cur[k] = v;
        });
      }
      this.storage.setItem(KEY_NUTRIENT_TARGETS, JSON.stringify(cur));
      return cur;
    },
    resetNutrientTargets: function () { this.storage.removeItem(KEY_NUTRIENT_TARGETS); },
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
    /* ---------- 菜谱明细管理：内置菜的本地修改（覆盖值） ---------- */
    dishOverrides: function () {
      var raw = safeParseObject(this.storage.getItem(KEY_DISH_OVERRIDES));
      var out = {};
      Object.keys(raw).forEach(function (id) {
        var d = dishOverrideFromJson(raw[id], id);
        if (d) out[d.id] = d;
      });
      return out;
    },
    _writeDishOverrides: function (map) {
      var raw = {};
      Object.keys(map || {}).forEach(function (id) { raw[id] = dishOverrideToJson(map[id]); });
      if (Object.keys(raw).length) this.storage.setItem(KEY_DISH_OVERRIDES, JSON.stringify(raw));
      else this.storage.removeItem(KEY_DISH_OVERRIDES);
    },
    dishCatalog: function () {
      var all = BUILTIN_DISHES.concat(this.customDishes());
      var map = {};
      all.forEach(function (d) { map[d.id] = d; });
      var over = this.dishOverrides();
      Object.keys(over).forEach(function (id) {
        if (map[id] && !map[id].custom) map[id] = over[id];
      });
      return map;
    },
    /* 保存菜谱明细：自定义菜直接更新；内置菜写成本地覆盖，不改内置原始数据。
       返回 'custom' / 'override'，无效菜品返回 ''。 */
    saveDishDetails: function (d) {
      if (!d || !d.id || typeof d.name !== 'string' || !d.name.trim()) return '';
      d = Object.assign({}, d, { name: d.name.trim() });
      var isCustom = this.customDishes().some(function (x) { return x.id === d.id; });
      if (isCustom) {
        var stored = Object.assign({}, d, { custom: true });
        delete stored.overridden;
        this.saveCustomDish(stored);
        return 'custom';
      }
      var isBuiltin = BUILTIN_DISHES.some(function (x) { return x.id === d.id; });
      if (!isBuiltin) return '';
      var map = this.dishOverrides();
      map[d.id] = Object.assign({}, d, { custom: false, overridden: true });
      this._writeDishOverrides(map);
      return 'override';
    },
    resetDishDetail: function (dishId) {
      var map = this.dishOverrides();
      if (!map[dishId]) return false;
      delete map[dishId];
      this._writeDishOverrides(map);
      return true;
    },
    resetAllDishOverrides: function () { this.storage.removeItem(KEY_DISH_OVERRIDES); },
    /* 保存菜谱做法步骤（保留其他明细：菜名/营养/食材/标签） */
    saveDishSteps: function (dishId, patch) {
      var cur = this.dishCatalog()[dishId];
      if (!cur) return '';
      var p = patch || {};
      var steps = normalizeSteps(p.steps !== undefined ? p.steps : cur.steps);
      var cookMinutes = normalizeCookMinutes(p.cookMinutes !== undefined ? p.cookMinutes : cur.cookMinutes);
      var difficulty = normalizeDifficulty(p.difficulty !== undefined ? p.difficulty : cur.difficulty);
      return this.saveDishDetails({
        id: cur.id, name: cur.name, category: cur.category, nutrition: cur.nutrition,
        ingredients: cur.ingredients, tags: cur.tags || [], custom: !!cur.custom,
        steps: steps, cookMinutes: cookMinutes, difficulty: difficulty
      });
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
    /* ---------- 食材单价与成本 ---------- */
    ingredientPrices: function () {
      return normalizePriceList(safeParseArray(this.storage.getItem(KEY_ING_PRICES)));
    },
    setIngredientPrices: function (list) {
      var norm = normalizePriceList(list);
      if (norm.length) this.storage.setItem(KEY_ING_PRICES, JSON.stringify(norm));
      else this.storage.removeItem(KEY_ING_PRICES);
      return norm;
    },
    setIngredientPrice: function (name, price, unit) {
      var nm = normPantryName(name);
      var p = parseFloat(price);
      var list = this.ingredientPrices().filter(function (x) { return normIngredientName(x.name) !== normIngredientName(nm); });
      if (nm && isFinite(p) && p > 0) {
        var u = String(unit == null ? '' : unit).trim() || ingredientUnitForName(nm, this.dishCatalog());
        list.push({ name: nm, price: Math.round(p * 100) / 100, unit: u });
      }
      return this.setIngredientPrices(list);
    },
    clearIngredientPrices: function () { this.storage.removeItem(KEY_ING_PRICES); },
    /* ---------- 健康数据（Health Connect 同步记录） ---------- */
    healthEnabled: function () { return this.storage.getItem(KEY_HEALTH_ENABLED) === '1'; },
    setHealthEnabled: function (on) {
      if (on) this.storage.setItem(KEY_HEALTH_ENABLED, '1'); else this.storage.removeItem(KEY_HEALTH_ENABLED);
      return !!on;
    },
    healthLog: function () { return normalizeHealthLog(safeParseObject(this.storage.getItem(KEY_HEALTH_LOG))); },
    healthDay: function (date) { return this.healthLog()[date] || null; },
    saveHealthDay: function (date, data) {
      if (!isDateKey(date)) return null;
      var steps = parseFloat(data && data.steps), active = parseFloat(data && data.activeKcal);
      steps = isFinite(steps) && steps > 0 ? Math.round(steps) : 0;
      active = isFinite(active) && active > 0 ? Math.round(active) : 0;
      var map = this.healthLog();
      if (steps <= 0 && active <= 0) delete map[date];
      else map[date] = { steps: steps, activeKcal: active };
      if (Object.keys(map).length) this.storage.setItem(KEY_HEALTH_LOG, JSON.stringify(map));
      else this.storage.removeItem(KEY_HEALTH_LOG);
      return map[date] || null;
    },
    /* 开启健康同步后，当天的活动消耗可计入建议摄入（基础目标 + 活动消耗） */
    effectiveCalorieTarget: function (date) {
      var base = this.calorieTarget();
      if (!this.healthEnabled()) return base;
      var h = this.healthDay(date);
      return h && h.activeKcal > 0 ? base + h.activeKcal : base;
    },
    /* ---------- 备份元数据 / 备份提醒 ---------- */
    backupMeta: function () {
      var raw = safeParseObject(this.storage.getItem(KEY_BACKUP_META));
      return { lastExportAt: typeof raw.lastExportAt === 'string' ? raw.lastExportAt : '' };
    },
    recordBackup: function () {
      var meta = this.backupMeta();
      meta.lastExportAt = new Date().toISOString();
      this.storage.setItem(KEY_BACKUP_META, JSON.stringify(meta));
      return meta;
    },
    backupRemindEnabled: function () { return this.storage.getItem(KEY_BACKUP_REMIND) !== '0'; },
    setBackupRemindEnabled: function (on) {
      if (on) this.storage.removeItem(KEY_BACKUP_REMIND); else this.storage.setItem(KEY_BACKUP_REMIND, '0');
      return !!on;
    },
    backupDaysSince: function (today) { return backupDaysSince(this.backupMeta(), today || todayStr()); },
    /* ---------- 家人分享的采购清单（分享码导入） ---------- */
    familyShopping: function () { return normalizeShoppingItems(safeParseArray(this.storage.getItem(KEY_FAMILY_SHOPPING))); },
    setFamilyShopping: function (list) {
      var norm = normalizeShoppingItems(list);
      if (norm.length) this.storage.setItem(KEY_FAMILY_SHOPPING, JSON.stringify(norm));
      else this.storage.removeItem(KEY_FAMILY_SHOPPING);
      return norm;
    },
    clearFamilyShopping: function () { this.storage.removeItem(KEY_FAMILY_SHOPPING); },
    /* ---------- 桌面小组件配置 ---------- */
    widgetConfig: function () {
      var raw = safeParseObject(this.storage.getItem(KEY_WIDGET_CONFIG));
      return { style: ['nutrition', 'shopping', 'quick'].indexOf(raw.style) >= 0 ? raw.style : 'nutrition' };
    },
    setWidgetConfig: function (patch) {
      var cur = this.widgetConfig();
      if (patch && ['nutrition', 'shopping', 'quick'].indexOf(patch.style) >= 0) cur.style = patch.style;
      this.storage.setItem(KEY_WIDGET_CONFIG, JSON.stringify(cur));
      return cur;
    },
    /* ---------- 常买食材模板：一键补齐冰箱 ---------- */
    restockPantry: function (names, today) {
      var res = restockPantryTemplates(this.pantry(), today || todayStr(), names);
      var saved = this.setPantry(res.pantry);
      return { added: res.added, skipped: res.skipped, pantry: saved };
    },
    exportData: function () {
      var root = {
        _version: BACKUP_VERSION,
        _exportedAt: new Date().toISOString(),
        _calorie_target: String(this.calorieTarget()),
        _nutrition_mode: this.nutritionMode()
      };
      root[KEY_CUSTOM_DISHES] = this.customDishes().map(dishToJson);
      root[KEY_DISH_OVERRIDES] = (function (m) {
        var o = {};
        Object.keys(m).forEach(function (id) { o[id] = dishOverrideToJson(m[id]); });
        return o;
      })(this.dishOverrides());
      root[KEY_FAVORITES] = this.favorites();
      root[KEY_INGREDIENTS] = this.ingredientOverrides();
      root[KEY_PANTRY] = this.pantry();
      root[KEY_NUTRIENT_TARGETS] = this.nutrientTargets();
      root[KEY_WEEK_PLAN] = this.weekPlanAll();
      root[KEY_WEIGHT_LOG] = this.weightLog();
      root[KEY_WEIGHT_GOAL] = this.weightGoal();
      root[KEY_DIET_FILTERS] = this.dietFilters();
      root[KEY_AUTO_DEDUCT] = this.autoDeductPantry() ? '1' : '0';
      root[KEY_ING_PRICES] = this.ingredientPrices();
      root[KEY_HEALTH_LOG] = this.healthLog();
      root[KEY_HEALTH_ENABLED] = this.healthEnabled() ? '1' : '0';
      root[KEY_BACKUP_META] = this.backupMeta();
      root[KEY_BACKUP_REMIND] = this.backupRemindEnabled() ? '1' : '0';
      root[KEY_FAMILY_SHOPPING] = this.familyShopping();
      root[KEY_WIDGET_CONFIG] = this.widgetConfig();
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
        var ovRaw = root[KEY_DISH_OVERRIDES];
        var ovMap = {};
        if (ovRaw && typeof ovRaw === 'object' && !Array.isArray(ovRaw)) {
          Object.keys(ovRaw).forEach(function (id) {
            if (!BUILTIN_DISHES.some(function (b) { return b.id === id; })) return;
            var od = dishOverrideFromJson(ovRaw[id], id);
            if (od && od.id === id) ovMap[id] = od;
          });
        }
        this._writeDishOverrides(ovMap);
        if (Array.isArray(root[KEY_FAVORITES])) {
          this.storage.setItem(KEY_FAVORITES, JSON.stringify(root[KEY_FAVORITES].filter(function (x) { return typeof x === 'string'; })));
        }
        var target = root[KEY_CALORIE_TARGET] != null ? parseFloat(root[KEY_CALORIE_TARGET]) : NaN;
        if (isFinite(target) && target > 0) this.setCalorieTarget(target);
        if (root[KEY_INGREDIENTS] && typeof root[KEY_INGREDIENTS] === 'object') {
          this.storage.setItem(KEY_INGREDIENTS, JSON.stringify(root[KEY_INGREDIENTS]));
        }
        if (Array.isArray(root[KEY_PANTRY])) {
          this.setPantry(root[KEY_PANTRY]);
        }
        if (root[KEY_NUTRIENT_TARGETS] && typeof root[KEY_NUTRIENT_TARGETS] === 'object' && !Array.isArray(root[KEY_NUTRIENT_TARGETS])) {
          this.storage.setItem(KEY_NUTRIENT_TARGETS, JSON.stringify(normalizeNutrientTargets(root[KEY_NUTRIENT_TARGETS])));
        }
        if (root[KEY_WEEK_PLAN] && typeof root[KEY_WEEK_PLAN] === 'object' && !Array.isArray(root[KEY_WEEK_PLAN])) {
          var wp = {};
          var selfWp = this;
          Object.keys(root[KEY_WEEK_PLAN]).forEach(function (dt) {
            if (!isDateKey(dt)) return;
            var es = normalizeEntries(root[KEY_WEEK_PLAN][dt]);
            if (es.length) wp[dt] = es;
          });
          this._writeWeekPlan(wp);
        }
        if (Array.isArray(root[KEY_WEIGHT_LOG])) {
          var wlMap = {};
          root[KEY_WEIGHT_LOG].forEach(function (o) {
            if (!o || !isDateKey(o.date)) return;
            var w = parseFloat(o.weight);
            if (isFinite(w) && w >= 20 && w <= 400) wlMap[o.date] = Math.round(w * 10) / 10;
          });
          var wl = Object.keys(wlMap).sort().map(function (dt) { return { date: dt, weight: wlMap[dt] }; });
          if (wl.length) this.storage.setItem(KEY_WEIGHT_LOG, JSON.stringify(wl));
        }
        if (root[KEY_WEIGHT_GOAL] && typeof root[KEY_WEIGHT_GOAL] === 'object') {
          this.setWeightGoal(root[KEY_WEIGHT_GOAL]);
        }
        if (Array.isArray(root[KEY_DIET_FILTERS])) {
          this.setDietFilters(root[KEY_DIET_FILTERS]);
        }
        if (root[KEY_AUTO_DEDUCT] === '0' || root[KEY_AUTO_DEDUCT] === '1') {
          this.setAutoDeductPantry(root[KEY_AUTO_DEDUCT] === '1');
        }
        if (Array.isArray(root[KEY_ING_PRICES])) {
          this.setIngredientPrices(root[KEY_ING_PRICES]);
        }
        if (root[KEY_HEALTH_LOG] && typeof root[KEY_HEALTH_LOG] === 'object' && !Array.isArray(root[KEY_HEALTH_LOG])) {
          var hlIn = normalizeHealthLog(root[KEY_HEALTH_LOG]);
          if (Object.keys(hlIn).length) this.storage.setItem(KEY_HEALTH_LOG, JSON.stringify(hlIn));
          else this.storage.removeItem(KEY_HEALTH_LOG);
        }
        if (root[KEY_HEALTH_ENABLED] === '1' || root[KEY_HEALTH_ENABLED] === '0') {
          this.setHealthEnabled(root[KEY_HEALTH_ENABLED] === '1');
        }
        if (Array.isArray(root[KEY_FAMILY_SHOPPING])) {
          this.setFamilyShopping(root[KEY_FAMILY_SHOPPING]);
        }
        if (root[KEY_WIDGET_CONFIG] && typeof root[KEY_WIDGET_CONFIG] === 'object') {
          this.setWidgetConfig({ style: root[KEY_WIDGET_CONFIG].style });
        }
        if (root[KEY_BACKUP_META] && typeof root[KEY_BACKUP_META] === 'object' && typeof root[KEY_BACKUP_META].lastExportAt === 'string') {
          this.storage.setItem(KEY_BACKUP_META, JSON.stringify({ lastExportAt: root[KEY_BACKUP_META].lastExportAt }));
        }
        if (root[KEY_BACKUP_REMIND] === '0' || root[KEY_BACKUP_REMIND] === '1') {
          this.setBackupRemindEnabled(root[KEY_BACKUP_REMIND] === '1');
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
        var ovRaw = root[KEY_DISH_OVERRIDES];
        if (ovRaw && typeof ovRaw === 'object' && !Array.isArray(ovRaw)) {
          var ovMap = this.dishOverrides();
          var ovChanged = false;
          Object.keys(ovRaw).forEach(function (id) {
            if (!BUILTIN_DISHES.some(function (b) { return b.id === id; })) return;
            var od = dishOverrideFromJson(ovRaw[id], id);
            if (!od || od.id !== id) return;
            var before = ovMap[id] ? JSON.stringify(dishOverrideToJson(ovMap[id])) : '';
            var after = JSON.stringify(dishOverrideToJson(od));
            if (after !== before) { ovMap[id] = od; ovChanged = true; changes++; }
          });
          if (ovChanged) this._writeDishOverrides(ovMap);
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
        if (Array.isArray(root[KEY_PANTRY])) {
          var curPantry = this.pantry();
          var pantryChanged = false;
          normalizePantryList(root[KEY_PANTRY]).forEach(function (p) {
            var pk = normIngredientName(p.name);
            var existing = null;
            for (var i = 0; i < curPantry.length; i++) if (normIngredientName(curPantry[i].name) === pk) { existing = curPantry[i]; break; }
            if (!existing) { curPantry.push(p); pantryChanged = true; changes++; return; }
            if (existing.unit !== p.unit) return;
            if (p.amount === 0 && existing.amount !== 0) { existing.amount = 0; pantryChanged = true; changes++; }
            else if (p.amount > existing.amount) { existing.amount = p.amount; pantryChanged = true; changes++; }
          });
          if (pantryChanged) this.setPantry(curPantry);
        }
        if (root[KEY_WEEK_PLAN] && typeof root[KEY_WEEK_PLAN] === 'object' && !Array.isArray(root[KEY_WEEK_PLAN])) {
          var selfPlan = this;
          Object.keys(root[KEY_WEEK_PLAN]).forEach(function (dt) {
            if (!isDateKey(dt)) return;
            var incoming = normalizeEntries(root[KEY_WEEK_PLAN][dt]);
            if (!incoming.length) return;
            var curPlan = selfPlan.getPlanDay(dt), changedP = false;
            incoming.forEach(function (e) {
              var found = false;
              for (var pi = 0; pi < curPlan.length; pi++) {
                if (curPlan[pi].dishId === e.dishId && curPlan[pi].mealType === e.mealType) {
                  found = true;
                  if (e.servings > curPlan[pi].servings) { curPlan[pi].servings = e.servings; changedP = true; changes++; }
                  break;
                }
              }
              if (!found) { curPlan.push({ dishId: e.dishId, servings: e.servings, mealType: e.mealType }); changedP = true; changes++; }
            });
            if (changedP) selfPlan.savePlanDay(dt, curPlan);
          });
        }
        if (Array.isArray(root[KEY_WEIGHT_LOG])) {
          var selfW = this;
          root[KEY_WEIGHT_LOG].forEach(function (o) {
            if (!o || !isDateKey(o.date)) return;
            var w = parseFloat(o.weight);
            if (!isFinite(w) || w < 20 || w > 400) return;
            var existsW = selfW.weightLog().some(function (x) { return x.date === o.date; });
            if (!existsW) { selfW.addWeight(o.date, w); changes++; }
          });
        }
        if (this.storage.getItem(KEY_WEIGHT_GOAL) == null &&
            root[KEY_WEIGHT_GOAL] && typeof root[KEY_WEIGHT_GOAL] === 'object') {
          this.setWeightGoal(root[KEY_WEIGHT_GOAL]);
        }
        if (Array.isArray(root[KEY_DIET_FILTERS])) {
          var curFilters = this.dietFilters(), newFilters = curFilters.slice();
          normalizeDietFilters(root[KEY_DIET_FILTERS]).forEach(function (k) {
            if (newFilters.indexOf(k) < 0) { newFilters.push(k); changes++; }
          });
          if (newFilters.length !== curFilters.length) this.setDietFilters(newFilters);
        }
        if (this.storage.getItem(KEY_AUTO_DEDUCT) == null &&
            (root[KEY_AUTO_DEDUCT] === '0' || root[KEY_AUTO_DEDUCT] === '1')) {
          this.setAutoDeductPantry(root[KEY_AUTO_DEDUCT] === '1');
        }
        if (this.storage.getItem(KEY_NUTRIENT_TARGETS) == null &&
            root[KEY_NUTRIENT_TARGETS] && typeof root[KEY_NUTRIENT_TARGETS] === 'object' && !Array.isArray(root[KEY_NUTRIENT_TARGETS])) {
          this.setNutrientTargets(root[KEY_NUTRIENT_TARGETS]);
        }
        if (this.storage.getItem(KEY_CALORIE_TARGET) == null) {
          var target = root[KEY_CALORIE_TARGET] != null ? parseFloat(root[KEY_CALORIE_TARGET]) : NaN;
          if (isFinite(target) && target > 0) this.setCalorieTarget(target);
        }
        if (Array.isArray(root[KEY_ING_PRICES])) {
          var curPrices = this.ingredientPrices();
          normalizePriceList(root[KEY_ING_PRICES]).forEach(function (p) {
            if (!findIngredientPrice(curPrices, p.name)) { curPrices.push(p); changes++; }
          });
          this.setIngredientPrices(curPrices);
        }
        if (root[KEY_HEALTH_LOG] && typeof root[KEY_HEALTH_LOG] === 'object' && !Array.isArray(root[KEY_HEALTH_LOG])) {
          var curHealth = this.healthLog(), healthChanged = false;
          var inHealth = normalizeHealthLog(root[KEY_HEALTH_LOG]);
          Object.keys(inHealth).forEach(function (hd) {
            if (!curHealth[hd]) { curHealth[hd] = inHealth[hd]; healthChanged = true; changes++; }
          });
          if (healthChanged) this.storage.setItem(KEY_HEALTH_LOG, JSON.stringify(curHealth));
        }
        if (this.storage.getItem(KEY_HEALTH_ENABLED) == null && root[KEY_HEALTH_ENABLED] === '1') {
          this.setHealthEnabled(true); changes++;
        }
        if (Array.isArray(root[KEY_FAMILY_SHOPPING])) {
          var curFamM = this.familyShopping();
          normalizeShoppingItems(root[KEY_FAMILY_SHOPPING]).forEach(function (it) {
            var foundF = false;
            for (var fiM = 0; fiM < curFamM.length; fiM++) {
              if (normIngredientName(curFamM[fiM].name) === normIngredientName(it.name) && curFamM[fiM].unit === it.unit) {
                foundF = true;
                if (it.amount > curFamM[fiM].amount) { curFamM[fiM].amount = it.amount; changes++; }
                break;
              }
            }
            if (!foundF) { curFamM.push(it); changes++; }
          });
          this.setFamilyShopping(curFamM);
        }
        if (this.storage.getItem(KEY_WIDGET_CONFIG) == null && root[KEY_WIDGET_CONFIG] && typeof root[KEY_WIDGET_CONFIG] === 'object') {
          if (['nutrition', 'shopping', 'quick'].indexOf(root[KEY_WIDGET_CONFIG].style) >= 0) this.setWidgetConfig(root[KEY_WIDGET_CONFIG]);
        }
        if (this.storage.getItem(KEY_BACKUP_META) == null && root[KEY_BACKUP_META] && typeof root[KEY_BACKUP_META] === 'object' &&
            typeof root[KEY_BACKUP_META].lastExportAt === 'string') {
          this.storage.setItem(KEY_BACKUP_META, JSON.stringify({ lastExportAt: root[KEY_BACKUP_META].lastExportAt }));
        }
        if (this.storage.getItem(KEY_BACKUP_REMIND) == null && root[KEY_BACKUP_REMIND] === '0') {
          this.setBackupRemindEnabled(false);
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
      this.storage.removeItem(KEY_DISH_OVERRIDES);
      this.storage.removeItem(KEY_CALORIE_TARGET);
      this.storage.removeItem(KEY_INGREDIENTS);
      this.storage.removeItem(KEY_NUTRITION_MODE);
      this.storage.removeItem(KEY_FAVORITES);
      this.storage.removeItem(KEY_SHOPPING);
      this.storage.removeItem(KEY_PANTRY);
      this.storage.removeItem(KEY_PANTRY_UNDO);
      this.storage.removeItem(KEY_NUTRIENT_TARGETS);
      this.storage.removeItem(KEY_WEEK_PLAN);
      this.storage.removeItem(KEY_WEIGHT_LOG);
      this.storage.removeItem(KEY_WEIGHT_GOAL);
      this.storage.removeItem(KEY_DIET_FILTERS);
      this.storage.removeItem(KEY_AUTO_DEDUCT);
      this.storage.removeItem(KEY_ING_PRICES);
      this.storage.removeItem(KEY_HEALTH_LOG);
      this.storage.removeItem(KEY_HEALTH_ENABLED);
      this.storage.removeItem(KEY_BACKUP_META);
      this.storage.removeItem(KEY_BACKUP_REMIND);
      this.storage.removeItem(KEY_FAMILY_SHOPPING);
      this.storage.removeItem(KEY_WIDGET_CONFIG);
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
      tags: d.tags || [],
      steps: normalizeSteps(d.steps),
      cookMinutes: normalizeCookMinutes(d.cookMinutes),
      difficulty: normalizeDifficulty(d.difficulty)
    };
  }
  function dishOverrideToJson(d) {
    var n = d.nutrition || {};
    return {
      id: d.id, name: d.name, category: d.category,
      nutrition: {
        calories: +n.calories || 0, protein: +n.protein || 0, fat: +n.fat || 0,
        carbs: +n.carbs || 0, fiber: +n.fiber || 0, sodium: +n.sodium || 0
      },
      ingredients: (d.ingredients || []).map(function (i) {
        return { name: i.name, amount: +i.amount || 0, unit: i.unit || 'g', type: i.type === 'SEASONING' ? 'SEASONING' : 'MAIN' };
      }).filter(function (i) { return i.name; }),
      tags: (d.tags || []).filter(function (t) { return typeof t === 'string'; }),
      steps: normalizeSteps(d.steps),
      cookMinutes: normalizeCookMinutes(d.cookMinutes),
      difficulty: normalizeDifficulty(d.difficulty)
    };
  }
  function dishOverrideFromJson(o, fallbackId) {
    try {
      if (!o || !o.name) return null;
      var id = o.id || fallbackId;
      if (!id) return null;
      var base = dishFromJson({
        id: id, name: o.name, category: o.category, nutrition: o.nutrition,
        ingredients: o.ingredients, tags: o.tags, steps: o.steps,
        cookMinutes: o.cookMinutes, difficulty: o.difficulty
      });
      if (!base) return null;
      base.custom = false;
      base.overridden = true;
      return base;
    } catch (e) { return null; }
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
        tags: Array.isArray(o.tags) ? o.tags : [],
        steps: normalizeSteps(o.steps),
        cookMinutes: normalizeCookMinutes(o.cookMinutes),
        difficulty: normalizeDifficulty(o.difficulty)
      };
    } catch (e) { return null; }
  }

  /* ==================== 建议规则引擎（对应 buildAdvice） ==================== */
  function buildAdvice(entries, catalog, calorieTarget, nutrientTargets) {
    var result = [];
    var nt = normalizeNutrientTargets(nutrientTargets);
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

    // 2. 蛋白质（目标值的 75% 以下算不足）
    if (nutri.protein < nt.protein * 0.75) add('TIP', '蛋白质不足',
      '蛋白质 ' + Math.round(nutri.protein) + ' g，低于目标（约 ' + Math.round(nt.protein) + ' g）。建议增加鱼、蛋、瘦肉、豆制品。');
    else add('GOOD', '蛋白质充足',
      '蛋白质 ' + Math.round(nutri.protein) + ' g，满足目标 ' + Math.round(nt.protein) + ' g，有助于维持肌肉与免疫力。');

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

    if (nutri.fiber < nt.fiber * 0.6 && nutri.calories > 0) add('TIP', '膳食纤维不足',
      '膳食纤维 ' + Math.round(nutri.fiber) + ' g，建议增至 ' + Math.round(nt.fiber) + ' g 左右。可多选粗粮、豆类和高纤维蔬菜。');

    // 5. 钠（按上限目标判断）
    if (nutri.sodium > nt.sodium) add('WARN', '钠摄入偏高',
      '估算钠 ' + Math.round(nutri.sodium) + ' mg，超出目标上限 ' + Math.round(nt.sodium) + ' mg，偏高。建议少放盐和酱油，少吃腌制、加工食品。');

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

    // 9. 按项目标打分：列出偏离目标的项目
    if (entries.length > 0) {
      var sc = nutrientScore(entries, catalog, target, nt);
      var off = sc.items.filter(function (x) { return x.status !== 'good'; }).map(function (x) {
        return x.label + (x.status === 'high' ? '偏高' : '偏低') + '（' + Math.round(x.actual) + '/' + Math.round(x.target) + x.unit + '）';
      });
      if (sc.score >= 85) add('GOOD', '营养目标综合评分 ' + sc.score + ' 分（' + sc.level + '）',
        off.length ? '各项基本达标，' + off.join('、') + '，可按需微调。' : '热量与各项营养均在目标区间内，继续保持。');
      else add('TIP', '营养目标综合评分 ' + sc.score + ' 分（' + sc.level + '）',
        off.length ? '偏离目标的项目：' + off.join('、') + '。可在设置里调整每日营养目标。' : '可在设置里调整每日营养目标，让评分更贴合你的情况。');
    }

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
    DEFAULT_NUTRIENT_TARGETS: DEFAULT_NUTRIENT_TARGETS, NUTRIENT_TARGET_KEYS: NUTRIENT_TARGET_KEYS,
    normalizeNutrientTargets: normalizeNutrientTargets, nutrientScore: nutrientScore, heatLevel: heatLevel,
    normalizePantryList: normalizePantryList, pantryCovers: pantryCovers, pantryHas: pantryHas,
    aggregateIngredientsRange: aggregateIngredientsRange, recommendDishes: recommendDishes,
    DIFFICULTIES: DIFFICULTIES, DIET_FILTERS: DIET_FILTERS,
    SHOP_SECTION_ORDER: SHOP_SECTION_ORDER, SHOP_SECTIONS: SHOP_SECTIONS,
    normalizeSteps: normalizeSteps, normalizeDifficulty: normalizeDifficulty, normalizeCookMinutes: normalizeCookMinutes,
    difficultyLabel: difficultyLabel,
    pantryExpiryInfo: pantryExpiryInfo, expiringPantry: expiringPantry,
    deductPantry: deductPantry,
    normalizeDietFilters: normalizeDietFilters, dishMatchesFilters: dishMatchesFilters,
    filterDishesByFilters: filterDishesByFilters,
    shoppingSection: shoppingSection, shoppingSectionLabel: shoppingSectionLabel,
    shoppingSectionRank: shoppingSectionRank, groupBySupermarket: groupBySupermarket,
    nutritionGaps: nutritionGaps, periodReport: periodReport,
    encodeShareCode: encodeShareCode, decodeShareCode: decodeShareCode,
    KEY_ING_PRICES: KEY_ING_PRICES, KEY_HEALTH_LOG: KEY_HEALTH_LOG, KEY_HEALTH_ENABLED: KEY_HEALTH_ENABLED,
    KEY_BACKUP_META: KEY_BACKUP_META, KEY_BACKUP_REMIND: KEY_BACKUP_REMIND, KEY_FAMILY_SHOPPING: KEY_FAMILY_SHOPPING,
    KEY_WIDGET_CONFIG: KEY_WIDGET_CONFIG, BACKUP_REMIND_DAYS: BACKUP_REMIND_DAYS,
    priceUnitLabel: priceUnitLabel, priceBasis: priceBasis, normalizePriceList: normalizePriceList,
    findIngredientPrice: findIngredientPrice, ingredientCost: ingredientCost, dishCost: dishCost,
    entriesCost: entriesCost, ingredientsCost: ingredientsCost, pricedIngredientCount: pricedIngredientCount,
    unitToGrams: unitToGrams, gramsToUnit: gramsToUnit, convertAmount: convertAmount,
    ingredientUnitForName: ingredientUnitForName, unitOf: unitOf,
    matchDishesFromText: matchDishesFromText, parseServingAfter: parseServingAfter,
    nutritionTrend: nutritionTrend,
    PANTRY_TEMPLATES: PANTRY_TEMPLATES, restockPantryTemplates: restockPantryTemplates, findPantryTemplate: findPantryTemplate,
    backupDaysSince: backupDaysSince, normalizeShoppingItems: normalizeShoppingItems, normalizeHealthLog: normalizeHealthLog,
    normalizeEntries: normalizeEntries,
    createMemoryStorage: createMemoryStorage, createBrowserStorage: createBrowserStorage,
    Repository: Repository, dishToJson: dishToJson, dishFromJson: dishFromJson,
    buildAdvice: buildAdvice
  };
});
