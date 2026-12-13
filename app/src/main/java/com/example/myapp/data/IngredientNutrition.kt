package com.example.myapp.data

/**
 * 食材营养库（每 100g 可食部），由 sync-kotlin-catalog.js 自动生成，请勿手工修改。
 * 数值为常见食物成分表的近似值，用于估算；用户可通过导入数据覆盖同名食材。
 */
data class IngredientNutrition(
    val name: String,
    val calories: Double,
    val protein: Double,
    val fat: Double,
    val carbs: Double,
    val fiber: Double = 0.0,
    val sodium: Double = 0.0,
    val aliases: List<String> = emptyList(),
    val gramPerUnit: Double = 0.0,
    val density: Double = 1.0
)

object IngredientCatalog {
    val all: List<IngredientNutrition> = listOf(
        IngredientNutrition("米饭", 116.0, 2.6, 0.3, 25.9, 0.3, 2.0),
        IngredientNutrition("大米", 346.0, 7.4, 0.8, 77.9, 0.7, 4.0),
        IngredientNutrition("面粉", 359.0, 11.2, 1.5, 73.6, 2.1, 3.0),
        IngredientNutrition("全麦粉", 340.0, 13.0, 2.5, 71.0, 10.0, 2.0),
        IngredientNutrition("面条", 286.0, 8.3, 0.7, 61.0, 1.0, 3.0),
        IngredientNutrition("米粉", 346.0, 7.0, 1.0, 78.0, 0.8, 3.0),
        IngredientNutrition("绿豆面", 340.0, 20.0, 1.0, 62.0, 4.0, 5.0),
        IngredientNutrition("糯米", 345.0, 7.5, 1.0, 78.0, 0.8, 2.0),
        IngredientNutrition("糯米粉", 350.0, 7.0, 1.0, 78.0, 0.8, 2.0),
        IngredientNutrition("小米", 361.0, 9.0, 3.1, 75.0, 1.6, 4.0),
        IngredientNutrition("玉米碴", 345.0, 8.0, 3.5, 73.0, 6.0, 2.0),
        IngredientNutrition("玉米", 112.0, 4.0, 1.2, 22.8, 2.9, 1.0),
        IngredientNutrition("玉米粒", 112.0, 4.0, 1.2, 22.8, 2.9, 1.0, aliases = listOf("玉米")),
        IngredientNutrition("红薯", 86.0, 1.6, 0.2, 20.0, 3.0, 28.0),
        IngredientNutrition("土豆", 77.0, 2.0, 0.2, 17.0, 2.2, 6.0),
        IngredientNutrition("山药", 57.0, 1.9, 0.2, 12.4, 0.8, 18.0),
        IngredientNutrition("南瓜", 23.0, 0.7, 0.1, 5.3, 0.8, 1.0),
        IngredientNutrition("年糕", 154.0, 3.3, 0.6, 34.0, 0.8, 80.0),
        IngredientNutrition("面饼", 320.0, 8.0, 5.0, 60.0, 2.0, 300.0),
        IngredientNutrition("馄饨皮", 290.0, 9.0, 1.0, 60.0, 1.0, 300.0),
        IngredientNutrition("白吉馍", 250.0, 8.0, 3.0, 48.0, 2.0, 400.0),
        IngredientNutrition("面包胚", 280.0, 9.0, 4.0, 50.0, 2.0, 450.0),
        IngredientNutrition("面包糠", 380.0, 10.0, 3.0, 75.0, 3.0, 600.0),
        IngredientNutrition("粉丝", 335.0, 0.8, 0.2, 83.0, 1.5, 10.0),
        IngredientNutrition("魔芋", 20.0, 0.2, 0.0, 5.0, 3.0, 10.0),
        IngredientNutrition("米浆", 80.0, 2.0, 1.0, 16.0, 0.5, 5.0),
        IngredientNutrition("薄脆", 520.0, 8.0, 30.0, 55.0, 2.0, 700.0),
        IngredientNutrition("猪肉", 143.0, 20.3, 6.2, 1.5, 0.0, 57.0, aliases = listOf("梅头肉")),
        IngredientNutrition("五花肉", 568.0, 7.0, 53.0, 2.0, 0.0, 45.0),
        IngredientNutrition("猪里脊", 155.0, 20.2, 7.9, 0.7, 0.0, 58.0, aliases = listOf("肉丝")),
        IngredientNutrition("肉末", 250.0, 18.0, 19.0, 0.0, 0.0, 70.0, aliases = listOf("猪肉末")),
        IngredientNutrition("排骨", 278.0, 16.7, 23.1, 0.0, 0.0, 62.0),
        IngredientNutrition("猪油", 902.0, 0.0, 100.0, 0.0, 0.0, 0.0),
        IngredientNutrition("皮冻", 150.0, 10.0, 10.0, 2.0, 0.0, 100.0),
        IngredientNutrition("猪腰", 116.0, 15.0, 3.0, 1.0, 0.0, 60.0),
        IngredientNutrition("牛肉", 125.0, 20.0, 4.0, 1.0, 0.0, 60.0),
        IngredientNutrition("牛腩", 250.0, 17.0, 19.0, 0.0, 0.0, 70.0),
        IngredientNutrition("牛腱", 130.0, 20.0, 5.0, 0.0, 0.0, 60.0),
        IngredientNutrition("卤牛肉", 180.0, 28.0, 6.0, 1.0, 0.0, 800.0),
        IngredientNutrition("火腿", 330.0, 16.0, 27.0, 3.0, 0.0, 1000.0),
        IngredientNutrition("羊肉", 203.0, 19.0, 14.0, 1.0, 0.0, 70.0),
        IngredientNutrition("鸡胸肉", 133.0, 19.4, 5.0, 2.5, 0.0, 45.0),
        IngredientNutrition("鸡腿", 181.0, 16.0, 13.0, 0.0, 0.0, 64.0, aliases = listOf("鸡腿肉")),
        IngredientNutrition("鸡翅中", 194.0, 17.0, 13.0, 0.0, 0.0, 60.0, gramPerUnit = 35.0),
        IngredientNutrition("鸡肉", 167.0, 18.0, 10.0, 0.0, 0.0, 60.0, aliases = listOf("三黄鸡")),
        IngredientNutrition("鹅肉", 245.0, 17.0, 19.0, 0.0, 0.0, 70.0),
        IngredientNutrition("鸭肉", 240.0, 16.0, 19.0, 0.0, 0.0, 80.0),
        IngredientNutrition("鸡蛋", 143.0, 12.6, 9.5, 0.7, 0.0, 142.0, gramPerUnit = 50.0),
        IngredientNutrition("蛋清", 60.0, 11.0, 0.2, 0.7, 0.0, 160.0, gramPerUnit = 33.0),
        IngredientNutrition("皮蛋", 171.0, 13.0, 10.0, 4.0, 0.0, 700.0, gramPerUnit = 50.0),
        IngredientNutrition("虾仁", 93.0, 18.6, 0.8, 2.8, 0.0, 160.0),
        IngredientNutrition("大虾", 93.0, 18.0, 1.0, 3.0, 0.0, 150.0, aliases = listOf("基围虾"), gramPerUnit = 20.0),
        IngredientNutrition("虾皮", 153.0, 30.0, 2.0, 21.0, 0.0, 5057.0),
        IngredientNutrition("鲈鱼", 105.0, 18.6, 3.4, 0.0, 0.0, 144.0),
        IngredientNutrition("草鱼", 113.0, 16.6, 5.2, 0.0, 0.0, 46.0),
        IngredientNutrition("鳜鱼", 117.0, 18.5, 4.2, 0.0, 0.0, 70.0),
        IngredientNutrition("鲤鱼", 109.0, 17.6, 4.1, 0.0, 0.0, 50.0),
        IngredientNutrition("鲫鱼", 108.0, 17.0, 4.0, 0.0, 0.0, 50.0),
        IngredientNutrition("鱼头", 110.0, 16.0, 5.0, 0.0, 0.0, 60.0),
        IngredientNutrition("三文鱼", 208.0, 20.0, 13.0, 0.0, 0.0, 59.0),
        IngredientNutrition("海参", 78.0, 16.5, 0.2, 2.5, 0.0, 500.0),
        IngredientNutrition("鲍鱼", 84.0, 12.0, 2.0, 6.0, 0.0, 600.0),
        IngredientNutrition("豆腐", 81.0, 8.1, 3.7, 4.2, 0.4, 7.0),
        IngredientNutrition("嫩豆腐", 57.0, 6.0, 2.5, 3.0, 0.3, 7.0),
        IngredientNutrition("豆腐干", 140.0, 16.0, 4.0, 12.0, 1.0, 80.0),
        IngredientNutrition("豆腐皮", 409.0, 44.0, 17.0, 18.0, 1.0, 20.0),
        IngredientNutrition("黄豆", 390.0, 35.0, 16.0, 34.0, 15.0, 2.0),
        IngredientNutrition("红豆", 309.0, 20.0, 0.6, 63.0, 7.7, 3.0),
        IngredientNutrition("青豆", 123.0, 13.0, 5.0, 20.0, 5.0, 5.0),
        IngredientNutrition("绿豆芽", 18.0, 2.1, 0.1, 3.7, 1.2, 6.0),
        IngredientNutrition("豆芽", 18.0, 2.0, 0.1, 4.0, 1.2, 6.0, aliases = listOf("绿豆芽")),
        IngredientNutrition("豆浆", 31.0, 3.0, 1.6, 1.2, 0.6, 3.0),
        IngredientNutrition("芝士", 328.0, 25.0, 27.0, 1.0, 0.0, 600.0),
        IngredientNutrition("牛奶", 54.0, 3.0, 3.2, 5.0, 0.0, 45.0),
        IngredientNutrition("黄油", 888.0, 1.0, 98.0, 0.0, 0.0, 50.0),
        IngredientNutrition("绿叶青菜", 15.0, 1.5, 0.2, 2.7, 1.1, 55.0, aliases = listOf("青菜", "各类蔬菜")),
        IngredientNutrition("白菜", 20.0, 1.5, 0.1, 4.2, 1.2, 57.0),
        IngredientNutrition("娃娃菜", 20.0, 1.5, 0.1, 4.0, 1.0, 50.0),
        IngredientNutrition("圆白菜", 24.0, 1.5, 0.2, 5.8, 2.0, 68.0),
        IngredientNutrition("生菜", 16.0, 1.3, 0.2, 2.9, 1.3, 32.0),
        IngredientNutrition("油麦菜", 15.0, 1.4, 0.2, 2.9, 1.0, 36.0),
        IngredientNutrition("菠菜", 24.0, 2.6, 0.3, 4.5, 1.7, 85.0),
        IngredientNutrition("韭菜", 26.0, 2.4, 0.4, 4.6, 1.4, 68.0),
        IngredientNutrition("芹菜", 20.0, 1.2, 0.2, 4.5, 1.2, 160.0),
        IngredientNutrition("西兰花", 36.0, 4.1, 0.6, 7.2, 1.6, 33.0),
        IngredientNutrition("花菜", 24.0, 1.8, 0.2, 4.9, 1.2, 30.0),
        IngredientNutrition("黄瓜", 16.0, 0.8, 0.2, 3.6, 0.5, 5.0),
        IngredientNutrition("青椒", 22.0, 1.0, 0.2, 5.0, 1.4, 3.0),
        IngredientNutrition("干辣椒", 298.0, 12.0, 2.0, 52.0, 27.0, 20.0),
        IngredientNutrition("小米辣", 40.0, 2.0, 0.4, 9.0, 2.0, 10.0),
        IngredientNutrition("泡椒", 25.0, 1.0, 0.2, 5.0, 1.0, 1200.0),
        IngredientNutrition("茄子", 23.0, 1.1, 0.2, 5.9, 1.3, 5.0),
        IngredientNutrition("番茄", 20.0, 0.9, 0.2, 4.0, 1.0, 5.0),
        IngredientNutrition("番茄酱", 81.0, 4.9, 0.2, 16.9, 0.7, 930.0),
        IngredientNutrition("胡萝卜", 39.0, 1.0, 0.2, 9.2, 1.1, 68.0),
        IngredientNutrition("白萝卜", 23.0, 0.9, 0.1, 5.0, 1.0, 62.0),
        IngredientNutrition("冬瓜", 12.0, 0.4, 0.2, 2.6, 0.7, 2.0),
        IngredientNutrition("香菇", 34.0, 2.2, 0.3, 6.8, 2.5, 2.0, aliases = listOf("花菇")),
        IngredientNutrition("木耳", 27.0, 1.5, 0.2, 6.0, 2.6, 9.0, aliases = listOf("黑木耳")),
        IngredientNutrition("金针菇", 32.0, 2.4, 0.4, 6.0, 2.7, 4.0),
        IngredientNutrition("笋", 27.0, 2.1, 0.2, 5.0, 1.5, 5.0, aliases = listOf("笋片", "鞭笋")),
        IngredientNutrition("酸笋", 20.0, 1.5, 0.2, 4.0, 1.0, 900.0),
        IngredientNutrition("莴笋", 15.0, 1.0, 0.1, 3.0, 0.8, 36.0),
        IngredientNutrition("马蹄", 64.0, 1.0, 0.2, 16.0, 0.6, 7.0),
        IngredientNutrition("莲藕", 74.0, 1.9, 0.2, 17.2, 2.1, 44.0),
        IngredientNutrition("芦笋", 22.0, 2.2, 0.1, 4.9, 1.9, 3.0),
        IngredientNutrition("四季豆", 31.0, 2.0, 0.4, 6.7, 1.5, 8.0),
        IngredientNutrition("苦瓜", 22.0, 1.0, 0.1, 5.3, 1.4, 3.0),
        IngredientNutrition("洋葱", 40.0, 1.1, 0.2, 9.3, 1.7, 4.0),
        IngredientNutrition("紫菜", 250.0, 26.7, 1.1, 44.1, 21.0, 710.0),
        IngredientNutrition("海带", 13.0, 1.2, 0.1, 2.1, 0.5, 327.0),
        IngredientNutrition("海苔", 350.0, 30.0, 5.0, 50.0, 10.0, 500.0),
        IngredientNutrition("酸菜", 15.0, 1.0, 0.2, 3.0, 1.0, 1200.0),
        IngredientNutrition("芽菜", 30.0, 2.0, 0.3, 6.0, 1.5, 1800.0),
        IngredientNutrition("香菜", 23.0, 1.8, 0.4, 5.0, 1.2, 48.0),
        IngredientNutrition("葱", 30.0, 1.4, 0.3, 6.5, 1.2, 10.0, aliases = listOf("大葱")),
        IngredientNutrition("青蒜", 37.0, 2.1, 0.4, 8.0, 1.8, 20.0),
        IngredientNutrition("大蒜", 126.0, 4.5, 0.2, 28.0, 1.1, 19.0, aliases = listOf("蒜")),
        IngredientNutrition("姜", 46.0, 1.3, 0.6, 11.0, 2.7, 14.0),
        IngredientNutrition("菠萝", 50.0, 0.5, 0.1, 13.0, 1.2, 1.0),
        IngredientNutrition("荷叶", 100.0, 3.0, 1.0, 20.0, 5.0, 5.0),
        IngredientNutrition("芝麻", 573.0, 19.0, 46.0, 24.0, 14.0, 8.0),
        IngredientNutrition("黑芝麻", 573.0, 19.0, 46.0, 24.0, 14.0, 8.0),
        IngredientNutrition("松仁", 718.0, 14.0, 61.0, 15.0, 4.0, 5.0),
        IngredientNutrition("花生", 574.0, 25.0, 44.0, 16.0, 9.0, 18.0, aliases = listOf("花生米")),
        IngredientNutrition("枸杞", 349.0, 13.0, 1.5, 64.0, 10.0, 50.0),
        IngredientNutrition("红枣", 264.0, 3.2, 0.5, 67.0, 3.0, 5.0),
        IngredientNutrition("桂圆", 256.0, 4.0, 0.4, 63.0, 1.0, 5.0),
        IngredientNutrition("银耳", 200.0, 5.0, 1.0, 70.0, 20.0, 5.0),
        IngredientNutrition("八角", 250.0, 15.0, 10.0, 50.0, 25.0, 5.0),
        IngredientNutrition("桂皮", 260.0, 5.0, 2.0, 60.0, 30.0, 5.0),
        IngredientNutrition("花椒", 260.0, 8.0, 8.0, 50.0, 20.0, 10.0),
        IngredientNutrition("花椒粉", 260.0, 8.0, 8.0, 50.0, 20.0, 10.0),
        IngredientNutrition("五香粉", 300.0, 10.0, 10.0, 60.0, 20.0, 10.0),
        IngredientNutrition("黑胡椒", 250.0, 10.0, 3.0, 60.0, 20.0, 5.0),
        IngredientNutrition("白胡椒", 250.0, 10.0, 3.0, 60.0, 20.0, 5.0),
        IngredientNutrition("孜然", 370.0, 18.0, 12.0, 50.0, 20.0, 5.0),
        IngredientNutrition("辣椒面", 280.0, 12.0, 4.0, 50.0, 25.0, 10.0),
        IngredientNutrition("酵母", 300.0, 35.0, 2.0, 40.0, 0.0, 50.0),
        IngredientNutrition("生抽", 63.0, 5.6, 0.1, 10.1, 0.0, 5757.0),
        IngredientNutrition("老抽", 63.0, 5.6, 0.1, 10.0, 0.0, 6000.0),
        IngredientNutrition("蒸鱼豉油", 70.0, 6.0, 0.1, 11.0, 0.0, 6000.0),
        IngredientNutrition("蚝油", 114.0, 4.5, 0.2, 24.0, 0.0, 4700.0),
        IngredientNutrition("盐", 0.0, 0.0, 0.0, 0.0, 0.0, 39000.0),
        IngredientNutrition("白糖", 400.0, 0.0, 0.0, 99.9, 0.0, 1.0),
        IngredientNutrition("冰糖", 397.0, 0.0, 0.0, 99.0, 0.0, 1.0),
        IngredientNutrition("蜂蜜", 304.0, 0.3, 0.0, 82.4, 0.2, 4.0, density = 1.4),
        IngredientNutrition("香醋", 31.0, 2.1, 0.3, 4.9, 0.0, 262.0),
        IngredientNutrition("醋", 31.0, 2.1, 0.3, 4.9, 0.0, 262.0, aliases = listOf("香醋")),
        IngredientNutrition("香油", 898.0, 0.0, 99.9, 0.0, 0.0, 2.0, density = 0.92),
        IngredientNutrition("辣椒油", 900.0, 0.0, 100.0, 0.0, 0.0, 10.0, density = 0.92),
        IngredientNutrition("食用油", 884.0, 0.0, 100.0, 0.0, 0.0, 0.0, density = 0.92),
        IngredientNutrition("橄榄油", 884.0, 0.0, 100.0, 0.0, 0.0, 0.0, density = 0.92),
        IngredientNutrition("淀粉", 346.0, 1.2, 0.1, 85.0, 0.7, 10.0),
        IngredientNutrition("郫县豆瓣", 180.0, 8.0, 6.0, 20.0, 3.0, 6000.0),
        IngredientNutrition("豆瓣酱", 180.0, 8.0, 6.0, 20.0, 3.0, 6000.0, aliases = listOf("郫县豆瓣")),
        IngredientNutrition("甜面酱", 136.0, 5.0, 0.5, 28.0, 1.0, 5000.0),
        IngredientNutrition("味噌", 200.0, 12.0, 6.0, 26.0, 5.0, 4000.0),
        IngredientNutrition("沙拉酱", 680.0, 2.0, 75.0, 3.0, 0.0, 500.0),
        IngredientNutrition("芝麻酱", 630.0, 20.0, 53.0, 20.0, 6.0, 30.0),
        IngredientNutrition("叉烧酱", 200.0, 4.0, 2.0, 40.0, 0.0, 2500.0),
        IngredientNutrition("豆豉", 200.0, 20.0, 5.0, 20.0, 5.0, 4000.0),
        IngredientNutrition("剁椒", 40.0, 2.0, 0.4, 9.0, 1.0, 4000.0),
        IngredientNutrition("臭卤", 20.0, 2.0, 0.2, 2.0, 0.0, 5000.0),
        IngredientNutrition("麻辣底料", 500.0, 5.0, 45.0, 15.0, 3.0, 5000.0),
        IngredientNutrition("螺蛳汤底", 60.0, 3.0, 3.0, 5.0, 0.0, 3000.0),
        IngredientNutrition("鸡汤", 30.0, 3.0, 1.5, 1.0, 0.0, 400.0),
        IngredientNutrition("高汤", 30.0, 3.0, 1.5, 1.0, 0.0, 400.0, aliases = listOf("鸡汤")),
        IngredientNutrition("可乐", 43.0, 0.0, 0.0, 10.6, 0.0, 4.0, density = 1.04),
        IngredientNutrition("黄酒", 66.0, 0.0, 0.0, 6.0, 0.0, 5.0),
        IngredientNutrition("水", 0.0, 0.0, 0.0, 0.0, 0.0, 0.0),
        IngredientNutrition("龙井茶", 0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
    )

    private val byName: MutableMap<String, IngredientNutrition> = all.associateBy { norm(it.name) }.toMutableMap()

    init {
        all.forEach { rec -> rec.aliases.forEach { alias -> byName[norm(alias)] = rec } }
    }

    fun norm(name: String): String = name.trim().lowercase()

    /** 按名称或别名查找食材，可传入用户导入的覆盖数据 */
    fun find(name: String, overrides: Map<String, IngredientNutrition> = emptyMap()): IngredientNutrition? =
        overrides[norm(name)] ?: byName[norm(name)]

    /** 把 g / ml / 个 / 只 换算为克 */
    fun gramsOf(ingredient: Ingredient, rec: IngredientNutrition): Double = when (ingredient.unit) {
        "ml" -> ingredient.amount * rec.density
        "g" -> ingredient.amount
        else -> ingredient.amount * (if (rec.gramPerUnit > 0) rec.gramPerUnit else 50.0)
    }

    /** 按食材明细估算整道菜营养；未收录食材不参与计算 */
    fun estimate(dish: Dish, overrides: Map<String, IngredientNutrition> = emptyMap()): Nutrition {
        var calories = 0.0; var protein = 0.0; var fat = 0.0; var carbs = 0.0; var fiber = 0.0; var sodium = 0.0
        dish.ingredients.forEach { ing ->
            val rec = find(ing.name, overrides) ?: return@forEach
            val ratio = gramsOf(ing, rec) / 100.0
            calories += rec.calories * ratio
            protein += rec.protein * ratio
            fat += rec.fat * ratio
            carbs += rec.carbs * ratio
            fiber += rec.fiber * ratio
            sodium += rec.sodium * ratio
        }
        return Nutrition(calories, protein, fat, carbs, fiber, sodium)
    }

    /** 未收录的食材名称 */
    fun unmatched(dish: Dish): List<String> =
        dish.ingredients.map { it.name }.filter { find(it) == null }.distinct()
}
