package com.example.myapp.data

import com.example.myapp.data.DishCategory.*

/**
 * 内置菜谱库。
 * 营养数据为“每 1 份（约一人量）”的估算值，参考常见食物成分表，
 * 仅供统计参考，不作为医疗或精确膳食依据。
 */
object RecipeCatalog {

    private fun dish(
        id: String,
        name: String,
        category: DishCategory,
        calories: Double,
        protein: Double,
        fat: Double,
        carbs: Double,
        fiber: Double = 0.0,
        sodium: Double = 0.0,
        tags: List<String> = emptyList(),
        ingredients: List<Ingredient>
    ) = Dish(
        id = id,
        name = name,
        category = category,
        nutrition = Nutrition(calories, protein, fat, carbs, fiber, sodium),
        tags = tags,
        ingredients = ingredients
    )

    private fun main(name: String, amount: Double, unit: String = "g") =
        Ingredient(name, amount, unit, IngredientType.MAIN)

    private fun season(name: String, amount: Double, unit: String = "g") =
        Ingredient(name, amount, unit, IngredientType.SEASONING)

    val dishes: List<Dish> = listOf(
        // ===== 荤菜 =====
        dish("hongshaorou", "红烧肉", MEAT, 680.0, 18.0, 62.0, 10.0, fiber = 0.0, sodium = 900.0,
            tags = listOf(),
            ingredients = listOf(
                main("五花肉", 150.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 8.0, "ml"),
                season("冰糖", 12.0, "g"),
                season("姜", 8.0, "g"),
                season("八角", 2.0, "g")
            )),
        dish("gongbaojiding", "宫保鸡丁", MEAT, 420.0, 32.0, 26.0, 16.0, fiber = 0.0, sodium = 850.0,
            tags = listOf("下饭"),
            ingredients = listOf(
                main("鸡胸肉", 130.0, "g"),
                main("花生米", 25.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 10.0, "ml"),
                season("白糖", 8.0, "g"),
                season("淀粉", 8.0, "g")
            )),
        dish("yuxiangrousi", "鱼香肉丝", MEAT, 390.0, 24.0, 24.0, 20.0, fiber = 0.0, sodium = 920.0,
            tags = listOf(),
            ingredients = listOf(
                main("猪里脊", 120.0, "g"),
                main("木耳", 30.0, "g"),
                main("胡萝卜", 30.0, "g"),
                main("笋", 30.0, "g"),
                season("郫县豆瓣", 15.0, "g"),
                season("香醋", 12.0, "ml"),
                season("白糖", 10.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("qingzheng yu", "清蒸鲈鱼", MEAT, 260.0, 34.0, 11.0, 3.0, fiber = 0.0, sodium = 520.0,
            tags = listOf("低脂", "高蛋白"),
            ingredients = listOf(
                main("鲈鱼", 200.0, "g"),
                main("葱", 15.0, "g"),
                main("姜", 10.0, "g"),
                season("蒸鱼豉油", 15.0, "ml"),
                season("食用油", 8.0, "ml")
            )),
        dish("kelejichi", "可乐鸡翅", MEAT, 480.0, 28.0, 30.0, 22.0, fiber = 0.0, sodium = 700.0,
            tags = listOf(),
            ingredients = listOf(
                main("鸡翅中", 5.0, "只"),
                season("可乐", 150.0, "ml"),
                season("生抽", 15.0, "ml"),
                season("姜", 8.0, "g")
            )),
        dish("niurou qincai", "芹菜炒牛肉", MEAT, 330.0, 28.0, 20.0, 8.0, fiber = 2.5, sodium = 680.0,
            tags = listOf("高蛋白"),
            ingredients = listOf(
                main("牛肉", 120.0, "g"),
                main("芹菜", 100.0, "g"),
                season("生抽", 10.0, "ml"),
                season("蚝油", 8.0, "g"),
                season("淀粉", 6.0, "g")
            )),
        dish("hongsao xia", "油焖大虾", MEAT, 310.0, 32.0, 16.0, 8.0, fiber = 0.0, sodium = 640.0,
            tags = listOf(),
            ingredients = listOf(
                main("大虾", 8.0, "只"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("生抽", 15.0, "ml"),
                season("白糖", 10.0, "g"),
                season("番茄酱", 15.0, "g")
            )),
        dish("shuizhu niurou", "水煮牛肉", MEAT, 520.0, 34.0, 32.0, 16.0, fiber = 2.0, sodium = 1180.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("牛肉", 150.0, "g"),
                main("豆芽", 100.0, "g"),
                season("郫县豆瓣", 20.0, "g"),
                season("干辣椒", 10.0, "g"),
                season("花椒", 5.0, "g"),
                season("淀粉", 8.0, "g")
            )),
        dish("huiguorou", "回锅肉", MEAT, 560.0, 28.0, 42.0, 12.0, fiber = 1.0, sodium = 980.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("五花肉", 150.0, "g"),
                main("青蒜", 60.0, "g"),
                season("郫县豆瓣", 20.0, "g"),
                season("甜面酱", 10.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("suancai yu", "酸菜鱼", MEAT, 420.0, 36.0, 22.0, 12.0, fiber = 2.0, sodium = 1180.0,
            tags = listOf("川菜", "高蛋白"),
            ingredients = listOf(
                main("草鱼", 200.0, "g"),
                main("酸菜", 80.0, "g"),
                season("泡椒", 15.0, "g"),
                season("姜", 10.0, "g"),
                season("蛋清", 10.0, "g")
            )),
        dish("lazi ji", "辣子鸡", MEAT, 580.0, 36.0, 38.0, 16.0, fiber = 2.0, sodium = 1080.0,
            tags = listOf("川菜"),
            ingredients = listOf(
                main("鸡腿肉", 150.0, "g"),
                season("干辣椒", 25.0, "g"),
                season("花椒", 8.0, "g"),
                season("姜", 10.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("shuizhu roupian", "水煮肉片", MEAT, 540.0, 30.0, 36.0, 14.0, fiber = 2.0, sodium = 1250.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                main("莴笋", 100.0, "g"),
                season("郫县豆瓣", 20.0, "g"),
                season("干辣椒", 10.0, "g"),
                season("淀粉", 8.0, "g")
            )),
        dish("baiqie ji", "白切鸡", MEAT, 380.0, 38.0, 22.0, 2.0, fiber = 0.0, sodium = 620.0,
            tags = listOf("粤菜", "高蛋白"),
            ingredients = listOf(
                main("三黄鸡", 200.0, "g"),
                main("姜", 20.0, "g"),
                main("葱", 15.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("chashao", "蜜汁叉烧", MEAT, 520.0, 36.0, 28.0, 18.0, fiber = 0.0, sodium = 980.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("梅头肉", 150.0, "g"),
                season("叉烧酱", 30.0, "g"),
                season("蜂蜜", 15.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("gulurou", "咕噜肉", MEAT, 560.0, 26.0, 30.0, 48.0, fiber = 2.0, sodium = 880.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                main("菠萝", 80.0, "g"),
                main("青椒", 30.0, "g"),
                season("番茄酱", 30.0, "g"),
                season("白糖", 15.0, "g"),
                season("淀粉", 20.0, "g")
            )),
        dish("baizhuo xia", "白灼虾", MEAT, 220.0, 38.0, 5.0, 3.0, fiber = 0.0, sodium = 520.0,
            tags = listOf("粤菜", "低脂", "高蛋白"),
            ingredients = listOf(
                main("基围虾", 200.0, "g"),
                main("姜", 10.0, "g"),
                main("葱", 15.0, "g"),
                season("生抽", 15.0, "ml")
            )),
        dish("chizhi paigu", "豉汁蒸排骨", MEAT, 420.0, 30.0, 26.0, 12.0, fiber = 0.0, sodium = 860.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("排骨", 160.0, "g"),
                season("豆豉", 15.0, "g"),
                season("蒜", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("淀粉", 8.0, "g")
            )),
        dish("shaogua", "烧鹅", MEAT, 620.0, 40.0, 44.0, 6.0, fiber = 0.0, sodium = 1020.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("鹅肉", 200.0, "g"),
                season("五香粉", 5.0, "g"),
                season("蜂蜜", 15.0, "g"),
                season("生抽", 15.0, "ml"),
                season("姜", 10.0, "g")
            )),
        dish("tangcu liyu", "糖醋鲤鱼", MEAT, 620.0, 34.0, 34.0, 42.0, fiber = 1.0, sodium = 980.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("鲤鱼", 220.0, "g"),
                season("番茄酱", 30.0, "g"),
                season("白糖", 25.0, "g"),
                season("香醋", 20.0, "ml"),
                season("淀粉", 25.0, "g")
            )),
        dish("congshao haishen", "葱烧海参", MEAT, 320.0, 28.0, 12.0, 18.0, fiber = 1.0, sodium = 920.0,
            tags = listOf("鲁菜", "高蛋白"),
            ingredients = listOf(
                main("海参", 150.0, "g"),
                main("大葱", 80.0, "g"),
                season("生抽", 15.0, "ml"),
                season("白糖", 8.0, "g"),
                season("淀粉", 8.0, "g")
            )),
        dish("baochao yaohua", "爆炒腰花", MEAT, 380.0, 26.0, 24.0, 12.0, fiber = 1.0, sodium = 880.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("猪腰", 150.0, "g"),
                main("木耳", 30.0, "g"),
                season("蒜", 10.0, "g"),
                season("香醋", 10.0, "ml"),
                season("生抽", 10.0, "ml")
            )),
        dish("bazirou", "把子肉", MEAT, 680.0, 30.0, 56.0, 12.0, fiber = 0.0, sodium = 1100.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("五花肉", 180.0, "g"),
                season("生抽", 20.0, "ml"),
                season("老抽", 10.0, "ml"),
                season("冰糖", 10.0, "g"),
                season("八角", 3.0, "g")
            )),
        dish("shizitou", "红烧狮子头", MEAT, 580.0, 32.0, 40.0, 18.0, fiber = 2.0, sodium = 980.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("猪肉末", 180.0, "g"),
                main("马蹄", 30.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("生抽", 15.0, "ml"),
                season("淀粉", 10.0, "g")
            )),
        dish("songshu guiyu", "松鼠鳜鱼", MEAT, 640.0, 36.0, 32.0, 46.0, fiber = 1.0, sodium = 1020.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("鳜鱼", 220.0, "g"),
                season("番茄酱", 30.0, "g"),
                season("白糖", 25.0, "g"),
                season("香醋", 20.0, "ml"),
                season("淀粉", 30.0, "g")
            )),
        dish("jiaohua ji", "叫花鸡", MEAT, 560.0, 42.0, 32.0, 10.0, fiber = 0.0, sodium = 880.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("三黄鸡", 220.0, "g"),
                season("荷叶", 10.0, "g"),
                season("盐", 15.0, "g"),
                season("五香粉", 5.0, "g"),
                season("黄酒", 15.0, "ml")
            )),
        dish("dazhu gansi", "大煮干丝", MEAT, 320.0, 20.0, 20.0, 16.0, fiber = 2.0, sodium = 820.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("豆腐干", 150.0, "g"),
                main("火腿", 30.0, "g"),
                main("虾仁", 30.0, "g"),
                main("鸡汤", 150.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("dongpo rou", "东坡肉", MEAT, 700.0, 20.0, 64.0, 12.0, fiber = 0.0, sodium = 1050.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("五花肉", 180.0, "g"),
                season("黄酒", 60.0, "ml"),
                season("生抽", 20.0, "ml"),
                season("冰糖", 15.0, "g"),
                season("姜", 10.0, "g")
            )),
        dish("longjing xiaren", "龙井虾仁", MEAT, 300.0, 32.0, 14.0, 8.0, fiber = 1.0, sodium = 520.0,
            tags = listOf("浙菜", "低脂", "高蛋白"),
            ingredients = listOf(
                main("虾仁", 180.0, "g"),
                season("龙井茶", 5.0, "g"),
                season("蛋清", 10.0, "g"),
                season("淀粉", 8.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("xihu cu yu", "西湖醋鱼", MEAT, 340.0, 32.0, 14.0, 22.0, fiber = 1.0, sodium = 880.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("草鱼", 220.0, "g"),
                season("香醋", 30.0, "ml"),
                season("白糖", 20.0, "g"),
                season("生抽", 10.0, "ml"),
                season("淀粉", 10.0, "g")
            )),
        dish("fotiaoqiang", "佛跳墙", MEAT, 680.0, 42.0, 38.0, 24.0, fiber = 2.0, sodium = 1180.0,
            tags = listOf("闽菜", "高蛋白"),
            ingredients = listOf(
                main("海参", 30.0, "g"),
                main("鲍鱼", 30.0, "g"),
                main("花菇", 30.0, "g"),
                main("鸡肉", 50.0, "g"),
                main("火腿", 20.0, "g"),
                main("高汤", 150.0, "ml")
            )),
        dish("lizhi rou", "荔枝肉", MEAT, 520.0, 28.0, 26.0, 44.0, fiber = 2.0, sodium = 860.0,
            tags = listOf("闽菜"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                main("马蹄", 40.0, "g"),
                season("番茄酱", 25.0, "g"),
                season("白糖", 15.0, "g"),
                season("香醋", 10.0, "ml"),
                season("淀粉", 20.0, "g")
            )),
        dish("duojiao yutou", "剁椒鱼头", MEAT, 460.0, 36.0, 28.0, 14.0, fiber = 2.0, sodium = 1250.0,
            tags = listOf("湘菜", "下饭"),
            ingredients = listOf(
                main("鱼头", 250.0, "g"),
                season("剁椒", 60.0, "g"),
                season("姜", 15.0, "g"),
                season("蒜", 15.0, "g"),
                season("蒸鱼豉油", 15.0, "ml")
            )),
        dish("xiaochao rou", "小炒肉", MEAT, 480.0, 28.0, 34.0, 12.0, fiber = 2.0, sodium = 1020.0,
            tags = listOf("湘菜", "下饭"),
            ingredients = listOf(
                main("五花肉", 130.0, "g"),
                main("青椒", 80.0, "g"),
                season("小米辣", 15.0, "g"),
                season("生抽", 12.0, "ml"),
                season("蒜", 10.0, "g")
            )),
        dish("chouguiyu", "臭鳜鱼", MEAT, 520.0, 40.0, 30.0, 14.0, fiber = 1.0, sodium = 1150.0,
            tags = listOf("徽菜", "下饭"),
            ingredients = listOf(
                main("鳜鱼", 220.0, "g"),
                season("臭卤", 30.0, "g"),
                main("五花肉", 30.0, "g"),
                main("笋片", 30.0, "g"),
                season("生抽", 15.0, "ml")
            )),
        dish("huotui biansun", "火腿炖鞭笋", MEAT, 420.0, 26.0, 28.0, 18.0, fiber = 4.0, sodium = 980.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("火腿", 80.0, "g"),
                main("鞭笋", 150.0, "g"),
                season("姜", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("hongshao jitui", "红烧鸡腿", MEAT, 540.0, 36.0, 32.0, 18.0, fiber = 0.0, sodium = 920.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("鸡腿", 200.0, "g"),
                season("生抽", 20.0, "ml"),
                season("老抽", 8.0, "ml"),
                season("冰糖", 12.0, "g"),
                season("姜", 10.0, "g")
            )),
        dish("muxurou", "木须肉", MEAT, 420.0, 26.0, 26.0, 18.0, fiber = 2.0, sodium = 820.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("猪里脊", 120.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("木耳", 30.0, "g"),
                main("黄瓜", 50.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("jingjiang rousi", "京酱肉丝", MEAT, 460.0, 30.0, 26.0, 22.0, fiber = 1.0, sodium = 980.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                main("大葱", 50.0, "g"),
                main("豆腐皮", 50.0, "g"),
                season("甜面酱", 30.0, "g"),
                season("白糖", 8.0, "g")
            )),
        dish("qingjiao rousi", "青椒肉丝", MEAT, 380.0, 26.0, 24.0, 12.0, fiber = 2.0, sodium = 760.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("猪里脊", 130.0, "g"),
                main("青椒", 80.0, "g"),
                season("生抽", 12.0, "ml"),
                season("淀粉", 8.0, "g"),
                season("蒜", 10.0, "g")
            )),
        dish("fanqie niunan", "番茄牛腩", MEAT, 520.0, 34.0, 30.0, 24.0, fiber = 3.0, sodium = 880.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("牛腩", 160.0, "g"),
                main("番茄", 180.0, "g"),
                season("姜", 10.0, "g"),
                season("生抽", 15.0, "ml"),
                season("八角", 2.0, "g")
            )),
        dish("tudou niurou", "土豆烧牛肉", MEAT, 560.0, 32.0, 32.0, 36.0, fiber = 4.0, sodium = 900.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("牛肉", 140.0, "g"),
                main("土豆", 150.0, "g"),
                main("胡萝卜", 50.0, "g"),
                season("生抽", 15.0, "ml"),
                season("八角", 2.0, "g")
            )),
        dish("suanxiang paigu", "蒜香排骨", MEAT, 580.0, 34.0, 38.0, 20.0, fiber = 0.0, sodium = 880.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("排骨", 170.0, "g"),
                season("蒜", 30.0, "g"),
                season("生抽", 15.0, "ml"),
                season("蜂蜜", 10.0, "g"),
                season("淀粉", 10.0, "g")
            )),
        dish("tangcu paigu", "糖醋排骨", MEAT, 620.0, 32.0, 36.0, 38.0, fiber = 0.0, sodium = 1020.0,
            tags = listOf("家常", "浙菜"),
            ingredients = listOf(
                main("排骨", 170.0, "g"),
                season("香醋", 30.0, "ml"),
                season("白糖", 25.0, "g"),
                season("生抽", 15.0, "ml"),
                season("姜", 10.0, "g")
            )),
        dish("hongshao yukuai", "红烧鱼块", MEAT, 460.0, 36.0, 26.0, 14.0, fiber = 1.0, sodium = 920.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("草鱼", 200.0, "g"),
                season("生抽", 18.0, "ml"),
                season("老抽", 8.0, "ml"),
                season("冰糖", 10.0, "g"),
                season("姜", 10.0, "g")
            )),
        dish("xiangjian jixiong", "香煎鸡胸", MEAT, 280.0, 42.0, 8.0, 4.0, fiber = 0.0, sodium = 420.0,
            tags = listOf("低脂", "高蛋白"),
            ingredients = listOf(
                main("鸡胸肉", 180.0, "g"),
                season("黑胡椒", 3.0, "g"),
                season("盐", 2.0, "g"),
                season("橄榄油", 5.0, "ml")
            )),
        dish("kaojitui", "烤鸡腿", MEAT, 520.0, 40.0, 32.0, 12.0, fiber = 0.0, sodium = 860.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("鸡腿", 200.0, "g"),
                season("生抽", 15.0, "ml"),
                season("蜂蜜", 10.0, "g"),
                season("五香粉", 5.0, "g")
            )),
        dish("roupo qiezi", "肉末茄子", MEAT, 480.0, 18.0, 34.0, 28.0, fiber = 4.0, sodium = 920.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("茄子", 200.0, "g"),
                main("肉末", 60.0, "g"),
                season("蒜", 15.0, "g"),
                season("生抽", 12.0, "ml"),
                season("豆瓣酱", 10.0, "g")
            )),
        dish("huadan xiaren", "滑蛋虾仁", MEAT, 340.0, 28.0, 20.0, 12.0, fiber = 1.0, sodium = 680.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("虾仁", 150.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("牛奶", 20.0, "ml"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("qingchao xiaren", "清炒虾仁", MEAT, 260.0, 34.0, 10.0, 6.0, fiber = 0.0, sodium = 520.0,
            tags = listOf("家常", "低脂", "高蛋白"),
            ingredients = listOf(
                main("虾仁", 180.0, "g"),
                main("黄瓜", 50.0, "g"),
                season("蛋清", 10.0, "g"),
                season("淀粉", 8.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("congbao yangrou", "葱爆羊肉", MEAT, 460.0, 32.0, 30.0, 12.0, fiber = 1.0, sodium = 880.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("羊肉", 150.0, "g"),
                main("大葱", 80.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 8.0, "ml"),
                season("蒜", 10.0, "g")
            )),
        dish("ziran yangrou", "孜然羊肉", MEAT, 520.0, 34.0, 34.0, 14.0, fiber = 2.0, sodium = 920.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("羊肉", 160.0, "g"),
                main("洋葱", 50.0, "g"),
                season("孜然", 8.0, "g"),
                season("辣椒面", 6.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("lurou", "卤牛肉", MEAT, 320.0, 42.0, 12.0, 6.0, fiber = 0.0, sodium = 980.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("牛腱", 150.0, "g"),
                season("生抽", 25.0, "ml"),
                season("八角", 3.0, "g"),
                season("桂皮", 2.0, "g"),
                season("姜", 10.0, "g")
            )),
        dish("jiangya", "酱鸭", MEAT, 480.0, 34.0, 30.0, 16.0, fiber = 0.0, sodium = 1050.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸭肉", 180.0, "g"),
                season("生抽", 20.0, "ml"),
                season("老抽", 10.0, "ml"),
                season("冰糖", 10.0, "g"),
                season("八角", 3.0, "g")
            )),
        dish("shaoji", "烧鸡", MEAT, 560.0, 42.0, 34.0, 10.0, fiber = 0.0, sodium = 940.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("三黄鸡", 200.0, "g"),
                season("生抽", 20.0, "ml"),
                season("五香粉", 5.0, "g"),
                season("姜", 10.0, "g"),
                season("蜂蜜", 10.0, "g")
            )),
        dish("zhenzhu wanzi", "珍珠丸子", MEAT, 460.0, 28.0, 28.0, 24.0, fiber = 2.0, sodium = 820.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("猪肉末", 150.0, "g"),
                main("糯米", 50.0, "g"),
                main("马蹄", 30.0, "g"),
                season("生抽", 12.0, "ml"),
                season("淀粉", 8.0, "g")
            )),
        dish("sixi wanzi", "四喜丸子", MEAT, 620.0, 34.0, 42.0, 22.0, fiber = 2.0, sodium = 1080.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("猪肉末", 200.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("马蹄", 30.0, "g"),
                season("生抽", 18.0, "ml"),
                season("淀粉", 12.0, "g")
            )),
        dish("zhaji", "炸鸡", MEAT, 600.0, 36.0, 40.0, 24.0, fiber = 1.0, sodium = 1180.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("鸡腿", 200.0, "g"),
                main("面粉", 50.0, "g"),
                main("面包糠", 30.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("盐", 3.0, "g")
            )),

        // ===== 素菜 =====
        dish("xihualan", "蒜蓉西兰花", VEGETABLE, 120.0, 6.0, 7.0, 9.0, fiber = 4.0, sodium = 280.0,
            tags = listOf("低脂", "高纤维"),
            ingredients = listOf(
                main("西兰花", 200.0, "g"),
                main("大蒜", 12.0, "g"),
                season("食用油", 8.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("suanla tudousi", "酸辣土豆丝", VEGETABLE, 210.0, 3.0, 8.0, 32.0, fiber = 2.5, sodium = 520.0,
            tags = listOf(),
            ingredients = listOf(
                main("土豆", 200.0, "g"),
                main("干辣椒", 4.0, "g"),
                main("花椒", 2.0, "g"),
                season("香醋", 15.0, "ml"),
                season("盐", 3.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("mapo doufu", "麻婆豆腐", VEGETABLE, 280.0, 18.0, 18.0, 10.0, fiber = 2.0, sodium = 880.0,
            tags = listOf("下饭"),
            ingredients = listOf(
                main("嫩豆腐", 250.0, "g"),
                main("肉末", 40.0, "g"),
                season("郫县豆瓣", 15.0, "g"),
                season("花椒粉", 3.0, "g"),
                season("生抽", 8.0, "ml")
            )),
        dish("cao qingcai", "清炒时蔬", VEGETABLE, 90.0, 3.0, 6.0, 7.0, fiber = 3.0, sodium = 260.0,
            tags = listOf("低脂", "高纤维"),
            ingredients = listOf(
                main("绿叶青菜", 250.0, "g"),
                main("大蒜", 10.0, "g"),
                season("食用油", 8.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("disanxian", "地三鲜", VEGETABLE, 320.0, 5.0, 22.0, 26.0, fiber = 3.5, sodium = 560.0,
            tags = listOf(),
            ingredients = listOf(
                main("茄子", 120.0, "g"),
                main("土豆", 100.0, "g"),
                main("青椒", 50.0, "g"),
                season("生抽", 12.0, "ml"),
                season("蚝油", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("liangban huanggua", "凉拌黄瓜", VEGETABLE, 80.0, 2.0, 5.0, 7.0, fiber = 2.0, sodium = 480.0,
            tags = listOf("低脂", "开胃"),
            ingredients = listOf(
                main("黄瓜", 200.0, "g"),
                main("大蒜", 10.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("香油", 5.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("xianggu qingcai", "香菇青菜", VEGETABLE, 110.0, 4.0, 6.0, 10.0, fiber = 4.0, sodium = 300.0,
            tags = listOf("低脂"),
            ingredients = listOf(
                main("香菇", 100.0, "g"),
                main("青菜", 150.0, "g"),
                season("食用油", 8.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("fanqie chaodan", "番茄炒蛋", VEGETABLE, 190.0, 12.0, 12.0, 10.0, fiber = 1.5, sodium = 380.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("番茄", 180.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("葱", 10.0, "g"),
                season("白糖", 5.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("ganbian doujiao", "干煸豆角", VEGETABLE, 260.0, 8.0, 18.0, 20.0, fiber = 5.0, sodium = 720.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("四季豆", 180.0, "g"),
                main("肉末", 30.0, "g"),
                season("干辣椒", 8.0, "g"),
                season("蒜", 10.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("qingjiao tudousi", "青椒土豆丝", VEGETABLE, 190.0, 4.0, 8.0, 28.0, fiber = 3.0, sodium = 460.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("土豆", 200.0, "g"),
                main("青椒", 50.0, "g"),
                season("蒜", 10.0, "g"),
                season("香醋", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("hongshao qiezi", "红烧茄子", VEGETABLE, 320.0, 5.0, 22.0, 26.0, fiber = 4.0, sodium = 720.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("茄子", 220.0, "g"),
                season("蒜", 15.0, "g"),
                season("生抽", 12.0, "ml"),
                season("白糖", 8.0, "g"),
                season("食用油", 12.0, "ml")
            )),
        dish("yuxiang qiezi", "鱼香茄子", VEGETABLE, 360.0, 6.0, 24.0, 30.0, fiber = 4.0, sodium = 880.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("茄子", 200.0, "g"),
                season("郫县豆瓣", 15.0, "g"),
                season("香醋", 15.0, "ml"),
                season("白糖", 12.0, "g"),
                season("蒜", 10.0, "g")
            )),
        dish("suanrong jinzhengu", "蒜蓉金针菇", VEGETABLE, 150.0, 5.0, 8.0, 14.0, fiber = 3.0, sodium = 420.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("金针菇", 200.0, "g"),
                season("蒜", 20.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 6.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("liangban muer", "凉拌木耳", VEGETABLE, 110.0, 3.0, 7.0, 10.0, fiber = 3.0, sodium = 480.0,
            tags = listOf("凉菜", "低脂"),
            ingredients = listOf(
                main("黑木耳", 150.0, "g"),
                season("蒜", 15.0, "g"),
                season("香醋", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("qingchao youmaicai", "清炒油麦菜", VEGETABLE, 90.0, 3.0, 6.0, 7.0, fiber = 3.0, sodium = 240.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("油麦菜", 250.0, "g"),
                season("蒜", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 6.0, "ml")
            )),
        dish("shousi baocai", "手撕包菜", VEGETABLE, 140.0, 4.0, 8.0, 14.0, fiber = 3.0, sodium = 520.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("圆白菜", 220.0, "g"),
                season("干辣椒", 6.0, "g"),
                season("蒜", 10.0, "g"),
                season("香醋", 10.0, "ml"),
                season("生抽", 8.0, "ml")
            )),
        dish("ganguo huacai", "干锅花菜", VEGETABLE, 230.0, 6.0, 14.0, 20.0, fiber = 4.0, sodium = 720.0,
            tags = listOf("湘菜", "下饭"),
            ingredients = listOf(
                main("花菜", 200.0, "g"),
                main("五花肉", 30.0, "g"),
                season("蒜", 15.0, "g"),
                season("干辣椒", 8.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("kugua chaodan", "苦瓜炒蛋", VEGETABLE, 180.0, 11.0, 12.0, 10.0, fiber = 3.0, sodium = 380.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("苦瓜", 150.0, "g"),
                main("鸡蛋", 2.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("shangtang wawacai", "上汤娃娃菜", VEGETABLE, 160.0, 6.0, 8.0, 16.0, fiber = 3.0, sodium = 620.0,
            tags = listOf("家常", "清淡"),
            ingredients = listOf(
                main("娃娃菜", 220.0, "g"),
                main("皮蛋", 1.0, "个"),
                main("枸杞", 5.0, "g"),
                main("高汤", 150.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("qingchao huacai", "清炒花菜", VEGETABLE, 130.0, 4.0, 7.0, 14.0, fiber = 4.0, sodium = 280.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("花菜", 220.0, "g"),
                season("蒜", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 6.0, "ml")
            )),
        dish("liangban bocai", "凉拌菠菜", VEGETABLE, 100.0, 4.0, 6.0, 8.0, fiber = 3.0, sodium = 420.0,
            tags = listOf("凉菜", "低脂"),
            ingredients = listOf(
                main("菠菜", 200.0, "g"),
                season("蒜", 10.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("jiucai chaodan", "韭菜炒蛋", VEGETABLE, 210.0, 12.0, 14.0, 10.0, fiber = 2.0, sodium = 420.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("韭菜", 120.0, "g"),
                main("鸡蛋", 2.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("songren yumi", "松仁玉米", VEGETABLE, 280.0, 6.0, 14.0, 34.0, fiber = 5.0, sodium = 260.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("玉米粒", 150.0, "g"),
                main("青豆", 50.0, "g"),
                main("松仁", 20.0, "g"),
                season("白糖", 8.0, "g"),
                season("食用油", 6.0, "ml")
            )),
        dish("suanla baicai", "酸辣白菜", VEGETABLE, 140.0, 3.0, 7.0, 18.0, fiber = 2.0, sodium = 620.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("白菜", 220.0, "g"),
                season("干辣椒", 6.0, "g"),
                season("香醋", 15.0, "ml"),
                season("白糖", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("hongshao doufu", "红烧豆腐", VEGETABLE, 260.0, 16.0, 16.0, 14.0, fiber = 2.0, sodium = 820.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("豆腐", 250.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 6.0, "ml"),
                season("白糖", 8.0, "g"),
                season("蒜", 10.0, "g")
            )),
        dish("jiachang doufu", "家常豆腐", VEGETABLE, 320.0, 18.0, 20.0, 18.0, fiber = 3.0, sodium = 880.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("豆腐", 220.0, "g"),
                main("肉末", 40.0, "g"),
                season("郫县豆瓣", 12.0, "g"),
                season("蒜", 10.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("qingchao lusun", "清炒芦笋", VEGETABLE, 120.0, 4.0, 7.0, 10.0, fiber = 4.0, sodium = 260.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("芦笋", 200.0, "g"),
                season("蒜", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 6.0, "ml")
            )),
        dish("haoyou xianggu", "蚝油香菇", VEGETABLE, 160.0, 5.0, 8.0, 16.0, fiber = 4.0, sodium = 560.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("香菇", 180.0, "g"),
                main("青菜", 50.0, "g"),
                season("蚝油", 15.0, "g"),
                season("蒜", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("liangban tudousi", "凉拌土豆丝", VEGETABLE, 160.0, 3.0, 8.0, 22.0, fiber = 2.0, sodium = 520.0,
            tags = listOf("凉菜"),
            ingredients = listOf(
                main("土豆", 200.0, "g"),
                season("干辣椒", 5.0, "g"),
                season("香醋", 15.0, "ml"),
                season("蒜", 10.0, "g"),
                season("香油", 5.0, "ml")
            )),
        dish("suanrong wawacai", "蒜蓉粉丝娃娃菜", VEGETABLE, 190.0, 5.0, 9.0, 24.0, fiber = 4.0, sodium = 680.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("娃娃菜", 200.0, "g"),
                main("粉丝", 40.0, "g"),
                season("蒜", 20.0, "g"),
                season("生抽", 12.0, "ml"),
                season("食用油", 6.0, "ml")
            )),
        dish("basi digua", "拔丝地瓜", VEGETABLE, 380.0, 3.0, 12.0, 62.0, fiber = 3.0, sodium = 180.0,
            tags = listOf("家常", "小吃"),
            ingredients = listOf(
                main("红薯", 200.0, "g"),
                season("白糖", 40.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("qingchao douya", "清炒豆芽", VEGETABLE, 90.0, 4.0, 6.0, 8.0, fiber = 3.0, sodium = 220.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("绿豆芽", 200.0, "g"),
                season("蒜", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 6.0, "ml")
            )),

        // ===== 主食 / 早餐 / 面食 / 小吃 =====
        dish("mifan", "米饭", STAPLE, 230.0, 5.0, 1.0, 51.0, fiber = 0.0, sodium = 0.0,
            tags = listOf(),
            ingredients = listOf(
                main("大米", 80.0, "g")
            )),
        dish("mantou", "馒头", STAPLE, 220.0, 7.0, 1.0, 45.0, fiber = 0.0, sodium = 0.0,
            tags = listOf(),
            ingredients = listOf(
                main("面粉", 90.0, "g")
            )),
        dish("chao mian", "炒面", STAPLE, 480.0, 12.0, 16.0, 70.0, fiber = 0.0, sodium = 720.0,
            tags = listOf(),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("青菜", 60.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("生抽", 12.0, "ml"),
                season("蚝油", 8.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("xiaomi zhou", "小米粥", STAPLE, 150.0, 4.0, 1.0, 32.0, fiber = 0.0, sodium = 0.0,
            tags = listOf("清淡"),
            ingredients = listOf(
                main("小米", 40.0, "g")
            )),
        dish("danchao fan", "蛋炒饭", STAPLE, 520.0, 14.0, 18.0, 72.0, fiber = 0.0, sodium = 640.0,
            tags = listOf(),
            ingredients = listOf(
                main("米饭", 180.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("葱", 10.0, "g"),
                main("青豆", 20.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 12.0, "ml")
            )),
        dish("baozi", "肉包子", STAPLE, 250.0, 9.0, 9.0, 33.0, fiber = 1.0, sodium = 480.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("猪肉", 50.0, "g"),
                main("白菜", 30.0, "g"),
                season("酵母", 2.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("caibao", "香菇青菜包", STAPLE, 210.0, 7.0, 6.0, 32.0, fiber = 3.0, sodium = 420.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("香菇", 40.0, "g"),
                main("青菜", 60.0, "g"),
                season("酵母", 2.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("xiaolongbao", "小笼包", STAPLE, 320.0, 13.0, 14.0, 34.0, fiber = 1.0, sodium = 620.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 90.0, "g"),
                main("猪肉", 60.0, "g"),
                main("皮冻", 20.0, "g"),
                season("姜", 5.0, "g"),
                season("生抽", 8.0, "ml")
            )),
        dish("shengjianbao", "生煎包", STAPLE, 380.0, 14.0, 18.0, 40.0, fiber = 2.0, sodium = 700.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("猪肉", 60.0, "g"),
                main("葱", 10.0, "g"),
                season("酵母", 2.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("jiaozi", "猪肉白菜饺子", STAPLE, 340.0, 15.0, 12.0, 42.0, fiber = 2.0, sodium = 680.0,
            tags = listOf("面食", "家常"),
            ingredients = listOf(
                main("面粉", 110.0, "g"),
                main("猪肉", 50.0, "g"),
                main("白菜", 50.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("huntun", "鲜肉馄饨", STAPLE, 250.0, 12.0, 9.0, 30.0, fiber = 1.0, sodium = 620.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("馄饨皮", 90.0, "g"),
                main("猪肉", 50.0, "g"),
                main("虾皮", 5.0, "g"),
                main("紫菜", 3.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("shaomai", "烧麦", STAPLE, 300.0, 10.0, 10.0, 42.0, fiber = 2.0, sodium = 560.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("糯米", 50.0, "g"),
                main("猪肉", 30.0, "g"),
                main("香菇", 20.0, "g"),
                season("生抽", 8.0, "ml")
            )),
        dish("guotie", "锅贴", STAPLE, 360.0, 14.0, 14.0, 44.0, fiber = 2.0, sodium = 680.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("猪肉", 50.0, "g"),
                main("白菜", 40.0, "g"),
                season("食用油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("huajuan", "花卷", STAPLE, 230.0, 7.0, 2.0, 46.0, fiber = 1.0, sodium = 5.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                season("酵母", 2.0, "g"),
                season("食用油", 5.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("yutiao", "油条", STAPLE, 380.0, 7.0, 22.0, 42.0, fiber = 1.0, sodium = 480.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                season("食用油", 15.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("shaobing", "烧饼", STAPLE, 320.0, 8.0, 12.0, 45.0, fiber = 2.0, sodium = 420.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                season("食用油", 10.0, "ml"),
                season("芝麻", 5.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("roujiamo", "肉夹馍", STAPLE, 520.0, 24.0, 22.0, 58.0, fiber = 3.0, sodium = 980.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("白吉馍", 120.0, "g"),
                main("卤牛肉", 80.0, "g"),
                main("青椒", 20.0, "g"),
                main("香菜", 5.0, "g")
            )),
        dish("jianbingguozi", "煎饼果子", STAPLE, 430.0, 14.0, 18.0, 52.0, fiber = 3.0, sodium = 720.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("绿豆面", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("薄脆", 20.0, "g"),
                main("葱", 10.0, "g"),
                season("甜面酱", 10.0, "g")
            )),
        dish("shouzhuabing", "手抓饼", STAPLE, 450.0, 9.0, 24.0, 52.0, fiber = 2.0, sodium = 780.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("生菜", 20.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("jidan guanbing", "鸡蛋灌饼", STAPLE, 480.0, 14.0, 22.0, 56.0, fiber = 2.0, sodium = 760.0,
            tags = listOf("早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("生菜", 20.0, "g"),
                season("食用油", 12.0, "ml"),
                season("甜面酱", 10.0, "g")
            )),
        dish("changfen", "肠粉", STAPLE, 280.0, 9.0, 6.0, 50.0, fiber = 1.0, sodium = 520.0,
            tags = listOf("早餐", "粤菜"),
            ingredients = listOf(
                main("米浆", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("虾仁", 30.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 5.0, "ml")
            )),
        dish("zongzi", "粽子", STAPLE, 350.0, 8.0, 5.0, 68.0, fiber = 2.0, sodium = 280.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("糯米", 120.0, "g"),
                main("红枣", 20.0, "g"),
                season("白糖", 10.0, "g")
            )),
        dish("tangyuan", "汤圆", STAPLE, 320.0, 7.0, 10.0, 50.0, fiber = 2.0, sodium = 180.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("糯米粉", 100.0, "g"),
                main("黑芝麻", 20.0, "g"),
                season("白糖", 15.0, "g"),
                season("猪油", 8.0, "g")
            )),
        dish("niangao", "炒年糕", STAPLE, 330.0, 8.0, 6.0, 66.0, fiber = 2.0, sodium = 620.0,
            tags = listOf("小吃", "浙菜"),
            ingredients = listOf(
                main("年糕", 150.0, "g"),
                main("青菜", 50.0, "g"),
                main("胡萝卜", 30.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 8.0, "ml")
            )),
        dish("mianbao", "吐司面包", STAPLE, 280.0, 8.0, 5.0, 52.0, fiber = 2.0, sodium = 320.0,
            tags = listOf("早餐"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 50.0, "ml"),
                season("白糖", 8.0, "g"),
                season("黄油", 8.0, "g")
            )),
        dish("quanmai mianbao", "全麦面包", STAPLE, 250.0, 10.0, 4.0, 46.0, fiber = 5.0, sodium = 300.0,
            tags = listOf("早餐"),
            ingredients = listOf(
                main("全麦粉", 100.0, "g"),
                season("酵母", 2.0, "g"),
                season("水", 60.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("yumi", "煮玉米", STAPLE, 150.0, 5.0, 2.0, 32.0, fiber = 3.0, sodium = 10.0,
            tags = listOf("早餐", "清淡"),
            ingredients = listOf(
                main("玉米", 200.0, "g")
            )),
        dish("hongshu", "蒸红薯", STAPLE, 130.0, 2.0, 0.0, 30.0, fiber = 3.0, sodium = 10.0,
            tags = listOf("早餐", "清淡"),
            ingredients = listOf(
                main("红薯", 180.0, "g")
            )),
        dish("yumizha zhou", "玉米碴粥", STAPLE, 130.0, 4.0, 1.0, 28.0, fiber = 2.0, sodium = 5.0,
            tags = listOf("早餐", "清淡"),
            ingredients = listOf(
                main("玉米碴", 40.0, "g")
            )),
        dish("babao zhou", "八宝粥", STAPLE, 220.0, 7.0, 3.0, 44.0, fiber = 3.0, sodium = 15.0,
            tags = listOf("早餐"),
            ingredients = listOf(
                main("糯米", 30.0, "g"),
                main("红豆", 20.0, "g"),
                main("花生", 15.0, "g"),
                main("红枣", 10.0, "g"),
                main("桂圆", 10.0, "g")
            )),
        dish("nangua zhou", "南瓜小米粥", STAPLE, 140.0, 4.0, 1.0, 31.0, fiber = 2.0, sodium = 10.0,
            tags = listOf("早餐", "清淡"),
            ingredients = listOf(
                main("南瓜", 80.0, "g"),
                main("小米", 35.0, "g")
            )),
        dish("doujiang", "豆浆", STAPLE, 90.0, 7.0, 4.0, 6.0, fiber = 2.0, sodium = 10.0,
            tags = listOf("早餐", "清淡"),
            ingredients = listOf(
                main("黄豆", 40.0, "g"),
                main("水", 300.0, "ml")
            )),
        dish("malatang", "麻辣烫", STAPLE, 520.0, 20.0, 28.0, 46.0, fiber = 5.0, sodium = 1200.0,
            tags = listOf("小吃", "川菜"),
            ingredients = listOf(
                main("各类蔬菜", 150.0, "g"),
                main("豆腐", 50.0, "g"),
                main("粉丝", 50.0, "g"),
                season("麻辣底料", 30.0, "g")
            )),
        dish("guandongzhu", "关东煮", STAPLE, 220.0, 14.0, 8.0, 24.0, fiber = 3.0, sodium = 880.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("白萝卜", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("豆腐", 50.0, "g"),
                main("魔芋", 50.0, "g")
            )),
        dish("shousi", "寿司", STAPLE, 260.0, 10.0, 3.0, 50.0, fiber = 2.0, sodium = 520.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("米饭", 120.0, "g"),
                main("海苔", 3.0, "g"),
                main("三文鱼", 40.0, "g"),
                main("黄瓜", 20.0, "g"),
                season("醋", 8.0, "ml")
            )),
        dish("pisa", "披萨", STAPLE, 550.0, 22.0, 24.0, 60.0, fiber = 4.0, sodium = 980.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("面饼", 120.0, "g"),
                main("芝士", 40.0, "g"),
                main("火腿", 30.0, "g"),
                season("番茄酱", 20.0, "g")
            )),
        dish("hanbao", "汉堡", STAPLE, 540.0, 25.0, 26.0, 52.0, fiber = 3.0, sodium = 1020.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("面包胚", 100.0, "g"),
                main("鸡腿肉", 80.0, "g"),
                main("生菜", 20.0, "g"),
                main("芝士", 15.0, "g"),
                season("沙拉酱", 15.0, "g")
            )),
        dish("shutiao", "薯条", STAPLE, 350.0, 4.0, 18.0, 45.0, fiber = 3.0, sodium = 420.0,
            tags = listOf("小吃"),
            ingredients = listOf(
                main("土豆", 150.0, "g"),
                season("食用油", 15.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("luosifen", "螺蛳粉", STAPLE, 520.0, 16.0, 20.0, 66.0, fiber = 4.0, sodium = 1350.0,
            tags = listOf("小吃", "面食"),
            ingredients = listOf(
                main("米粉", 150.0, "g"),
                main("酸笋", 40.0, "g"),
                main("青菜", 50.0, "g"),
                main("花生", 20.0, "g"),
                season("螺蛳汤底", 80.0, "g")
            )),
        dish("danmian", "担担面", STAPLE, 460.0, 18.0, 20.0, 52.0, fiber = 3.0, sodium = 980.0,
            tags = listOf("面食", "川菜"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("肉末", 50.0, "g"),
                main("芽菜", 20.0, "g"),
                main("花生", 10.0, "g"),
                season("辣椒油", 15.0, "ml")
            )),
        dish("zhajiangmian", "炸酱面", STAPLE, 520.0, 20.0, 24.0, 58.0, fiber = 4.0, sodium = 1080.0,
            tags = listOf("面食", "家常"),
            ingredients = listOf(
                main("面条", 160.0, "g"),
                main("猪肉", 60.0, "g"),
                main("黄瓜", 50.0, "g"),
                main("葱", 10.0, "g"),
                season("甜面酱", 30.0, "g")
            )),
        dish("yangzhou chaofan", "扬州炒饭", STAPLE, 560.0, 18.0, 18.0, 78.0, fiber = 2.0, sodium = 820.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("米饭", 180.0, "g"),
                main("虾仁", 30.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("火腿", 20.0, "g"),
                main("青豆", 20.0, "g")
            )),
        dish("liangmian", "凉面", STAPLE, 390.0, 11.0, 14.0, 54.0, fiber = 3.0, sodium = 820.0,
            tags = listOf("面食", "川菜"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("黄瓜", 50.0, "g"),
                season("芝麻酱", 20.0, "g"),
                season("辣椒油", 10.0, "ml"),
                season("蒜", 10.0, "g")
            )),
        dish("chao mifen", "炒米粉", STAPLE, 430.0, 12.0, 14.0, 62.0, fiber = 3.0, sodium = 860.0,
            tags = listOf("面食", "家常"),
            ingredients = listOf(
                main("米粉", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("青菜", 50.0, "g"),
                main("肉丝", 30.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("guokui", "锅盔", STAPLE, 420.0, 11.0, 14.0, 62.0, fiber = 3.0, sodium = 680.0,
            tags = listOf("面食", "小吃"),
            ingredients = listOf(
                main("面粉", 120.0, "g"),
                season("食用油", 12.0, "ml"),
                season("芝麻", 5.0, "g"),
                season("盐", 2.0, "g")
            )),

        // ===== 汤羹 =====
        dish("zicai danhua tang", "紫菜蛋花汤", SOUP, 90.0, 6.0, 4.0, 7.0, fiber = 0.0, sodium = 560.0,
            tags = listOf("低脂"),
            ingredients = listOf(
                main("紫菜", 5.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("虾皮", 3.0, "g"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        dish("fanqie jidan tang", "番茄蛋汤", SOUP, 110.0, 7.0, 5.0, 9.0, fiber = 0.0, sodium = 480.0,
            tags = listOf(),
            ingredients = listOf(
                main("番茄", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 5.0, "ml")
            )),
        dish("donggu paigu tang", "冬瓜排骨汤", SOUP, 290.0, 20.0, 18.0, 8.0, fiber = 0.0, sodium = 520.0,
            tags = listOf("高蛋白"),
            ingredients = listOf(
                main("排骨", 150.0, "g"),
                main("冬瓜", 200.0, "g"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("luobo paigu tang", "萝卜排骨汤", SOUP, 310.0, 21.0, 20.0, 9.0, fiber = 0.0, sodium = 540.0,
            tags = listOf(),
            ingredients = listOf(
                main("排骨", 150.0, "g"),
                main("白萝卜", 200.0, "g"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("haidai paigu tang", "海带排骨汤", SOUP, 300.0, 20.0, 18.0, 12.0, fiber = 2.0, sodium = 620.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("排骨", 150.0, "g"),
                main("海带", 100.0, "g"),
                season("姜", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("huanggua dan tang", "黄瓜蛋汤", SOUP, 100.0, 6.0, 5.0, 8.0, fiber = 1.0, sodium = 420.0,
            tags = listOf("家常", "清淡"),
            ingredients = listOf(
                main("黄瓜", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        dish("douyu tang", "豆腐鲫鱼汤", SOUP, 340.0, 28.0, 18.0, 10.0, fiber = 1.0, sodium = 580.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("鲫鱼", 200.0, "g"),
                main("豆腐", 150.0, "g"),
                season("姜", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("yumi paigu tang", "玉米排骨汤", SOUP, 380.0, 22.0, 22.0, 24.0, fiber = 3.0, sodium = 580.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("排骨", 150.0, "g"),
                main("玉米", 150.0, "g"),
                main("胡萝卜", 50.0, "g"),
                season("姜", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("lianou paigu tang", "莲藕排骨汤", SOUP, 390.0, 22.0, 22.0, 28.0, fiber = 4.0, sodium = 600.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("排骨", 150.0, "g"),
                main("莲藕", 180.0, "g"),
                season("姜", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("shenxian tang", "三鲜汤", SOUP, 180.0, 14.0, 8.0, 14.0, fiber = 1.0, sodium = 720.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("虾仁", 50.0, "g"),
                main("火腿", 30.0, "g"),
                main("香菇", 50.0, "g"),
                main("青菜", 50.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("suanla tang", "酸辣汤", SOUP, 190.0, 8.0, 7.0, 24.0, fiber = 2.0, sodium = 980.0,
            tags = listOf("川菜", "开胃"),
            ingredients = listOf(
                main("豆腐", 50.0, "g"),
                main("木耳", 30.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("香醋", 20.0, "ml"),
                season("白胡椒", 3.0, "g"),
                season("淀粉", 8.0, "g")
            )),
        dish("hongdou tang", "红豆汤", SOUP, 220.0, 7.0, 1.0, 46.0, fiber = 7.0, sodium = 20.0,
            tags = listOf("小吃", "清淡"),
            ingredients = listOf(
                main("红豆", 60.0, "g"),
                season("冰糖", 20.0, "g")
            )),
        dish("yiner geng", "银耳羹", SOUP, 160.0, 2.0, 0.0, 38.0, fiber = 6.0, sodium = 15.0,
            tags = listOf("小吃", "清淡"),
            ingredients = listOf(
                main("银耳", 20.0, "g"),
                main("红枣", 15.0, "g"),
                season("冰糖", 15.0, "g")
            )),
        dish("niunan tang", "萝卜牛腩汤", SOUP, 420.0, 30.0, 26.0, 18.0, fiber = 3.0, sodium = 760.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("牛腩", 150.0, "g"),
                main("白萝卜", 180.0, "g"),
                season("姜", 10.0, "g"),
                season("八角", 2.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("haixian geda tang", "海鲜疙瘩汤", SOUP, 280.0, 14.0, 8.0, 36.0, fiber = 2.0, sodium = 820.0,
            tags = listOf("家常", "面食"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("虾仁", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("青菜", 50.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("luosong tang", "罗宋汤", SOUP, 260.0, 10.0, 12.0, 28.0, fiber = 4.0, sodium = 820.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("番茄", 120.0, "g"),
                main("土豆", 80.0, "g"),
                main("胡萝卜", 50.0, "g"),
                main("牛肉", 50.0, "g"),
                season("番茄酱", 15.0, "g")
            )),
        dish("weizeng tang", "味噌汤", SOUP, 90.0, 6.0, 3.0, 10.0, fiber = 2.0, sodium = 680.0,
            tags = listOf("家常", "清淡"),
            ingredients = listOf(
                season("味噌", 20.0, "g"),
                main("豆腐", 80.0, "g"),
                main("海带", 20.0, "g"),
                main("葱", 10.0, "g")
            )),
        dish("donggua xiapi tang", "冬瓜虾皮汤", SOUP, 90.0, 5.0, 3.0, 10.0, fiber = 1.0, sodium = 520.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("冬瓜", 200.0, "g"),
                main("虾皮", 8.0, "g"),
                season("姜", 5.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("shanyao paigu tang", "山药排骨汤", SOUP, 370.0, 22.0, 20.0, 26.0, fiber = 3.0, sodium = 580.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("排骨", 150.0, "g"),
                main("山药", 150.0, "g"),
                season("姜", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("bocai danhua tang", "菠菜蛋花汤", SOUP, 100.0, 6.0, 5.0, 7.0, fiber = 2.0, sodium = 460.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("菠菜", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            ))
    )

    val byId: Map<String, Dish> = dishes.associateBy { it.id }

    fun categories(): List<DishCategory> = listOf(MEAT, VEGETABLE, STAPLE, SOUP, OTHER)
}
