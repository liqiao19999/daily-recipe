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

    private fun group1(): List<Dish> = listOf(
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
            tags = listOf("川菜", "下饭"),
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
            tags = listOf("川菜", "下饭"),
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
            ))
    )

    private fun group2(): List<Dish> = listOf(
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
        dish("guobaorou", "锅包肉", MEAT, 860.0, 44.0, 47.0, 66.0, fiber = 0.4, sodium = 695.0,
            tags = listOf("东北菜", "酸甜"),
            ingredients = listOf(
                main("猪里脊", 180.0, "g"),
                season("淀粉", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("白糖", 20.0, "g"),
                season("醋", 20.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("食用油", 30.0, "ml"),
                season("葱", 5.0, "g")
            )),
        dish("liurouduan", "溜肉段", MEAT, 625.0, 32.0, 35.0, 46.0, fiber = 1.1, sodium = 705.0,
            tags = listOf("东北菜", "下饭"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                season("淀粉", 40.0, "g"),
                main("青椒", 40.0, "g"),
                main("胡萝卜", 20.0, "g"),
                season("生抽", 10.0, "ml"),
                season("醋", 8.0, "ml"),
                season("白糖", 6.0, "g"),
                season("食用油", 25.0, "ml")
            )),
        dish("zhurou_dun_fentiao", "猪肉炖粉条", MEAT, 985.0, 11.0, 64.0, 75.0, fiber = 1.3, sodium = 3120.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("五花肉", 120.0, "g"),
                main("宽粉", 80.0, "g"),
                main("酸菜", 100.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("生抽", 12.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("suancai_bairou", "酸菜白肉", MEAT, 765.0, 9.0, 53.0, 50.0, fiber = 2.6, sodium = 3020.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("五花肉", 100.0, "g"),
                main("酸菜", 150.0, "g"),
                main("粉丝", 50.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("xiaoji_dun_mogu", "小鸡炖蘑菇", MEAT, 545.0, 39.0, 20.0, 50.0, fiber = 3.1, sodium = 1990.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("鸡肉", 200.0, "g"),
                main("香菇", 80.0, "g"),
                main("粉丝", 50.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("生抽", 12.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("paigu_dun_doujiao", "排骨炖豆角", MEAT, 635.0, 36.0, 42.0, 29.0, fiber = 4.7, sodium = 1990.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("排骨", 180.0, "g"),
                main("四季豆", 150.0, "g"),
                main("土豆", 100.0, "g"),
                main("姜", 8.0, "g"),
                season("生抽", 12.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("shazhucai", "杀猪菜", MEAT, 815.0, 21.0, 54.0, 50.0, fiber = 2.4, sodium = 3075.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("五花肉", 100.0, "g"),
                main("酸菜", 150.0, "g"),
                main("猪血", 100.0, "g"),
                main("粉丝", 50.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("jiang_dagu", "酱大骨", MEAT, 770.0, 44.0, 58.0, 15.0, fiber = 0.8, sodium = 1790.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("排骨", 250.0, "g"),
                season("生抽", 20.0, "ml"),
                season("老抽", 8.0, "ml"),
                season("冰糖", 10.0, "g"),
                main("八角", 2.0, "g"),
                main("姜", 10.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("dongbei_luandun", "东北乱炖", MEAT, 470.0, 25.0, 28.0, 30.0, fiber = 5.0, sodium = 1950.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("排骨", 120.0, "g"),
                main("土豆", 100.0, "g"),
                main("茄子", 100.0, "g"),
                main("番茄", 80.0, "g"),
                main("青椒", 50.0, "g"),
                season("生抽", 12.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("demoli_dunyu", "得莫利炖鱼", MEAT, 550.0, 55.0, 14.0, 52.0, fiber = 2.6, sodium = 2055.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("鲤鱼", 250.0, "g"),
                main("豆腐", 100.0, "g"),
                main("粉丝", 50.0, "g"),
                main("白菜", 100.0, "g"),
                season("生抽", 12.0, "ml"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("yangrouchuan", "羊肉串", MEAT, 380.0, 30.0, 27.0, 7.0, fiber = 2.5, sodium = 1275.0,
            tags = listOf("西北菜", "小吃"),
            ingredients = listOf(
                main("羊肉", 150.0, "g"),
                season("孜然", 6.0, "g"),
                season("辣椒面", 5.0, "g"),
                season("盐", 3.0, "g"),
                season("食用油", 5.0, "ml")
            )),
        dish("kao_yangpai", "烤羊排", MEAT, 560.0, 50.0, 36.0, 10.0, fiber = 3.1, sodium = 1740.0,
            tags = listOf("西北菜"),
            ingredients = listOf(
                main("羊肉", 250.0, "g"),
                season("孜然", 8.0, "g"),
                season("辣椒面", 5.0, "g"),
                season("盐", 4.0, "g"),
                season("黄酒", 10.0, "ml"),
                main("姜", 8.0, "g")
            )),
        dish("dapanji", "新疆大盘鸡", MEAT, 770.0, 56.0, 40.0, 48.0, fiber = 8.4, sodium = 1260.0,
            tags = listOf("西北菜"),
            ingredients = listOf(
                main("鸡腿", 300.0, "g"),
                main("土豆", 150.0, "g"),
                main("青椒", 80.0, "g"),
                main("洋葱", 50.0, "g"),
                main("干辣椒", 10.0, "g"),
                season("番茄酱", 20.0, "g"),
                season("生抽", 15.0, "ml"),
                main("姜", 8.0, "g"),
                main("大蒜", 10.0, "g")
            )),
        dish("suantang_yu", "酸汤鱼", MEAT, 420.0, 55.0, 16.0, 17.0, fiber = 4.1, sodium = 2525.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("草鱼", 300.0, "g"),
                main("番茄", 150.0, "g"),
                main("酸菜", 80.0, "g"),
                main("豆芽", 100.0, "g"),
                main("姜", 10.0, "g"),
                main("大蒜", 10.0, "g"),
                main("泡椒", 20.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("suantang_feiniu", "酸汤肥牛", MEAT, 455.0, 33.0, 31.0, 16.0, fiber = 5.1, sodium = 1540.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("肥牛", 150.0, "g"),
                main("金针菇", 100.0, "g"),
                main("豆芽", 100.0, "g"),
                main("泡椒", 20.0, "g"),
                main("番茄", 100.0, "g"),
                season("香醋", 10.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("ningmeng_shousiji", "柠檬手撕鸡", MEAT, 255.0, 31.0, 8.0, 15.0, fiber = 0.8, sodium = 775.0,
            tags = listOf("云贵菜", "凉菜", "低脂"),
            ingredients = listOf(
                main("鸡胸肉", 150.0, "g"),
                main("柠檬", 30.0, "g"),
                main("小米辣", 10.0, "g"),
                main("香菜", 10.0, "g"),
                main("大蒜", 10.0, "g"),
                season("鱼露", 10.0, "ml"),
                season("白糖", 5.0, "g")
            )),
        dish("zheergen_chao_larou", "折耳根炒腊肉", MEAT, 760.0, 17.0, 65.0, 21.0, fiber = 5.3, sodium = 940.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("腊肉", 120.0, "g"),
                main("折耳根", 100.0, "g"),
                main("蒜苗", 50.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("maoxuewang", "毛血旺", MEAT, 660.0, 47.0, 41.0, 26.0, fiber = 5.8, sodium = 2220.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("鸭血", 150.0, "g"),
                main("午餐肉", 80.0, "g"),
                main("牛肚", 100.0, "g"),
                main("豆芽", 100.0, "g"),
                season("麻辣底料", 25.0, "g"),
                main("干辣椒", 10.0, "g"),
                main("花椒", 5.0, "g"),
                main("大蒜", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("shuizhu_yu", "水煮鱼", MEAT, 725.0, 57.0, 46.0, 22.0, fiber = 8.4, sodium = 1400.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("草鱼", 300.0, "g"),
                main("豆芽", 150.0, "g"),
                main("干辣椒", 15.0, "g"),
                main("花椒", 8.0, "g"),
                season("麻辣底料", 25.0, "g"),
                season("食用油", 20.0, "ml"),
                main("姜", 8.0, "g")
            )),
        dish("maocai", "冒菜", MEAT, 740.0, 52.0, 37.0, 47.0, fiber = 7.0, sodium = 1545.0,
            tags = listOf("川菜", "小吃"),
            ingredients = listOf(
                main("牛肉", 80.0, "g"),
                main("午餐肉", 50.0, "g"),
                main("土豆", 80.0, "g"),
                main("莲藕", 50.0, "g"),
                main("豆腐皮", 50.0, "g"),
                main("金针菇", 80.0, "g"),
                season("麻辣底料", 20.0, "g"),
                season("芝麻酱", 15.0, "g")
            )),
        dish("boboji", "钵钵鸡", MEAT, 730.0, 52.0, 45.0, 28.0, fiber = 3.6, sodium = 705.0,
            tags = listOf("川菜", "凉菜", "小吃"),
            ingredients = listOf(
                main("鸡肉", 150.0, "g"),
                main("莲藕", 50.0, "g"),
                main("木耳", 30.0, "g"),
                main("豆腐皮", 50.0, "g"),
                season("辣椒油", 20.0, "ml"),
                season("花椒粉", 3.0, "g"),
                season("生抽", 10.0, "ml"),
                season("白糖", 5.0, "g"),
                main("芝麻", 5.0, "g")
            )),
        dish("ganbian_feichang", "干煸肥肠", MEAT, 530.0, 15.0, 48.0, 13.0, fiber = 4.8, sodium = 1425.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("猪大肠", 180.0, "g"),
                main("干辣椒", 10.0, "g"),
                main("花椒", 5.0, "g"),
                main("蒜苗", 50.0, "g"),
                main("姜", 8.0, "g"),
                season("食用油", 15.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("ganguo_paigu", "干锅排骨", MEAT, 940.0, 40.0, 67.0, 45.0, fiber = 8.5, sodium = 1075.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("排骨", 200.0, "g"),
                main("莲藕", 100.0, "g"),
                main("土豆", 100.0, "g"),
                main("干辣椒", 10.0, "g"),
                main("花椒", 5.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                season("食用油", 20.0, "ml")
            ))
    )

    private fun group3(): List<Dish> = listOf(
        dish("ganguo_xia", "干锅虾", MEAT, 550.0, 43.0, 22.0, 47.0, fiber = 7.6, sodium = 1325.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("大虾", 200.0, "g"),
                main("土豆", 100.0, "g"),
                main("莲藕", 80.0, "g"),
                main("芹菜", 50.0, "g"),
                main("干辣椒", 10.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                season("食用油", 20.0, "ml")
            )),
        dish("yuer_shaoji", "芋儿鸡", MEAT, 750.0, 51.0, 40.0, 44.0, fiber = 3.0, sodium = 1360.0,
            tags = listOf("川菜"),
            ingredients = listOf(
                main("鸡肉", 250.0, "g"),
                main("芋头", 200.0, "g"),
                main("泡椒", 20.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                main("姜", 8.0, "g"),
                main("大蒜", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("douhua_yu", "豆花鱼", MEAT, 725.0, 66.0, 44.0, 18.0, fiber = 5.1, sodium = 1160.0,
            tags = listOf("川菜"),
            ingredients = listOf(
                main("草鱼", 300.0, "g"),
                main("嫩豆腐", 200.0, "g"),
                main("豆芽", 100.0, "g"),
                main("干辣椒", 10.0, "g"),
                season("麻辣底料", 20.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("suanni_bairou", "蒜泥白肉", MEAT, 855.0, 10.0, 77.0, 16.0, fiber = 0.7, sodium = 750.0,
            tags = listOf("川菜", "凉菜"),
            ingredients = listOf(
                main("五花肉", 110.0, "g"),
                main("黄瓜", 100.0, "g"),
                main("大蒜", 15.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("生抽", 12.0, "ml"),
                season("白糖", 5.0, "g"),
                season("香油", 5.0, "ml")
            )),
        dish("koushui_ji", "口水鸡", MEAT, 635.0, 39.0, 46.0, 14.0, fiber = 2.6, sodium = 835.0,
            tags = listOf("川菜", "凉菜"),
            ingredients = listOf(
                main("鸡肉", 180.0, "g"),
                main("花生", 20.0, "g"),
                season("辣椒油", 20.0, "ml"),
                season("花椒粉", 3.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 10.0, "ml"),
                season("白糖", 5.0, "g"),
                main("葱", 10.0, "g"),
                main("大蒜", 8.0, "g")
            )),
        dish("fuqi_feipian", "夫妻肺片", MEAT, 530.0, 41.0, 36.0, 8.0, fiber = 3.2, sodium = 1390.0,
            tags = listOf("川菜", "凉菜"),
            ingredients = listOf(
                main("卤牛肉", 80.0, "g"),
                main("牛肚", 80.0, "g"),
                main("花生", 20.0, "g"),
                season("辣椒油", 20.0, "ml"),
                season("花椒粉", 3.0, "g"),
                season("生抽", 12.0, "ml"),
                main("香菜", 10.0, "g"),
                main("芝麻", 5.0, "g")
            )),
        dish("kouwei_xia", "口味虾", MEAT, 550.0, 61.0, 23.0, 22.0, fiber = 5.9, sodium = 1480.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("小龙虾", 300.0, "g"),
                main("干辣椒", 15.0, "g"),
                main("花椒", 5.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                main("姜", 10.0, "g"),
                main("大蒜", 15.0, "g"),
                season("食用油", 20.0, "ml")
            )),
        dish("xiangla_xie", "香辣蟹", MEAT, 565.0, 56.0, 28.0, 23.0, fiber = 5.1, sodium = 1685.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("螃蟹", 300.0, "g"),
                main("干辣椒", 12.0, "g"),
                main("花椒", 5.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                main("姜", 10.0, "g"),
                main("大蒜", 10.0, "g"),
                season("食用油", 20.0, "ml")
            )),
        dish("lawei_hezheng", "腊味合蒸", MEAT, 780.0, 23.0, 67.0, 17.0, fiber = 1.5, sodium = 1990.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("腊肉", 80.0, "g"),
                main("腊肠", 60.0, "g"),
                main("姜", 5.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("白糖", 3.0, "g")
            )),
        dish("luogan_chao_larou", "萝卜干炒腊肉", MEAT, 770.0, 17.0, 67.0, 21.0, fiber = 4.7, sodium = 2120.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("腊肉", 120.0, "g"),
                main("萝卜干", 80.0, "g"),
                main("蒜苗", 50.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("suandoujiao_roumo", "酸豆角肉末", MEAT, 415.0, 21.0, 29.0, 15.0, fiber = 3.9, sodium = 2235.0,
            tags = listOf("湘菜", "下饭"),
            ingredients = listOf(
                main("酸豆角", 120.0, "g"),
                main("肉末", 100.0, "g"),
                main("小米辣", 10.0, "g"),
                main("大蒜", 8.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("duojiao_zheng_paigu", "剁椒蒸排骨", MEAT, 590.0, 35.0, 46.0, 8.0, fiber = 0.7, sodium = 1790.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("排骨", 200.0, "g"),
                season("剁椒", 30.0, "g"),
                main("大蒜", 10.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 8.0, "ml")
            )),
        dish("paojiao_niurou", "泡椒牛肉", MEAT, 360.0, 32.0, 20.0, 12.0, fiber = 1.8, sodium = 1395.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("牛肉", 150.0, "g"),
                main("泡椒", 50.0, "g"),
                main("芹菜", 80.0, "g"),
                main("姜", 8.0, "g"),
                main("大蒜", 8.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 15.0, "ml")
            )),
        dish("pijiu_ya", "啤酒鸭", MEAT, 985.0, 52.0, 72.0, 16.0, fiber = 2.7, sodium = 1715.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("鸭肉", 300.0, "g"),
                season("啤酒", 200.0, "ml"),
                main("姜", 10.0, "g"),
                main("干辣椒", 8.0, "g"),
                season("生抽", 15.0, "ml"),
                season("豆瓣酱", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("chiyou_ji", "豉油鸡", MEAT, 600.0, 56.0, 30.0, 21.0, fiber = 0.4, sodium = 2390.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("鸡肉", 300.0, "g"),
                season("生抽", 30.0, "ml"),
                season("老抽", 8.0, "ml"),
                season("冰糖", 15.0, "g"),
                main("姜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("yanju_ji", "盐焗鸡", MEAT, 515.0, 54.0, 30.0, 2.0, fiber = 0.4, sodium = 2135.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("鸡肉", 300.0, "g"),
                main("姜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 5.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("cuipi_shaorou", "脆皮烧肉", MEAT, 860.0, 11.0, 80.0, 4.0, fiber = 0.4, sodium = 1630.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("五花肉", 150.0, "g"),
                season("盐", 4.0, "g"),
                season("五香粉", 2.0, "g")
            )),
        dish("qingzheng_duobaoyu", "清蒸多宝鱼", MEAT, 415.0, 61.0, 16.0, 3.0, fiber = 0.4, sodium = 1200.0,
            tags = listOf("粤菜", "高蛋白", "低脂"),
            ingredients = listOf(
                main("多宝鱼", 300.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 10.0, "g"),
                season("蒸鱼豉油", 15.0, "ml"),
                season("食用油", 8.0, "ml")
            )),
        dish("qingzheng_shibanyu", "清蒸石斑鱼", MEAT, 435.0, 60.0, 19.0, 3.0, fiber = 0.4, sodium = 1140.0,
            tags = listOf("粤菜", "高蛋白", "低脂"),
            ingredients = listOf(
                main("石斑鱼", 300.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 10.0, "g"),
                season("蒸鱼豉油", 15.0, "ml"),
                season("食用油", 8.0, "ml")
            )),
        dish("suanrong_zheng_shanbei", "蒜蓉蒸扇贝", MEAT, 395.0, 35.0, 11.0, 40.0, fiber = 0.7, sodium = 1600.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("扇贝", 300.0, "g"),
                main("大蒜", 20.0, "g"),
                main("粉丝", 30.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml"),
                main("葱", 5.0, "g")
            )),
        dish("jiangcong_chao_xie", "姜葱炒蟹", MEAT, 475.0, 54.0, 22.0, 16.0, fiber = 0.8, sodium = 1360.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("螃蟹", 300.0, "g"),
                main("姜", 15.0, "g"),
                main("葱", 30.0, "g"),
                season("黄酒", 10.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("食用油", 15.0, "ml"),
                season("淀粉", 5.0, "g")
            )),
        dish("jiuzhuan_dachang", "九转大肠", MEAT, 685.0, 18.0, 61.0, 19.0, fiber = 0.7, sodium = 950.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("猪大肠", 250.0, "g"),
                season("白糖", 15.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("黄酒", 10.0, "ml"),
                main("姜", 8.0, "g"),
                main("八角", 2.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("tanzirou", "坛子肉", MEAT, 955.0, 31.0, 75.0, 23.0, fiber = 1.2, sodium = 1400.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("五花肉", 120.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("豆腐干", 50.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("冰糖", 10.0, "g"),
                main("八角", 2.0, "g"),
                main("姜", 8.0, "g")
            )),
        dish("zha_ouhe", "炸藕盒", MEAT, 745.0, 36.0, 35.0, 73.0, fiber = 5.3, sodium = 1000.0,
            tags = listOf("鲁菜", "小吃"),
            ingredients = listOf(
                main("莲藕", 200.0, "g"),
                main("猪肉", 100.0, "g"),
                main("面粉", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 25.0, "ml")
            )),
        dish("ganzha_liji", "干炸里脊", MEAT, 650.0, 37.0, 40.0, 36.0, fiber = 0.7, sodium = 940.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                season("淀粉", 40.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("盐", 2.0, "g"),
                season("花椒粉", 2.0, "g"),
                season("食用油", 25.0, "ml")
            )),
        dish("tangcu_liji", "糖醋里脊", MEAT, 750.0, 39.0, 40.0, 60.0, fiber = 0.5, sodium = 435.0,
            tags = listOf("鲁菜", "酸甜"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                season("淀粉", 40.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("番茄酱", 25.0, "g"),
                season("白糖", 20.0, "g"),
                season("香醋", 15.0, "ml"),
                season("食用油", 25.0, "ml")
            )),
        dish("yuanbao_liji", "芫爆里脊", MEAT, 360.0, 32.0, 23.0, 7.0, fiber = 0.8, sodium = 595.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("猪里脊", 150.0, "g"),
                main("香菜", 50.0, "g"),
                main("葱", 10.0, "g"),
                main("蒜", 5.0, "g"),
                season("香醋", 8.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("食用油", 12.0, "ml")
            )),
        dish("yanshui_ya", "盐水鸭", MEAT, 740.0, 49.0, 57.0, 4.0, fiber = 1.0, sodium = 2195.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("鸭肉", 300.0, "g"),
                season("盐", 5.0, "g"),
                main("花椒", 3.0, "g"),
                main("姜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("xiefen_shizitou", "蟹粉狮子头", MEAT, 435.0, 58.0, 15.0, 15.0, fiber = 0.3, sodium = 1545.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("猪肉", 200.0, "g"),
                main("螃蟹", 100.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("淀粉", 10.0, "g"),
                season("盐", 3.0, "g"),
                season("黄酒", 8.0, "ml")
            )),
        dish("xiangyou_shanhu", "响油鳝糊", MEAT, 325.0, 38.0, 12.0, 17.0, fiber = 0.3, sodium = 855.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("鳝鱼", 200.0, "g"),
                main("大蒜", 15.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 12.0, "ml"),
                season("白糖", 8.0, "g"),
                season("香醋", 8.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("wuxi_paigu", "无锡排骨", MEAT, 805.0, 43.0, 58.0, 25.0, fiber = 0.7, sodium = 1340.0,
            tags = listOf("苏菜", "酸甜"),
            ingredients = listOf(
                main("排骨", 250.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("冰糖", 20.0, "g"),
                season("黄酒", 10.0, "ml"),
                main("八角", 2.0, "g"),
                main("姜", 8.0, "g"),
                season("香醋", 8.0, "ml")
            )),
        dish("xuecai_rousi", "雪菜肉丝", MEAT, 265.0, 23.0, 16.0, 9.0, fiber = 1.6, sodium = 1860.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("猪肉", 100.0, "g"),
                main("雪菜", 100.0, "g"),
                main("小米辣", 5.0, "g"),
                season("食用油", 10.0, "ml"),
                season("白糖", 3.0, "g")
            )),
        dish("meigancai_kourou", "梅干菜扣肉", MEAT, 810.0, 12.0, 64.0, 29.0, fiber = 4.8, sodium = 2245.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("五花肉", 120.0, "g"),
                main("梅干菜", 60.0, "g"),
                season("白糖", 8.0, "g"),
                season("生抽", 12.0, "ml"),
                season("老抽", 5.0, "ml")
            )),
        dish("gancai_menrou", "干菜焖肉", MEAT, 820.0, 12.0, 64.0, 31.0, fiber = 4.8, sodium = 1945.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("五花肉", 120.0, "g"),
                main("梅干菜", 60.0, "g"),
                season("冰糖", 10.0, "g"),
                season("生抽", 12.0, "ml"),
                season("黄酒", 10.0, "ml")
            )),
        dish("jiangmu_ya", "姜母鸭", MEAT, 880.0, 49.0, 67.0, 16.0, fiber = 1.4, sodium = 1110.0,
            tags = listOf("闽菜"),
            ingredients = listOf(
                main("鸭肉", 300.0, "g"),
                main("姜", 50.0, "g"),
                season("黄酒", 20.0, "ml"),
                season("生抽", 15.0, "ml"),
                season("香油", 10.0, "ml"),
                season("冰糖", 8.0, "g")
            )),
        dish("zui_paigu", "醉排骨", MEAT, 905.0, 36.0, 65.0, 45.0, fiber = 0.4, sodium = 915.0,
            tags = listOf("闽菜", "酸甜"),
            ingredients = listOf(
                main("排骨", 200.0, "g"),
                season("淀粉", 30.0, "g"),
                season("番茄酱", 20.0, "g"),
                season("白糖", 12.0, "g"),
                season("香醋", 10.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("食用油", 20.0, "ml"),
                main("蒜", 8.0, "g")
            )),
        dish("nanjian_gan", "南煎肝", MEAT, 430.0, 40.0, 18.0, 27.0, fiber = 0.2, sodium = 730.0,
            tags = listOf("闽菜"),
            ingredients = listOf(
                main("猪肝", 200.0, "g"),
                season("淀粉", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("白糖", 6.0, "g"),
                season("香醋", 6.0, "ml"),
                season("黄酒", 8.0, "ml"),
                main("葱", 10.0, "g"),
                season("食用油", 12.0, "ml")
            )),
        dish("yipin_guo", "一品锅", MEAT, 1035.0, 37.0, 67.0, 58.0, fiber = 3.7, sodium = 2065.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("五花肉", 100.0, "g"),
                main("鸡肉", 100.0, "g"),
                main("豆腐", 100.0, "g"),
                main("白菜", 150.0, "g"),
                main("粉丝", 50.0, "g"),
                main("笋", 50.0, "g"),
                season("生抽", 12.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("sungun_shaorou", "笋干烧肉", MEAT, 910.0, 13.0, 80.0, 16.0, fiber = 1.1, sodium = 765.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("五花肉", 150.0, "g"),
                main("笋", 60.0, "g"),
                season("生抽", 12.0, "ml"),
                season("冰糖", 8.0, "g"),
                main("姜", 8.0, "g")
            )),
        dish("juecai_chao_larou", "蕨菜炒腊肉", MEAT, 725.0, 18.0, 65.0, 13.0, fiber = 4.4, sodium = 930.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("腊肉", 120.0, "g"),
                main("蕨菜", 150.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("食用油", 8.0, "ml")
            ))
    )

    private fun group4(): List<Dish> = listOf(
        dish("daobanxiang", "刀板香", MEAT, 630.0, 16.0, 58.0, 9.0, fiber = 1.5, sodium = 920.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("腊肉", 120.0, "g"),
                main("笋", 80.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 5.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("huizhou_yuanzi", "徽州圆子", MEAT, 490.0, 38.0, 28.0, 22.0, fiber = 0.7, sodium = 945.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("猪肉", 150.0, "g"),
                main("荸荠", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("淀粉", 15.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("tianfuluo", "天妇罗", MEAT, 670.0, 40.0, 35.0, 49.0, fiber = 1.3, sodium = 1080.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("大虾", 150.0, "g"),
                main("面粉", 60.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("食用油", 30.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("sanwenyu_cishen", "三文鱼刺身", MEAT, 330.0, 31.0, 20.0, 3.0, fiber = 0.1, sodium = 1050.0,
            tags = listOf("日韩", "高蛋白", "低脂"),
            ingredients = listOf(
                main("三文鱼", 150.0, "g"),
                season("生抽", 15.0, "ml"),
                season("芥末", 5.0, "g")
            )),
        dish("hanguo_zhaji", "韩式炸鸡", MEAT, 820.0, 36.0, 44.0, 70.0, fiber = 2.2, sodium = 870.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("鸡腿", 180.0, "g"),
                main("面粉", 40.0, "g"),
                season("淀粉", 20.0, "g"),
                season("韩式辣酱", 25.0, "g"),
                season("蜂蜜", 10.0, "g"),
                season("食用油", 20.0, "ml"),
                main("芝麻", 3.0, "g")
            )),
        dish("hanguo_kao_wuhuarou", "韩式烤五花肉", MEAT, 820.0, 13.0, 69.0, 21.0, fiber = 3.9, sodium = 1240.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("五花肉", 120.0, "g"),
                main("泡菜", 100.0, "g"),
                main("生菜", 100.0, "g"),
                main("大蒜", 10.0, "g"),
                season("韩式辣酱", 15.0, "g"),
                season("香油", 5.0, "ml")
            )),
        dish("la_chao_youyu", "辣炒鱿鱼", MEAT, 340.0, 36.0, 13.0, 20.0, fiber = 2.3, sodium = 870.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("鱿鱼", 200.0, "g"),
                main("洋葱", 60.0, "g"),
                main("青椒", 50.0, "g"),
                season("韩式辣酱", 20.0, "g"),
                season("食用油", 12.0, "ml")
            )),
        dish("heijiao_niupai", "黑椒牛排", MEAT, 620.0, 57.0, 38.0, 11.0, fiber = 2.0, sodium = 725.0,
            tags = listOf("西餐", "高蛋白"),
            ingredients = listOf(
                main("牛排", 200.0, "g"),
                season("黑胡椒", 3.0, "g"),
                season("生抽", 10.0, "ml"),
                season("橄榄油", 8.0, "ml"),
                main("大蒜", 8.0, "g"),
                main("西兰花", 80.0, "g")
            )),
        dish("taishi_lv_galiji", "泰式绿咖喱鸡", MEAT, 730.0, 42.0, 57.0, 17.0, fiber = 6.8, sodium = 500.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("鸡肉", 200.0, "g"),
                main("椰浆", 150.0, "ml"),
                season("咖喱粉", 8.0, "g"),
                main("茄子", 50.0, "g"),
                main("青椒", 50.0, "g"),
                season("鱼露", 5.0, "ml")
            )),
        dish("shadie_chuan", "沙嗲串", MEAT, 475.0, 34.0, 33.0, 13.0, fiber = 2.7, sodium = 615.0,
            tags = listOf("东南亚", "小吃"),
            ingredients = listOf(
                main("鸡肉", 150.0, "g"),
                season("花生酱", 20.0, "g"),
                season("咖喱粉", 3.0, "g"),
                main("椰浆", 30.0, "ml"),
                season("白糖", 5.0, "g"),
                season("生抽", 8.0, "ml")
            )),
        dish("hongshao_paigu", "红烧排骨", MEAT, 770.0, 43.0, 58.0, 16.0, fiber = 0.7, sodium = 1150.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("排骨", 250.0, "g"),
                season("生抽", 12.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("冰糖", 12.0, "g"),
                main("姜", 8.0, "g"),
                main("八角", 2.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("yangcong_chao_niurou", "洋葱炒牛肉", MEAT, 330.0, 32.0, 15.0, 16.0, fiber = 1.7, sodium = 670.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("牛肉", 150.0, "g"),
                main("洋葱", 100.0, "g"),
                season("生抽", 10.0, "ml"),
                season("淀粉", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("heijiao_niuliu", "黑椒牛柳", MEAT, 340.0, 32.0, 16.0, 18.0, fiber = 2.6, sodium = 670.0,
            tags = listOf("家常", "高蛋白"),
            ingredients = listOf(
                main("牛肉", 150.0, "g"),
                main("彩椒", 80.0, "g"),
                main("洋葱", 50.0, "g"),
                season("黑胡椒", 3.0, "g"),
                season("生抽", 10.0, "ml"),
                season("淀粉", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("gali_niurou", "咖喱牛肉", MEAT, 530.0, 35.0, 21.0, 48.0, fiber = 5.4, sodium = 1155.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("牛肉", 150.0, "g"),
                main("土豆", 150.0, "g"),
                main("胡萝卜", 80.0, "g"),
                season("咖喱块", 25.0, "g"),
                main("洋葱", 40.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("tudou_dunji", "土豆炖鸡", MEAT, 610.0, 49.0, 33.0, 28.0, fiber = 3.6, sodium = 850.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸡肉", 250.0, "g"),
                main("土豆", 150.0, "g"),
                season("生抽", 12.0, "ml"),
                main("姜", 8.0, "g"),
                main("葱", 10.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("xianggu_huaji", "香菇滑鸡", MEAT, 465.0, 39.0, 28.0, 14.0, fiber = 2.9, sodium = 700.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸡肉", 200.0, "g"),
                main("香菇", 100.0, "g"),
                main("姜", 8.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("淀粉", 5.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("huangmen_ji", "黄焖鸡", MEAT, 525.0, 37.0, 27.0, 36.0, fiber = 5.1, sodium = 1300.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("鸡腿", 200.0, "g"),
                main("香菇", 80.0, "g"),
                main("青椒", 50.0, "g"),
                main("土豆", 100.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("冰糖", 8.0, "g"),
                main("姜", 8.0, "g")
            )),
        dish("sanbei_ji", "三杯鸡", MEAT, 575.0, 47.0, 34.0, 16.0, fiber = 0.4, sodium = 1020.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸡肉", 250.0, "g"),
                main("姜", 10.0, "g"),
                main("大蒜", 15.0, "g"),
                season("生抽", 15.0, "ml"),
                season("黄酒", 15.0, "ml"),
                season("香油", 10.0, "ml"),
                season("白糖", 8.0, "g")
            )),
        dish("jiangbao_jiding", "酱爆鸡丁", MEAT, 455.0, 36.0, 26.0, 20.0, fiber = 2.4, sodium = 1075.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("鸡胸肉", 150.0, "g"),
                main("黄瓜", 80.0, "g"),
                main("花生", 20.0, "g"),
                season("甜面酱", 20.0, "g"),
                season("白糖", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("gali_ji", "咖喱鸡", MEAT, 580.0, 41.0, 28.0, 40.0, fiber = 4.5, sodium = 1170.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸡肉", 200.0, "g"),
                main("土豆", 120.0, "g"),
                main("胡萝卜", 60.0, "g"),
                season("咖喱块", 25.0, "g"),
                main("洋葱", 40.0, "g")
            )),
        dish("fenzheng_rou", "粉蒸肉", MEAT, 850.0, 13.0, 65.0, 38.0, fiber = 0.8, sodium = 1350.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("五花肉", 120.0, "g"),
                main("大米", 40.0, "g"),
                season("生抽", 12.0, "ml"),
                season("豆瓣酱", 10.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g")
            )),
        dish("yanjian_rou", "盐煎肉", MEAT, 980.0, 13.0, 90.0, 10.0, fiber = 1.5, sodium = 1250.0,
            tags = listOf("家常", "下饭"),
            ingredients = listOf(
                main("五花肉", 150.0, "g"),
                main("青椒", 80.0, "g"),
                season("豆瓣酱", 12.0, "g"),
                season("生抽", 8.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("hongshao_daiyu", "红烧带鱼", MEAT, 415.0, 36.0, 24.0, 14.0, fiber = 0.3, sodium = 1015.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("带鱼", 200.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 8.0, "ml"),
                season("白糖", 5.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("qingzheng_changyu", "清蒸鲳鱼", MEAT, 415.0, 47.0, 24.0, 3.0, fiber = 0.3, sodium = 875.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("鲳鱼", 250.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("蒸鱼豉油", 12.0, "ml"),
                season("食用油", 6.0, "ml")
            )),
        dish("xiangjian_sanwenyu", "香煎三文鱼", MEAT, 385.0, 30.0, 27.0, 2.0, fiber = 0.5, sodium = 870.0,
            tags = listOf("家常", "高蛋白", "低脂"),
            ingredients = listOf(
                main("三文鱼", 150.0, "g"),
                season("黑胡椒", 2.0, "g"),
                season("盐", 2.0, "g"),
                season("橄榄油", 8.0, "ml"),
                main("柠檬", 10.0, "g")
            )),
        dish("fanqie_yupian", "番茄鱼片", MEAT, 410.0, 46.0, 21.0, 13.0, fiber = 2.8, sodium = 1485.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("草鱼", 250.0, "g"),
                main("番茄", 150.0, "g"),
                main("豆芽", 80.0, "g"),
                main("姜", 8.0, "g"),
                season("番茄酱", 20.0, "g"),
                season("盐", 3.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("hongshao_zhuti", "红烧猪蹄", MEAT, 725.0, 58.0, 47.0, 16.0, fiber = 0.7, sodium = 1480.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("猪蹄", 250.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 6.0, "ml"),
                season("冰糖", 12.0, "g"),
                main("八角", 2.0, "g"),
                main("姜", 8.0, "g"),
                season("黄酒", 10.0, "ml")
            )),
        dish("lu_zhuti", "卤猪蹄", MEAT, 735.0, 59.0, 47.0, 19.0, fiber = 1.7, sodium = 1885.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("猪蹄", 250.0, "g"),
                season("生抽", 20.0, "ml"),
                season("老抽", 8.0, "ml"),
                season("冰糖", 12.0, "g"),
                main("八角", 2.0, "g"),
                main("桂皮", 3.0, "g"),
                main("姜", 10.0, "g")
            )),
        dish("lu_jitui", "卤鸡腿", MEAT, 435.0, 34.0, 26.0, 16.0, fiber = 1.6, sodium = 1640.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸡腿", 200.0, "g"),
                season("生抽", 20.0, "ml"),
                season("老抽", 6.0, "ml"),
                season("冰糖", 10.0, "g"),
                main("八角", 2.0, "g"),
                main("桂皮", 3.0, "g"),
                main("姜", 8.0, "g")
            )),
        dish("mizhi_kaochi", "蜜汁烤翅", MEAT, 440.0, 35.0, 26.0, 12.0, fiber = 0.5, sodium = 905.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("鸡翅中", 200.0, "g"),
                season("生抽", 12.0, "ml"),
                season("蜂蜜", 10.0, "g"),
                season("番茄酱", 10.0, "g"),
                season("黑胡椒", 2.0, "g")
            )),
        dish("jiaoyan_xia", "椒盐虾", MEAT, 370.0, 36.0, 16.0, 20.0, fiber = 0.6, sodium = 1475.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("大虾", 200.0, "g"),
                season("花椒粉", 2.0, "g"),
                season("盐", 3.0, "g"),
                season("淀粉", 15.0, "g"),
                season("食用油", 15.0, "ml"),
                main("葱", 10.0, "g")
            )),
        dish("suanrong_fensi_xia", "蒜蓉粉丝虾", MEAT, 465.0, 38.0, 11.0, 54.0, fiber = 1.0, sodium = 885.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("大虾", 200.0, "g"),
                main("粉丝", 50.0, "g"),
                main("大蒜", 20.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("suantai_chao_rou", "蒜薹炒肉", MEAT, 330.0, 24.0, 16.0, 25.0, fiber = 3.8, sodium = 640.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("蒜薹", 150.0, "g"),
                main("猪肉", 100.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("jiucai_chao_xiaren", "韭菜炒虾仁", MEAT, 215.0, 26.0, 9.0, 10.0, fiber = 2.1, sodium = 1075.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("韭菜", 150.0, "g"),
                main("虾仁", 120.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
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
            tags = listOf("川菜", "下饭"),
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
            tags = listOf("家常", "东北菜"),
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
            ))
    )

    private fun group5(): List<Dish> = listOf(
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
            tags = listOf("东北菜", "家常", "小吃"),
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
        dish("jianjiao_gandoufu", "尖椒干豆腐", VEGETABLE, 725.0, 67.0, 35.0, 33.0, fiber = 2.7, sodium = 1275.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("豆腐皮", 150.0, "g"),
                main("青椒", 80.0, "g"),
                season("蒜", 5.0, "g"),
                season("生抽", 8.0, "ml"),
                season("食用油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("dongbei_dalapi", "东北大拉皮", VEGETABLE, 315.0, 7.0, 13.0, 44.0, fiber = 2.9, sodium = 660.0,
            tags = listOf("东北菜", "凉菜"),
            ingredients = listOf(
                main("粉皮", 200.0, "g"),
                main("黄瓜", 80.0, "g"),
                main("胡萝卜", 30.0, "g"),
                main("豆芽", 50.0, "g"),
                season("蒜", 10.0, "g"),
                season("香醋", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("香油", 5.0, "ml"),
                season("芝麻酱", 15.0, "g")
            )),
        dish("liangpi", "凉皮", VEGETABLE, 530.0, 14.0, 16.0, 83.0, fiber = 3.3, sodium = 1410.0,
            tags = listOf("西北菜", "凉菜", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("黄瓜", 80.0, "g"),
                main("豆芽", 60.0, "g"),
                main("蒜", 10.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("香醋", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("laonai_yangyu", "老奶洋芋", VEGETABLE, 325.0, 6.0, 14.0, 45.0, fiber = 6.4, sodium = 1185.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("土豆", 250.0, "g"),
                main("葱", 10.0, "g"),
                season("食用油", 15.0, "ml"),
                season("盐", 3.0, "g"),
                season("辣椒面", 3.0, "g")
            )),
        dish("yuxiang_doufu", "鱼香豆腐", VEGETABLE, 475.0, 27.0, 31.0, 24.0, fiber = 2.1, sodium = 1575.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("嫩豆腐", 250.0, "g"),
                main("肉末", 50.0, "g"),
                main("木耳", 20.0, "g"),
                main("胡萝卜", 30.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                season("香醋", 10.0, "ml"),
                season("白糖", 8.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 15.0, "ml")
            )),
        dish("ganbian_sijidou", "干煸四季豆", VEGETABLE, 335.0, 14.0, 23.0, 23.0, fiber = 6.5, sodium = 625.0,
            tags = listOf("川菜", "下饭"),
            ingredients = listOf(
                main("四季豆", 250.0, "g"),
                main("肉末", 40.0, "g"),
                main("干辣椒", 8.0, "g"),
                main("花椒", 3.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 15.0, "ml")
            )),
        dish("leijiao_pidan", "擂辣椒皮蛋", VEGETABLE, 265.0, 16.0, 15.0, 16.0, fiber = 2.2, sodium = 1305.0,
            tags = listOf("湘菜", "凉菜"),
            ingredients = listOf(
                main("青椒", 150.0, "g"),
                main("皮蛋", 2.0, "个"),
                main("大蒜", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("香醋", 8.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("duojiao_jinzhengu", "剁椒金针菇", VEGETABLE, 160.0, 6.0, 8.0, 19.0, fiber = 5.9, sodium = 1670.0,
            tags = listOf("湘菜", "低脂"),
            ingredients = listOf(
                main("金针菇", 200.0, "g"),
                season("剁椒", 30.0, "g"),
                main("大蒜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("食用油", 8.0, "ml"),
                season("生抽", 8.0, "ml")
            )),
        dish("ganguo_chashugu", "干锅茶树菇", VEGETABLE, 855.0, 26.0, 59.0, 50.0, fiber = 15.2, sodium = 645.0,
            tags = listOf("湘菜"),
            ingredients = listOf(
                main("茶树菇", 80.0, "g"),
                main("五花肉", 80.0, "g"),
                main("青椒", 50.0, "g"),
                main("干辣椒", 8.0, "g"),
                season("豆瓣酱", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("waipo_cai_chaodan", "外婆菜炒蛋", VEGETABLE, 380.0, 18.0, 27.0, 17.0, fiber = 4.3, sodium = 2645.0,
            tags = listOf("湘菜", "下饭"),
            ingredients = listOf(
                main("外婆菜", 100.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("小米辣", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("baizhuo_caixin", "白灼菜心", VEGETABLE, 125.0, 5.0, 8.0, 9.0, fiber = 3.1, sodium = 675.0,
            tags = listOf("粤菜", "低脂"),
            ingredients = listOf(
                main("菜心", 250.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 8.0, "ml"),
                main("姜", 5.0, "g")
            )),
        dish("haoyou_shengcai", "蚝油生菜", VEGETABLE, 135.0, 4.0, 8.0, 14.0, fiber = 3.4, sodium = 785.0,
            tags = listOf("粤菜", "低脂"),
            ingredients = listOf(
                main("生菜", 250.0, "g"),
                season("蚝油", 15.0, "g"),
                main("大蒜", 10.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("culiu_baicai", "醋溜白菜", VEGETABLE, 175.0, 5.0, 10.0, 20.0, fiber = 4.4, sodium = 645.0,
            tags = listOf("鲁菜", "低脂"),
            ingredients = listOf(
                main("白菜", 250.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("香醋", 15.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("白糖", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("mogu_shao_baicai", "香菇烧白菜", VEGETABLE, 155.0, 6.0, 8.0, 18.0, fiber = 5.0, sodium = 1395.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("香菇", 80.0, "g"),
                main("白菜", 250.0, "g"),
                season("蚝油", 10.0, "g"),
                season("食用油", 8.0, "ml"),
                season("盐", 2.0, "g")
            ))
    )

    private fun group6(): List<Dish> = listOf(
        dish("xiehuang_doufu", "蟹黄豆腐", VEGETABLE, 345.0, 33.0, 16.0, 18.0, fiber = 1.1, sodium = 1060.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("嫩豆腐", 250.0, "g"),
                main("螃蟹", 100.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("淀粉", 8.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("luzhi_doufugan", "卤汁豆腐干", VEGETABLE, 335.0, 33.0, 8.0, 37.0, fiber = 2.5, sodium = 1325.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("豆腐干", 200.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("冰糖", 10.0, "g"),
                main("八角", 2.0, "g")
            )),
        dish("youmen_chunsun", "油焖春笋", VEGETABLE, 235.0, 6.0, 14.0, 24.0, fiber = 3.8, sodium = 705.0,
            tags = listOf("浙菜", "低脂"),
            ingredients = listOf(
                main("笋", 250.0, "g"),
                season("生抽", 12.0, "ml"),
                season("白糖", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("mao_doufu", "徽州毛豆腐", VEGETABLE, 300.0, 21.0, 19.0, 14.0, fiber = 2.4, sodium = 800.0,
            tags = listOf("徽菜"),
            ingredients = listOf(
                main("豆腐", 250.0, "g"),
                season("辣椒面", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("食用油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("kaisa_shala", "凯撒沙拉", VEGETABLE, 430.0, 28.0, 26.0, 24.0, fiber = 2.9, sodium = 420.0,
            tags = listOf("西餐", "凉菜", "低脂"),
            ingredients = listOf(
                main("生菜", 150.0, "g"),
                main("鸡胸肉", 100.0, "g"),
                main("吐司", 30.0, "g"),
                main("芝士", 15.0, "g"),
                season("沙拉酱", 20.0, "g"),
                season("黑胡椒", 1.0, "g")
            )),
        dish("shuguo_shala", "蔬果沙拉", VEGETABLE, 280.0, 12.0, 17.0, 23.0, fiber = 4.3, sodium = 190.0,
            tags = listOf("西餐", "凉菜", "低脂"),
            ingredients = listOf(
                main("生菜", 100.0, "g"),
                main("番茄", 100.0, "g"),
                main("黄瓜", 100.0, "g"),
                main("玉米粒", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("沙拉酱", 15.0, "g")
            )),
        dish("kao_shucai", "烤时蔬", VEGETABLE, 160.0, 6.0, 8.0, 21.0, fiber = 4.5, sodium = 820.0,
            tags = listOf("西餐", "低脂"),
            ingredients = listOf(
                main("西兰花", 100.0, "g"),
                main("彩椒", 80.0, "g"),
                main("西葫芦", 80.0, "g"),
                main("洋葱", 50.0, "g"),
                season("橄榄油", 8.0, "ml"),
                season("盐", 2.0, "g"),
                season("黑胡椒", 2.0, "g")
            )),
        dish("qingjiao_chaodan", "青椒炒蛋", VEGETABLE, 255.0, 14.0, 19.0, 8.0, fiber = 2.1, sodium = 925.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("青椒", 150.0, "g"),
                main("鸡蛋", 2.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("sigua_chaodan", "丝瓜炒蛋", VEGETABLE, 250.0, 15.0, 17.0, 9.0, fiber = 1.2, sodium = 930.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("丝瓜", 200.0, "g"),
                main("鸡蛋", 2.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("xihulu_chaodan", "西葫芦炒蛋", VEGETABLE, 245.0, 14.0, 17.0, 8.0, fiber = 1.2, sodium = 930.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("西葫芦", 200.0, "g"),
                main("鸡蛋", 2.0, "个"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("qingchao_helangdou", "清炒荷兰豆", VEGETABLE, 185.0, 10.0, 8.0, 17.0, fiber = 5.3, sodium = 800.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("荷兰豆", 200.0, "g"),
                main("大蒜", 8.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("haoyou_xingbaogu", "蚝油杏鲍菇", VEGETABLE, 155.0, 4.0, 8.0, 18.0, fiber = 4.1, sodium = 1030.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("杏鲍菇", 200.0, "g"),
                season("蚝油", 12.0, "g"),
                season("生抽", 8.0, "ml"),
                main("蒜", 8.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("shousi_xingbaogu", "手撕杏鲍菇", VEGETABLE, 120.0, 4.0, 5.0, 15.0, fiber = 4.3, sodium = 605.0,
            tags = listOf("家常", "凉菜"),
            ingredients = listOf(
                main("杏鲍菇", 200.0, "g"),
                main("小米辣", 10.0, "g"),
                main("香菜", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("香醋", 8.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("ganbian_xingbaogu", "干煸杏鲍菇", VEGETABLE, 170.0, 4.0, 10.0, 17.0, fiber = 5.9, sodium = 465.0,
            tags = listOf("家常"),
            ingredients = listOf(
                main("杏鲍菇", 200.0, "g"),
                main("干辣椒", 5.0, "g"),
                main("花椒", 3.0, "g"),
                season("生抽", 8.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("hongshao_donggua", "红烧冬瓜", VEGETABLE, 120.0, 2.0, 8.0, 11.0, fiber = 2.2, sodium = 960.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("冬瓜", 300.0, "g"),
                season("生抽", 10.0, "ml"),
                season("蚝油", 8.0, "g"),
                main("葱", 10.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("suanrong_bocai", "蒜蓉菠菜", VEGETABLE, 140.0, 7.0, 8.0, 14.0, fiber = 4.4, sodium = 995.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("菠菜", 250.0, "g"),
                main("大蒜", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("shanyao_chao_muer", "山药炒木耳", VEGETABLE, 200.0, 5.0, 8.0, 29.0, fiber = 3.1, sodium = 820.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("山药", 200.0, "g"),
                main("木耳", 30.0, "g"),
                main("青椒", 50.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("tangban_fanqie", "糖拌番茄", VEGETABLE, 110.0, 2.0, 1.0, 25.0, fiber = 2.5, sodium = 15.0,
            tags = listOf("家常", "凉菜"),
            ingredients = listOf(
                main("番茄", 250.0, "g"),
                season("白糖", 15.0, "g")
            )),
        dish("liangban_sansi", "凉拌三丝", VEGETABLE, 285.0, 5.0, 5.0, 58.0, fiber = 3.3, sodium = 680.0,
            tags = listOf("家常", "凉菜", "低脂"),
            ingredients = listOf(
                main("黄瓜", 100.0, "g"),
                main("胡萝卜", 80.0, "g"),
                main("豆芽", 100.0, "g"),
                main("粉丝", 50.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("liangban_fuzhu", "凉拌腐竹", VEGETABLE, 665.0, 51.0, 38.0, 30.0, fiber = 3.2, sodium = 640.0,
            tags = listOf("家常", "凉菜"),
            ingredients = listOf(
                main("腐竹", 100.0, "g"),
                main("黄瓜", 80.0, "g"),
                main("花生", 20.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("辣椒油", 8.0, "ml")
            )),
        dish("pidan_doufu", "皮蛋豆腐", VEGETABLE, 370.0, 29.0, 21.0, 14.0, fiber = 0.9, sodium = 1430.0,
            tags = listOf("家常", "凉菜", "低脂"),
            ingredients = listOf(
                main("嫩豆腐", 250.0, "g"),
                main("皮蛋", 2.0, "个"),
                main("葱", 10.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 8.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("liangban_haidaisi", "凉拌海带丝", VEGETABLE, 115.0, 4.0, 8.0, 9.0, fiber = 1.1, sodium = 1265.0,
            tags = listOf("家常", "凉菜", "低脂"),
            ingredients = listOf(
                main("海带", 200.0, "g"),
                main("大蒜", 10.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("辣椒油", 8.0, "ml")
            )),
        dish("suanmi_qiezi", "蒜泥茄子", VEGETABLE, 130.0, 4.0, 5.0, 21.0, fiber = 3.4, sodium = 730.0,
            tags = listOf("家常", "凉菜", "低脂"),
            ingredients = listOf(
                main("茄子", 250.0, "g"),
                main("大蒜", 15.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 10.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("qiangban_tudousi", "炝拌土豆丝", VEGETABLE, 240.0, 5.0, 8.0, 37.0, fiber = 5.8, sodium = 825.0,
            tags = listOf("家常", "凉菜"),
            ingredients = listOf(
                main("土豆", 200.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("香醋", 12.0, "ml"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("liangban_muer_peanut", "凉拌木耳花生", VEGETABLE, 255.0, 10.0, 18.0, 13.0, fiber = 5.4, sodium = 625.0,
            tags = listOf("家常", "凉菜", "低脂"),
            ingredients = listOf(
                main("木耳", 100.0, "g"),
                main("花生", 30.0, "g"),
                main("香菜", 10.0, "g"),
                season("香醋", 12.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("香油", 5.0, "ml")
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
            ))
    )

    private fun group7(): List<Dish> = listOf(
        dish("shaobing", "烧饼", STAPLE, 320.0, 8.0, 12.0, 45.0, fiber = 2.0, sodium = 420.0,
            tags = listOf("早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                season("食用油", 10.0, "ml"),
                season("芝麻", 5.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("roujiamo", "肉夹馍", STAPLE, 520.0, 24.0, 22.0, 58.0, fiber = 3.0, sodium = 980.0,
            tags = listOf("西北菜", "小吃"),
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
            tags = listOf("日韩", "小吃"),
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
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("白萝卜", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("豆腐", 50.0, "g"),
                main("魔芋", 50.0, "g")
            )),
        dish("shousi", "寿司", STAPLE, 260.0, 10.0, 3.0, 50.0, fiber = 2.0, sodium = 520.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("米饭", 120.0, "g"),
                main("海苔", 3.0, "g"),
                main("三文鱼", 40.0, "g"),
                main("黄瓜", 20.0, "g"),
                season("醋", 8.0, "ml")
            )),
        dish("pisa", "披萨", STAPLE, 550.0, 22.0, 24.0, 60.0, fiber = 4.0, sodium = 980.0,
            tags = listOf("西餐", "小吃"),
            ingredients = listOf(
                main("面饼", 120.0, "g"),
                main("芝士", 40.0, "g"),
                main("火腿", 30.0, "g"),
                season("番茄酱", 20.0, "g")
            )),
        dish("hanbao", "汉堡", STAPLE, 540.0, 25.0, 26.0, 52.0, fiber = 3.0, sodium = 1020.0,
            tags = listOf("西餐", "小吃"),
            ingredients = listOf(
                main("面包胚", 100.0, "g"),
                main("鸡腿肉", 80.0, "g"),
                main("生菜", 20.0, "g"),
                main("芝士", 15.0, "g"),
                season("沙拉酱", 15.0, "g")
            )),
        dish("shutiao", "薯条", STAPLE, 350.0, 4.0, 18.0, 45.0, fiber = 3.0, sodium = 420.0,
            tags = listOf("西餐", "小吃"),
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
        dish("dongbei_fanbao", "东北饭包", STAPLE, 430.0, 17.0, 7.0, 76.0, fiber = 4.6, sodium = 910.0,
            tags = listOf("东北菜"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("土豆", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("生菜", 80.0, "g"),
                main("葱", 10.0, "g"),
                season("大酱", 20.0, "g")
            )),
        dish("jiucai_hezi", "韭菜盒子", STAPLE, 605.0, 20.0, 16.0, 95.0, fiber = 3.8, sodium = 925.0,
            tags = listOf("东北菜", "早餐", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("韭菜", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("粉丝", 20.0, "g"),
                season("食用油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("nian_doubao", "粘豆包", STAPLE, 510.0, 10.0, 2.0, 114.0, fiber = 2.8, sodium = 15.0,
            tags = listOf("东北菜", "早餐", "小吃"),
            ingredients = listOf(
                main("糯米粉", 100.0, "g"),
                main("红豆沙", 50.0, "g"),
                season("白糖", 10.0, "g")
            )),
        dish("yangrou_paomo", "羊肉泡馍", STAPLE, 560.0, 28.0, 17.0, 76.0, fiber = 2.8, sodium = 1650.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("羊肉", 100.0, "g"),
                main("白吉馍", 100.0, "g"),
                main("粉丝", 30.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 5.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("qishan_saozimian", "岐山臊子面", STAPLE, 660.0, 39.0, 8.0, 108.0, fiber = 4.4, sodium = 730.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("猪肉", 80.0, "g"),
                main("豆腐干", 50.0, "g"),
                main("胡萝卜", 30.0, "g"),
                main("木耳", 20.0, "g"),
                season("香醋", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("辣椒面", 5.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 5.0, "g")
            )),
        dish("youpomian", "油泼面", STAPLE, 615.0, 17.0, 15.0, 104.0, fiber = 4.9, sodium = 755.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("豆芽", 50.0, "g"),
                main("绿叶青菜", 50.0, "g"),
                main("葱", 10.0, "g"),
                main("蒜", 10.0, "g"),
                season("辣椒面", 8.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 10.0, "ml"),
                season("食用油", 15.0, "ml")
            )),
        dish("lanzhou_niuroulamian", "兰州牛肉面", STAPLE, 550.0, 29.0, 4.0, 97.0, fiber = 2.4, sodium = 1260.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("牛肉", 80.0, "g"),
                main("白萝卜", 50.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 5.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("shouzhua_fan", "新疆手抓饭", STAPLE, 920.0, 33.0, 30.0, 134.0, fiber = 4.0, sodium = 1315.0,
            tags = listOf("西北菜"),
            ingredients = listOf(
                main("大米", 150.0, "g"),
                main("羊肉", 100.0, "g"),
                main("胡萝卜", 100.0, "g"),
                main("洋葱", 50.0, "g"),
                season("食用油", 15.0, "ml"),
                season("盐", 3.0, "g"),
                season("孜然", 5.0, "g")
            )),
        dish("xinjiang_chaomifen", "新疆炒米粉", STAPLE, 510.0, 24.0, 19.0, 62.0, fiber = 3.4, sodium = 1200.0,
            tags = listOf("西北菜", "小吃"),
            ingredients = listOf(
                main("米线", 200.0, "g"),
                main("牛肉", 80.0, "g"),
                main("芹菜", 60.0, "g"),
                season("豆瓣酱", 15.0, "g"),
                season("番茄酱", 15.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("kao_nang", "烤馕", STAPLE, 460.0, 13.0, 11.0, 76.0, fiber = 2.8, sodium = 785.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                season("酵母", 2.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml"),
                main("芝麻", 5.0, "g")
            ))
    )

    private fun group8(): List<Dish> = listOf(
        dish("kao_baozi", "烤包子", STAPLE, 555.0, 28.0, 13.0, 81.0, fiber = 3.8, sodium = 840.0,
            tags = listOf("西北菜", "早餐"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("羊肉", 80.0, "g"),
                main("洋葱", 50.0, "g"),
                season("孜然", 4.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("niurou_huimian", "牛肉烩面", STAPLE, 840.0, 51.0, 13.0, 127.0, fiber = 2.7, sodium = 1240.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("牛肉", 80.0, "g"),
                main("粉丝", 30.0, "g"),
                main("豆腐皮", 50.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("zenggao", "甑糕", STAPLE, 680.0, 17.0, 2.0, 156.0, fiber = 4.8, sodium = 5.0,
            tags = listOf("西北菜", "小吃"),
            ingredients = listOf(
                main("糯米", 120.0, "g"),
                main("红枣", 50.0, "g"),
                main("红豆", 30.0, "g"),
                season("白糖", 10.0, "g")
            )),
        dish("dapanji_banmian", "大盘鸡拌面", STAPLE, 825.0, 41.0, 21.0, 118.0, fiber = 6.4, sodium = 940.0,
            tags = listOf("西北菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("鸡腿", 150.0, "g"),
                main("土豆", 80.0, "g"),
                main("青椒", 50.0, "g"),
                main("洋葱", 40.0, "g"),
                main("干辣椒", 6.0, "g"),
                season("番茄酱", 15.0, "g"),
                season("生抽", 12.0, "ml")
            )),
        dish("guoqiao_mixian", "过桥米线", STAPLE, 540.0, 40.0, 17.0, 57.0, fiber = 1.9, sodium = 2485.0,
            tags = listOf("云贵菜", "面食"),
            ingredients = listOf(
                main("米线", 200.0, "g"),
                main("鸡肉", 80.0, "g"),
                main("猪里脊", 50.0, "g"),
                main("豆芽", 50.0, "g"),
                main("韭菜", 30.0, "g"),
                season("鸡汤", 300.0, "ml"),
                season("盐", 3.0, "g"),
                main("葱", 10.0, "g")
            )),
        dish("xiaoguo_mixian", "小锅米线", STAPLE, 475.0, 22.0, 17.0, 59.0, fiber = 2.7, sodium = 2645.0,
            tags = listOf("云贵菜", "面食"),
            ingredients = listOf(
                main("米线", 200.0, "g"),
                main("肉末", 80.0, "g"),
                main("酸菜", 50.0, "g"),
                main("番茄", 80.0, "g"),
                main("韭菜", 20.0, "g"),
                season("豆瓣酱", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("douhua_mixian", "豆花米线", STAPLE, 635.0, 28.0, 32.0, 59.0, fiber = 3.2, sodium = 645.0,
            tags = listOf("云贵菜", "面食"),
            ingredients = listOf(
                main("米线", 200.0, "g"),
                main("嫩豆腐", 150.0, "g"),
                main("肉末", 50.0, "g"),
                main("花生", 20.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("辣椒油", 10.0, "ml")
            )),
        dish("boluo_fan", "菠萝饭", STAPLE, 530.0, 26.0, 17.0, 75.0, fiber = 3.6, sodium = 960.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("菠萝", 100.0, "g"),
                main("虾仁", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("青豆", 30.0, "g"),
                main("胡萝卜", 30.0, "g"),
                season("食用油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("huaxi_niuroufen", "花溪牛肉粉", STAPLE, 415.0, 21.0, 13.0, 53.0, fiber = 1.3, sodium = 1600.0,
            tags = listOf("云贵菜", "面食"),
            ingredients = listOf(
                main("米线", 200.0, "g"),
                main("牛肉", 80.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                main("酸菜", 30.0, "g"),
                season("辣椒油", 10.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("changwang_mian", "肠旺面", STAPLE, 770.0, 29.0, 30.0, 96.0, fiber = 2.2, sodium = 740.0,
            tags = listOf("云贵菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("猪大肠", 80.0, "g"),
                main("猪血", 80.0, "g"),
                main("豆芽", 50.0, "g"),
                season("辣椒油", 15.0, "ml"),
                main("葱", 10.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("suanlafen", "酸辣粉", STAPLE, 765.0, 8.0, 23.0, 133.0, fiber = 4.9, sodium = 645.0,
            tags = listOf("川菜", "小吃", "面食"),
            ingredients = listOf(
                main("粉丝", 150.0, "g"),
                main("花生", 20.0, "g"),
                main("豆芽", 50.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("香醋", 15.0, "ml"),
                season("生抽", 10.0, "ml")
            )),
        dish("chongqing_xiaomian", "重庆小面", STAPLE, 705.0, 20.0, 24.0, 102.0, fiber = 4.7, sodium = 615.0,
            tags = listOf("川菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("绿叶青菜", 50.0, "g"),
                main("花生", 20.0, "g"),
                main("葱", 10.0, "g"),
                main("大蒜", 10.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("花椒粉", 3.0, "g"),
                season("生抽", 10.0, "ml")
            )),
        dish("hongyou_chaoshou", "红油抄手", STAPLE, 560.0, 26.0, 20.0, 68.0, fiber = 1.2, sodium = 945.0,
            tags = listOf("川菜", "小吃"),
            ingredients = listOf(
                main("馄饨皮", 100.0, "g"),
                main("猪肉", 80.0, "g"),
                main("葱", 10.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("香醋", 8.0, "ml"),
                main("大蒜", 5.0, "g"),
                season("白糖", 3.0, "g")
            )),
        dish("zhong_shuijiao", "钟水饺", STAPLE, 545.0, 25.0, 20.0, 67.0, fiber = 1.6, sodium = 630.0,
            tags = listOf("川菜", "小吃"),
            ingredients = listOf(
                main("饺子皮", 100.0, "g"),
                main("猪肉", 80.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("白糖", 8.0, "g"),
                main("大蒜", 5.0, "g")
            )),
        dish("changde_niuroufen", "常德牛肉粉", STAPLE, 480.0, 25.0, 18.0, 53.0, fiber = 1.0, sodium = 1830.0,
            tags = listOf("湘菜", "面食"),
            ingredients = listOf(
                main("米线", 200.0, "g"),
                main("牛肉", 100.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("辣椒油", 15.0, "ml"),
                season("生抽", 10.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("ganchao_niuhe", "干炒牛河", STAPLE, 555.0, 28.0, 18.0, 70.0, fiber = 2.5, sodium = 1255.0,
            tags = listOf("粤菜", "面食"),
            ingredients = listOf(
                main("河粉", 250.0, "g"),
                main("牛肉", 100.0, "g"),
                main("豆芽", 80.0, "g"),
                main("葱", 20.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("食用油", 15.0, "ml")
            )),
        dish("baozaifan", "腊味煲仔饭", STAPLE, 910.0, 32.0, 51.0, 80.0, fiber = 1.4, sodium = 2525.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("米饭", 250.0, "g"),
                main("腊肠", 80.0, "g"),
                main("绿叶青菜", 60.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("生抽", 10.0, "ml"),
                season("食用油", 8.0, "ml")
            )),
        dish("huadan_niuroufan", "滑蛋牛肉饭", STAPLE, 665.0, 40.0, 23.0, 72.0, fiber = 0.9, sodium = 785.0,
            tags = listOf("粤菜"),
            ingredients = listOf(
                main("米饭", 250.0, "g"),
                main("牛肉", 100.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("葱", 10.0, "g"),
                season("生抽", 10.0, "ml"),
                season("淀粉", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("yuntun_mian", "云吞面", STAPLE, 815.0, 43.0, 7.0, 144.0, fiber = 2.8, sodium = 2110.0,
            tags = listOf("粤菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("馄饨皮", 80.0, "g"),
                main("猪肉", 80.0, "g"),
                main("虾仁", 30.0, "g"),
                main("绿叶青菜", 50.0, "g"),
                season("生抽", 10.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("niunan_mian", "牛腩面", STAPLE, 830.0, 40.0, 30.0, 96.0, fiber = 2.8, sodium = 2000.0,
            tags = listOf("粤菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("牛腩", 150.0, "g"),
                main("绿叶青菜", 50.0, "g"),
                season("生抽", 12.0, "ml"),
                main("八角", 2.0, "g"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("pidan_shourou_zhou", "皮蛋瘦肉粥", STAPLE, 370.0, 21.0, 9.0, 51.0, fiber = 0.7, sodium = 1165.0,
            tags = listOf("粤菜", "早餐", "清淡"),
            ingredients = listOf(
                main("大米", 60.0, "g"),
                main("皮蛋", 1.0, "个"),
                main("猪肉", 50.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("jidi_zhou", "及第粥", STAPLE, 405.0, 32.0, 8.0, 52.0, fiber = 0.7, sodium = 885.0,
            tags = listOf("粤菜", "早餐"),
            ingredients = listOf(
                main("大米", 60.0, "g"),
                main("猪肝", 50.0, "g"),
                main("猪肚", 50.0, "g"),
                main("猪肉", 50.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("tingzai_zhou", "艇仔粥", STAPLE, 510.0, 26.0, 16.0, 66.0, fiber = 2.2, sodium = 1035.0,
            tags = listOf("粤菜", "早餐"),
            ingredients = listOf(
                main("大米", 60.0, "g"),
                main("草鱼", 60.0, "g"),
                main("虾仁", 30.0, "g"),
                main("花生", 15.0, "g"),
                main("油条", 30.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("xiajiao", "虾饺", STAPLE, 375.0, 32.0, 6.0, 49.0, fiber = 1.7, sodium = 965.0,
            tags = listOf("粤菜", "早餐", "小吃"),
            ingredients = listOf(
                main("饺子皮", 80.0, "g"),
                main("虾仁", 100.0, "g"),
                main("猪肉", 30.0, "g"),
                main("笋", 30.0, "g"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        dish("chashao_bao", "叉烧包", STAPLE, 550.0, 29.0, 7.0, 92.0, fiber = 2.1, sodium = 550.0,
            tags = listOf("粤菜", "早餐"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("猪肉", 80.0, "g"),
                season("叉烧酱", 20.0, "g"),
                season("白糖", 8.0, "g"),
                season("酵母", 2.0, "g")
            )),
        dish("naihuang_bao", "奶黄包", STAPLE, 630.0, 20.0, 18.0, 97.0, fiber = 2.1, sodium = 105.0,
            tags = listOf("粤菜", "早餐"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 50.0, "ml"),
                season("白糖", 20.0, "g"),
                season("黄油", 10.0, "g"),
                season("酵母", 2.0, "g")
            )),
        dish("boluo_bao", "菠萝包", STAPLE, 800.0, 22.0, 27.0, 116.0, fiber = 2.5, sodium = 100.0,
            tags = listOf("粤菜", "早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 120.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("黄油", 20.0, "g"),
                season("白糖", 25.0, "g"),
                main("牛奶", 30.0, "ml"),
                season("酵母", 2.0, "g")
            )),
        dish("bayu_shuijiao", "鲅鱼饺子", STAPLE, 600.0, 40.0, 10.0, 84.0, fiber = 3.1, sodium = 915.0,
            tags = listOf("鲁菜", "面食"),
            ingredients = listOf(
                main("面粉", 110.0, "g"),
                main("鲅鱼", 100.0, "g"),
                main("韭菜", 50.0, "g"),
                main("猪肉", 30.0, "g"),
                main("姜", 5.0, "g"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        dish("yangchun_mian", "阳春面", STAPLE, 520.0, 14.0, 9.0, 95.0, fiber = 2.2, sodium = 725.0,
            tags = listOf("苏菜", "面食", "清淡"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("葱", 15.0, "g"),
                season("生抽", 12.0, "ml"),
                season("猪油", 8.0, "g"),
                main("绿叶青菜", 50.0, "g")
            )),
        dish("pianer_chuan", "片儿川", STAPLE, 640.0, 28.0, 14.0, 100.0, fiber = 3.6, sodium = 1700.0,
            tags = listOf("浙菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("猪肉", 60.0, "g"),
                main("笋", 80.0, "g"),
                main("雪菜", 60.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("xiabao_shan_mian", "虾爆鳝面", STAPLE, 700.0, 46.0, 14.0, 97.0, fiber = 1.6, sodium = 895.0,
            tags = listOf("浙菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("鳝鱼", 100.0, "g"),
                main("虾仁", 80.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 12.0, "ml"),
                season("食用油", 12.0, "ml")
            )),
        dish("shacha_mian", "沙茶面", STAPLE, 815.0, 51.0, 20.0, 109.0, fiber = 3.4, sodium = 1845.0,
            tags = listOf("闽菜", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                season("沙茶酱", 25.0, "g"),
                main("虾仁", 50.0, "g"),
                main("鱿鱼", 50.0, "g"),
                main("豆腐干", 50.0, "g"),
                main("豆芽", 50.0, "g"),
                season("高汤", 300.0, "ml")
            )),
        dish("shaxian_banmian", "沙县拌面", STAPLE, 600.0, 18.0, 16.0, 97.0, fiber = 2.8, sodium = 640.0,
            tags = listOf("闽菜", "面食", "早餐"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                season("花生酱", 20.0, "g"),
                season("生抽", 10.0, "ml"),
                season("香油", 5.0, "ml"),
                main("葱", 10.0, "g")
            )),
        dish("qinzi_dong", "亲子丼", STAPLE, 720.0, 45.0, 31.0, 64.0, fiber = 1.5, sodium = 1255.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鸡腿", 150.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("洋葱", 50.0, "g"),
                season("生抽", 12.0, "ml"),
                season("白糖", 5.0, "g"),
                season("高汤", 80.0, "ml")
            )),
        dish("niudong", "牛丼", STAPLE, 685.0, 36.0, 32.0, 65.0, fiber = 1.6, sodium = 1105.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("肥牛", 150.0, "g"),
                main("洋葱", 60.0, "g"),
                season("生抽", 12.0, "ml"),
                season("白糖", 5.0, "g"),
                season("高汤", 80.0, "ml")
            )),
        dish("zhupai_fan", "猪排饭", STAPLE, 945.0, 49.0, 37.0, 103.0, fiber = 3.0, sodium = 920.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("猪里脊", 150.0, "g"),
                main("面粉", 30.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("面包糠", 30.0, "g"),
                main("洋葱", 50.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 20.0, "ml")
            )),
        dish("zhaoshao_jitui_fan", "照烧鸡腿饭", STAPLE, 705.0, 37.0, 32.0, 70.0, fiber = 1.5, sodium = 760.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鸡腿", 180.0, "g"),
                season("照烧酱", 25.0, "g"),
                main("西兰花", 50.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("rishi_galijifan", "日式咖喱鸡饭", STAPLE, 805.0, 37.0, 32.0, 91.0, fiber = 4.9, sodium = 1345.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鸡肉", 150.0, "g"),
                main("土豆", 100.0, "g"),
                main("胡萝卜", 60.0, "g"),
                main("洋葱", 50.0, "g"),
                season("咖喱块", 30.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("manyu_fan", "鳗鱼饭", STAPLE, 590.0, 35.0, 20.0, 69.0, fiber = 1.4, sodium = 795.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鳗鱼", 150.0, "g"),
                season("照烧酱", 25.0, "g"),
                main("芝麻", 3.0, "g"),
                main("海苔", 3.0, "g")
            )),
        dish("fantuan", "日式饭团", STAPLE, 425.0, 21.0, 14.0, 55.0, fiber = 1.5, sodium = 255.0,
            tags = listOf("日韩", "早餐"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("海苔", 5.0, "g"),
                main("芝麻", 3.0, "g"),
                main("金枪鱼", 50.0, "g"),
                season("沙拉酱", 15.0, "g")
            ))
    )

    private fun group9(): List<Dish> = listOf(
        dish("chao_paofan", "茶泡饭", STAPLE, 260.0, 7.0, 2.0, 54.0, fiber = 1.3, sodium = 410.0,
            tags = listOf("日韩", "清淡"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("龙井茶", 150.0, "ml"),
                main("海苔", 3.0, "g"),
                main("芝麻", 3.0, "g"),
                season("盐", 1.0, "g")
            )),
        dish("qiaomai_liangmian", "荞麦凉面", STAPLE, 575.0, 20.0, 8.0, 109.0, fiber = 7.9, sodium = 745.0,
            tags = listOf("日韩", "面食", "凉菜"),
            ingredients = listOf(
                main("荞麦面", 150.0, "g"),
                main("海苔", 3.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香醋", 8.0, "ml"),
                season("香油", 5.0, "ml")
            )),
        dish("wudong_mian", "乌冬面", STAPLE, 405.0, 24.0, 10.0, 53.0, fiber = 3.4, sodium = 2290.0,
            tags = listOf("日韩", "面食"),
            ingredients = listOf(
                main("乌冬面", 200.0, "g"),
                main("香菇", 50.0, "g"),
                main("绿叶青菜", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("生抽", 12.0, "ml"),
                season("高汤", 300.0, "ml")
            )),
        dish("tungu_lamian", "豚骨拉面", STAPLE, 895.0, 33.0, 37.0, 99.0, fiber = 1.9, sodium = 1890.0,
            tags = listOf("日韩", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("五花肉", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("海苔", 3.0, "g"),
                main("葱", 10.0, "g"),
                season("高汤", 300.0, "ml"),
                season("生抽", 10.0, "ml")
            )),
        dish("shiguo_banfan", "石锅拌饭", STAPLE, 450.0, 16.0, 11.0, 75.0, fiber = 4.1, sodium = 750.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("豆芽", 50.0, "g"),
                main("菠菜", 50.0, "g"),
                main("胡萝卜", 40.0, "g"),
                main("香菇", 40.0, "g"),
                season("韩式辣酱", 20.0, "g"),
                season("香油", 5.0, "ml")
            )),
        dish("hanguo_lengmian", "韩式冷面", STAPLE, 600.0, 32.0, 8.0, 98.0, fiber = 4.3, sodium = 1690.0,
            tags = listOf("日韩", "面食", "凉菜"),
            ingredients = listOf(
                main("冷面", 150.0, "g"),
                main("牛肉", 50.0, "g"),
                main("黄瓜", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("泡菜", 50.0, "g"),
                season("香醋", 10.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("白糖", 5.0, "g")
            )),
        dish("zicai_baofan", "紫菜包饭", STAPLE, 485.0, 21.0, 15.0, 68.0, fiber = 2.3, sodium = 525.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("紫菜", 5.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("胡萝卜", 40.0, "g"),
                main("黄瓜", 50.0, "g"),
                main("火腿肠", 50.0, "g"),
                season("香油", 5.0, "ml")
            )),
        dish("paocai_chaofan", "泡菜炒饭", STAPLE, 380.0, 14.0, 10.0, 58.0, fiber = 3.0, sodium = 790.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("泡菜", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("葱", 10.0, "g"),
                season("香油", 5.0, "ml"),
                main("海苔", 3.0, "g")
            )),
        dish("fanqie_roujiang_yimian", "番茄肉酱意面", STAPLE, 940.0, 40.0, 31.0, 126.0, fiber = 7.4, sodium = 1150.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("意面", 150.0, "g"),
                main("肉末", 100.0, "g"),
                main("番茄", 150.0, "g"),
                season("番茄酱", 30.0, "g"),
                main("洋葱", 50.0, "g"),
                main("大蒜", 8.0, "g"),
                season("橄榄油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("naiyou_peigen_yimian", "奶油培根意面", STAPLE, 955.0, 41.0, 37.0, 114.0, fiber = 5.2, sodium = 1375.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("意面", 150.0, "g"),
                main("培根", 50.0, "g"),
                season("淡奶油", 60.0, "ml"),
                main("鸡蛋", 1.0, "个"),
                main("芝士", 15.0, "g"),
                season("黑胡椒", 2.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("heijiao_niuliu_yimian", "黑椒牛柳意面", STAPLE, 805.0, 44.0, 17.0, 120.0, fiber = 7.1, sodium = 660.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("意面", 150.0, "g"),
                main("牛肉", 120.0, "g"),
                main("彩椒", 60.0, "g"),
                main("洋葱", 50.0, "g"),
                season("黑胡椒", 3.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("mogu_naiyou_yimian", "蘑菇奶油意面", STAPLE, 925.0, 22.0, 40.0, 120.0, fiber = 6.9, sodium = 825.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("意面", 150.0, "g"),
                main("香菇", 80.0, "g"),
                season("淡奶油", 80.0, "ml"),
                main("大蒜", 8.0, "g"),
                season("橄榄油", 10.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("suanxiang_xiaren_yimian", "蒜香虾仁意面", STAPLE, 760.0, 41.0, 14.0, 117.0, fiber = 5.5, sodium = 985.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("意面", 150.0, "g"),
                main("虾仁", 120.0, "g"),
                main("大蒜", 15.0, "g"),
                season("橄榄油", 12.0, "ml"),
                season("辣椒面", 2.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("xishi_haixian_fan", "西班牙海鲜饭", STAPLE, 570.0, 49.0, 13.0, 66.0, fiber = 2.5, sodium = 1875.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("虾仁", 100.0, "g"),
                main("鱿鱼", 80.0, "g"),
                main("蛤蜊", 100.0, "g"),
                main("番茄", 100.0, "g"),
                main("洋葱", 50.0, "g"),
                season("橄榄油", 10.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("huotui_sanmingzhi", "火腿三明治", STAPLE, 595.0, 23.0, 31.0, 57.0, fiber = 3.4, sodium = 1130.0,
            tags = listOf("西餐", "早餐"),
            ingredients = listOf(
                main("吐司", 100.0, "g"),
                main("火腿", 50.0, "g"),
                main("芝士", 20.0, "g"),
                main("生菜", 30.0, "g"),
                main("番茄", 50.0, "g"),
                season("沙拉酱", 10.0, "g")
            )),
        dish("moxige_niurou_juan", "墨西哥牛肉卷", STAPLE, 545.0, 34.0, 17.0, 64.0, fiber = 2.8, sodium = 220.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("牛肉", 100.0, "g"),
                main("生菜", 50.0, "g"),
                main("番茄", 50.0, "g"),
                main("芝士", 15.0, "g"),
                season("沙拉酱", 10.0, "g")
            )),
        dish("naiyou_mogu_huifan", "奶油蘑菇烩饭", STAPLE, 675.0, 20.0, 38.0, 66.0, fiber = 3.3, sodium = 950.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("香菇", 80.0, "g"),
                season("淡奶油", 60.0, "ml"),
                main("洋葱", 40.0, "g"),
                main("芝士", 20.0, "g"),
                season("高汤", 200.0, "ml"),
                season("橄榄油", 8.0, "ml")
            )),
        dish("fashi_tusi", "法式吐司", STAPLE, 480.0, 16.0, 19.0, 63.0, fiber = 2.5, sodium = 550.0,
            tags = listOf("西餐", "早餐"),
            ingredients = listOf(
                main("吐司", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 50.0, "ml"),
                season("白糖", 8.0, "g"),
                season("黄油", 8.0, "g")
            )),
        dish("niuyouguo_tusi", "牛油果吐司", STAPLE, 350.0, 14.0, 13.0, 45.0, fiber = 2.9, sodium = 835.0,
            tags = listOf("西餐", "早餐"),
            ingredients = listOf(
                main("吐司", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("生菜", 30.0, "g"),
                main("番茄", 50.0, "g"),
                season("橄榄油", 5.0, "ml"),
                season("盐", 1.0, "g")
            )),
        dish("taishi_boluo_chaofan", "泰式菠萝炒饭", STAPLE, 670.0, 35.0, 26.0, 81.0, fiber = 4.9, sodium = 560.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("虾仁", 80.0, "g"),
                main("菠萝", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("腰果", 20.0, "g"),
                main("青豆", 30.0, "g"),
                season("咖喱粉", 3.0, "g"),
                season("鱼露", 5.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("taishi_chao_hefen", "泰式炒河粉", STAPLE, 610.0, 33.0, 24.0, 66.0, fiber = 4.2, sodium = 810.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("河粉", 200.0, "g"),
                main("虾仁", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("豆芽", 80.0, "g"),
                main("韭菜", 30.0, "g"),
                main("花生", 20.0, "g"),
                season("鱼露", 8.0, "ml"),
                season("白糖", 5.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("yuenan_fagun", "越式法棍", STAPLE, 490.0, 27.0, 14.0, 64.0, fiber = 3.3, sodium = 1030.0,
            tags = listOf("东南亚", "早餐"),
            ingredients = listOf(
                main("法棍", 100.0, "g"),
                main("猪肉", 80.0, "g"),
                main("黄瓜", 50.0, "g"),
                main("胡萝卜", 40.0, "g"),
                main("香菜", 10.0, "g"),
                season("鱼露", 5.0, "ml"),
                season("沙拉酱", 10.0, "g")
            )),
        dish("hainan_jifan", "海南鸡饭", STAPLE, 635.0, 43.0, 25.0, 58.0, fiber = 1.2, sodium = 820.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鸡肉", 200.0, "g"),
                main("黄瓜", 50.0, "g"),
                season("生抽", 12.0, "ml"),
                season("香油", 5.0, "ml"),
                main("姜", 8.0, "g"),
                main("大蒜", 8.0, "g")
            )),
        dish("yinni_chaofan", "印尼炒饭", STAPLE, 555.0, 33.0, 21.0, 60.0, fiber = 2.2, sodium = 780.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("米饭", 200.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("虾仁", 60.0, "g"),
                main("鸡肉", 50.0, "g"),
                main("洋葱", 40.0, "g"),
                season("咖喱粉", 3.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("fanqie_jidan_mian", "番茄鸡蛋面", STAPLE, 670.0, 27.0, 18.0, 99.0, fiber = 3.1, sodium = 935.0,
            tags = listOf("家常", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("番茄", 150.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 8.0, "ml")
            )),
        dish("congyou_banmian", "葱油拌面", STAPLE, 605.0, 14.0, 15.0, 103.0, fiber = 1.9, sodium = 1170.0,
            tags = listOf("家常", "面食"),
            ingredients = listOf(
                main("面条", 150.0, "g"),
                main("葱", 30.0, "g"),
                season("生抽", 15.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("白糖", 8.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("yanmai_niunai_zhou", "燕麦牛奶粥", STAPLE, 345.0, 14.0, 10.0, 52.0, fiber = 5.9, sodium = 95.0,
            tags = listOf("家常", "早餐", "低脂"),
            ingredients = listOf(
                main("燕麦", 50.0, "g"),
                main("牛奶", 200.0, "ml"),
                main("香蕉", 50.0, "g")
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
            ))
    )

    private fun group10(): List<Dish> = listOf(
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
            tags = listOf("日韩", "家常", "清淡"),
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
            )),
        dish("hulatang", "胡辣汤", SOUP, 495.0, 32.0, 16.0, 53.0, fiber = 4.1, sodium = 1700.0,
            tags = listOf("西北菜", "早餐"),
            ingredients = listOf(
                main("面粉", 20.0, "g"),
                main("牛肉", 50.0, "g"),
                main("木耳", 20.0, "g"),
                main("豆腐皮", 30.0, "g"),
                main("花生", 20.0, "g"),
                main("粉丝", 30.0, "g"),
                season("香醋", 10.0, "ml"),
                season("生抽", 8.0, "ml"),
                season("黑胡椒", 3.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("yangrou_tang", "羊肉汤", SOUP, 245.0, 21.0, 14.0, 11.0, fiber = 2.0, sodium = 1340.0,
            tags = listOf("西北菜"),
            ingredients = listOf(
                main("羊肉", 100.0, "g"),
                main("白萝卜", 150.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("qiguoji", "汽锅鸡", SOUP, 460.0, 47.0, 25.0, 8.0, fiber = 2.1, sodium = 1325.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("鸡肉", 250.0, "g"),
                main("香菇", 50.0, "g"),
                main("姜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 3.0, "g"),
                main("枸杞", 5.0, "g")
            )),
        dish("doumi_huoguo", "豆米火锅", SOUP, 915.0, 28.0, 54.0, 75.0, fiber = 10.7, sodium = 1310.0,
            tags = listOf("云贵菜"),
            ingredients = listOf(
                main("芸豆", 80.0, "g"),
                main("五花肉", 100.0, "g"),
                main("土豆", 100.0, "g"),
                main("白菜", 150.0, "g"),
                main("葱", 10.0, "g"),
                main("姜", 5.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("zhudu_ji", "猪肚鸡", SOUP, 530.0, 60.0, 28.0, 7.0, fiber = 1.4, sodium = 1405.0,
            tags = listOf("粤菜", "高蛋白"),
            ingredients = listOf(
                main("鸡肉", 200.0, "g"),
                main("猪肚", 150.0, "g"),
                main("姜", 10.0, "g"),
                season("白胡椒", 3.0, "g"),
                season("盐", 3.0, "g"),
                main("枸杞", 5.0, "g")
            )),
        dish("yezi_ji", "椰子鸡", SOUP, 785.0, 49.0, 61.0, 13.0, fiber = 3.8, sodium = 1345.0,
            tags = listOf("粤菜", "清淡"),
            ingredients = listOf(
                main("鸡肉", 250.0, "g"),
                main("椰浆", 150.0, "ml"),
                main("姜", 10.0, "g"),
                main("枸杞", 5.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("naitang_jiyu", "奶汤鲫鱼", SOUP, 360.0, 43.0, 19.0, 2.0, fiber = 0.3, sodium = 1295.0,
            tags = listOf("鲁菜"),
            ingredients = listOf(
                main("鲫鱼", 250.0, "g"),
                main("姜", 8.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 3.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("yaxue_fensi_tang", "鸭血粉丝汤", SOUP, 565.0, 41.0, 9.0, 79.0, fiber = 2.3, sodium = 1375.0,
            tags = listOf("苏菜"),
            ingredients = listOf(
                main("鸭血", 150.0, "g"),
                main("粉丝", 80.0, "g"),
                main("豆腐皮", 50.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 3.0, "g"),
                season("白胡椒", 2.0, "g")
            )),
        dish("songsao_yugeng", "宋嫂鱼羹", SOUP, 340.0, 45.0, 12.0, 13.0, fiber = 1.1, sodium = 1625.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("鲈鱼", 200.0, "g"),
                main("香菇", 30.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("淀粉", 10.0, "g"),
                season("香醋", 8.0, "ml"),
                season("生抽", 8.0, "ml"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("xihu_chuncai_geng", "西湖莼菜羹", SOUP, 275.0, 30.0, 9.0, 17.0, fiber = 2.3, sodium = 2085.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("莼菜", 150.0, "g"),
                main("鸡胸肉", 80.0, "g"),
                main("蛋清", 1.0, "个"),
                season("淀粉", 8.0, "g"),
                season("盐", 2.0, "g"),
                season("高汤", 300.0, "ml")
            )),
        dish("xuecai_huangyu_tang", "雪菜黄鱼汤", SOUP, 275.0, 46.0, 7.0, 7.0, fiber = 1.5, sodium = 2915.0,
            tags = listOf("浙菜"),
            ingredients = listOf(
                main("黄鱼", 250.0, "g"),
                main("雪菜", 80.0, "g"),
                main("姜", 8.0, "g"),
                main("葱", 10.0, "g"),
                season("黄酒", 10.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("donggua_yu_wan", "温州鱼丸汤", SOUP, 200.0, 16.0, 8.0, 16.0, fiber = 1.2, sodium = 1565.0,
            tags = listOf("浙菜", "清淡"),
            ingredients = listOf(
                main("鱼丸", 150.0, "g"),
                main("紫菜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        dish("yawan_tang", "鱼丸汤", SOUP, 200.0, 16.0, 8.0, 16.0, fiber = 1.2, sodium = 1565.0,
            tags = listOf("闽菜", "清淡"),
            ingredients = listOf(
                main("鱼丸", 150.0, "g"),
                main("紫菜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        dish("rouyan", "肉燕", SOUP, 380.0, 35.0, 12.0, 33.0, fiber = 1.4, sodium = 2090.0,
            tags = listOf("闽菜", "小吃"),
            ingredients = listOf(
                main("猪肉", 120.0, "g"),
                season("淀粉", 30.0, "g"),
                main("紫菜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("高汤", 300.0, "ml")
            )),
        dish("bianrou", "沙县扁肉", SOUP, 470.0, 37.0, 12.0, 53.0, fiber = 0.9, sodium = 2280.0,
            tags = listOf("闽菜", "小吃", "早餐"),
            ingredients = listOf(
                main("馄饨皮", 80.0, "g"),
                main("猪肉", 100.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("高汤", 300.0, "ml")
            )),
        dish("shoushu_yuwan", "福州鱼丸", SOUP, 295.0, 31.0, 12.0, 15.0, fiber = 0.1, sodium = 2610.0,
            tags = listOf("闽菜"),
            ingredients = listOf(
                main("鱼丸", 120.0, "g"),
                main("猪肉", 50.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("高汤", 300.0, "ml")
            )),
        dish("huotui_donggua_tang", "火腿冬瓜汤", SOUP, 295.0, 14.0, 22.0, 9.0, fiber = 1.7, sodium = 1585.0,
            tags = listOf("徽菜", "清淡"),
            ingredients = listOf(
                main("火腿", 80.0, "g"),
                main("冬瓜", 200.0, "g"),
                main("姜", 5.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("shouxi_guo", "寿喜锅", SOUP, 785.0, 46.0, 39.0, 66.0, fiber = 4.2, sodium = 1125.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("肥牛", 150.0, "g"),
                main("豆腐", 100.0, "g"),
                main("白菜", 150.0, "g"),
                main("香菇", 50.0, "g"),
                main("粉丝", 50.0, "g"),
                season("生抽", 15.0, "ml"),
                season("白糖", 8.0, "g"),
                main("鸡蛋", 1.0, "个")
            )),
        dish("budui_guo", "部队锅", SOUP, 735.0, 38.0, 28.0, 82.0, fiber = 3.9, sodium = 2575.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("午餐肉", 80.0, "g"),
                main("火腿肠", 50.0, "g"),
                main("豆腐", 100.0, "g"),
                main("年糕", 50.0, "g"),
                main("泡菜", 100.0, "g"),
                main("芝士", 20.0, "g"),
                main("面条", 50.0, "g"),
                season("韩式辣酱", 20.0, "g")
            )),
        dish("paocai_tang", "泡菜汤", SOUP, 645.0, 21.0, 48.0, 21.0, fiber = 4.0, sodium = 1400.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("泡菜", 150.0, "g"),
                main("豆腐", 150.0, "g"),
                main("五花肉", 80.0, "g"),
                main("葱", 10.0, "g"),
                season("韩式辣酱", 10.0, "g")
            )),
        dish("dajiang_tang", "大酱汤", SOUP, 270.0, 23.0, 6.0, 31.0, fiber = 3.8, sodium = 1240.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                season("大酱", 20.0, "g"),
                main("豆腐", 100.0, "g"),
                main("土豆", 80.0, "g"),
                main("西葫芦", 60.0, "g"),
                main("洋葱", 40.0, "g"),
                main("蛤蜊", 100.0, "g")
            )),
        dish("nendoufu_tang", "韩式嫩豆腐汤", SOUP, 280.0, 27.0, 11.0, 18.0, fiber = 1.2, sodium = 875.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("嫩豆腐", 200.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("韩式辣酱", 15.0, "g"),
                main("蛤蜊", 80.0, "g"),
                main("葱", 10.0, "g")
            )),
        dish("shenji_tang", "参鸡汤", SOUP, 640.0, 50.0, 26.0, 50.0, fiber = 1.4, sodium = 1325.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("鸡肉", 250.0, "g"),
                main("糯米", 50.0, "g"),
                main("红枣", 10.0, "g"),
                main("枸杞", 5.0, "g"),
                main("姜", 8.0, "g"),
                season("盐", 3.0, "g")
            )),
        dish("tudou_paigu_tang", "韩式土豆排骨汤", SOUP, 720.0, 39.0, 48.0, 33.0, fiber = 5.4, sodium = 735.0,
            tags = listOf("日韩"),
            ingredients = listOf(
                main("排骨", 200.0, "g"),
                main("土豆", 150.0, "g"),
                main("干辣椒", 5.0, "g"),
                season("大酱", 15.0, "g"),
                main("姜", 8.0, "g"),
                main("葱", 10.0, "g")
            )),
        dish("nangua_nongtang", "南瓜浓汤", SOUP, 225.0, 6.0, 13.0, 24.0, fiber = 2.9, sodium = 835.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("南瓜", 300.0, "g"),
                main("牛奶", 100.0, "ml"),
                season("黄油", 10.0, "g"),
                main("洋葱", 30.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("mogu_naiyou_tang", "蘑菇奶油汤", SOUP, 435.0, 10.0, 33.0, 28.0, fiber = 2.8, sodium = 875.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("香菇", 100.0, "g"),
                main("牛奶", 150.0, "ml"),
                season("淡奶油", 50.0, "ml"),
                main("面粉", 15.0, "g"),
                season("黄油", 10.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("dongyingong_tang", "冬阴功汤", SOUP, 460.0, 33.0, 28.0, 24.0, fiber = 5.2, sodium = 1680.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("大虾", 150.0, "g"),
                main("香菇", 50.0, "g"),
                main("番茄", 100.0, "g"),
                main("椰浆", 100.0, "ml"),
                season("冬阴功酱", 25.0, "g"),
                main("柠檬", 20.0, "g"),
                main("小米辣", 8.0, "g"),
                season("鱼露", 8.0, "ml")
            )),
        dish("yuenan_hefen", "越南河粉", SOUP, 460.0, 36.0, 9.0, 59.0, fiber = 2.3, sodium = 1850.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("河粉", 200.0, "g"),
                main("牛肉", 100.0, "g"),
                main("豆芽", 80.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("鱼露", 8.0, "ml"),
                season("高汤", 300.0, "ml"),
                main("小米辣", 5.0, "g")
            )),
        dish("rougucha", "肉骨茶", SOUP, 750.0, 45.0, 58.0, 11.0, fiber = 2.0, sodium = 2320.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("排骨", 250.0, "g"),
                main("香菇", 50.0, "g"),
                main("大蒜", 15.0, "g"),
                season("五香粉", 3.0, "g"),
                season("生抽", 12.0, "ml"),
                season("老抽", 5.0, "ml"),
                season("盐", 3.0, "g")
            )),
        dish("lasa", "咖喱叻沙", SOUP, 715.0, 46.0, 34.0, 61.0, fiber = 6.5, sodium = 525.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("米线", 150.0, "g"),
                main("虾仁", 80.0, "g"),
                main("豆腐皮", 50.0, "g"),
                main("豆芽", 80.0, "g"),
                main("椰浆", 100.0, "ml"),
                season("咖喱粉", 8.0, "g"),
                season("鱼露", 5.0, "ml")
            )),
        dish("dongyin_gong_haixian_tang", "泰式海鲜冬阴功", SOUP, 495.0, 46.0, 29.0, 18.0, fiber = 2.9, sodium = 1995.0,
            tags = listOf("东南亚"),
            ingredients = listOf(
                main("大虾", 100.0, "g"),
                main("鱿鱼", 80.0, "g"),
                main("蛤蜊", 100.0, "g"),
                main("椰浆", 100.0, "ml"),
                season("冬阴功酱", 25.0, "g"),
                main("柠檬", 20.0, "g"),
                main("小米辣", 5.0, "g"),
                season("鱼露", 6.0, "ml")
            )),
        dish("haidai_paigu_tang", "海带豆腐汤", SOUP, 160.0, 13.0, 8.0, 9.0, fiber = 1.2, sodium = 1120.0,
            tags = listOf("家常", "低脂"),
            ingredients = listOf(
                main("海带", 100.0, "g"),
                main("豆腐", 150.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("香油", 3.0, "ml")
            )),
        // ===== 其他 =====
        dish("kao_lengmian", "烤冷面", OTHER, 700.0, 28.0, 19.0, 103.0, fiber = 3.3, sodium = 1320.0,
            tags = listOf("东北菜", "小吃"),
            ingredients = listOf(
                main("冷面", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("火腿肠", 50.0, "g"),
                main("香菜", 10.0, "g"),
                main("葱", 10.0, "g"),
                season("番茄酱", 10.0, "g"),
                season("白糖", 5.0, "g"),
                season("醋", 5.0, "ml"),
                season("食用油", 8.0, "ml")
            ))
    )

    private fun group11(): List<Dish> = listOf(
        dish("malaban", "麻辣拌", OTHER, 720.0, 32.0, 26.0, 89.0, fiber = 8.6, sodium = 1090.0,
            tags = listOf("东北菜", "小吃"),
            ingredients = listOf(
                main("土豆", 100.0, "g"),
                main("莲藕", 80.0, "g"),
                main("金针菇", 80.0, "g"),
                main("豆腐皮", 50.0, "g"),
                main("粉丝", 40.0, "g"),
                season("麻辣底料", 20.0, "g"),
                season("芝麻酱", 15.0, "g"),
                season("香醋", 10.0, "ml"),
                season("白糖", 5.0, "g")
            )),
        dish("xuemiao_dousha", "雪绵豆沙", OTHER, 765.0, 16.0, 29.0, 108.0, fiber = 4.2, sodium = 190.0,
            tags = listOf("东北菜", "小吃"),
            ingredients = listOf(
                main("蛋清", 3.0, "个"),
                main("红豆沙", 100.0, "g"),
                season("淀粉", 30.0, "g"),
                season("白糖", 30.0, "g"),
                season("食用油", 30.0, "ml")
            )),
        dish("yangyuba", "洋芋粑", OTHER, 385.0, 7.0, 15.0, 57.0, fiber = 5.2, sodium = 795.0,
            tags = listOf("云贵菜", "小吃"),
            ingredients = listOf(
                main("土豆", 200.0, "g"),
                main("面粉", 30.0, "g"),
                main("葱", 10.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("siwawa", "丝娃娃", OTHER, 455.0, 9.0, 10.0, 84.0, fiber = 2.3, sodium = 1040.0,
            tags = listOf("云贵菜", "小吃"),
            ingredients = listOf(
                main("春卷皮", 100.0, "g"),
                main("豆芽", 50.0, "g"),
                main("黄瓜", 50.0, "g"),
                main("胡萝卜", 30.0, "g"),
                main("海带", 30.0, "g"),
                season("香醋", 15.0, "ml"),
                season("辣椒油", 10.0, "ml"),
                season("生抽", 10.0, "ml")
            )),
        dish("bingfen", "红糖冰粉", OTHER, 250.0, 4.0, 7.0, 43.0, fiber = 1.7, sodium = 10.0,
            tags = listOf("川菜", "小吃"),
            ingredients = listOf(
                main("冰粉", 10.0, "g"),
                season("红糖", 25.0, "g"),
                main("花生", 15.0, "g"),
                main("葡萄干", 10.0, "g")
            )),
        dish("hongtang_ciba", "红糖糍粑", OTHER, 765.0, 11.0, 15.0, 146.0, fiber = 1.2, sodium = 10.0,
            tags = listOf("川菜", "小吃"),
            ingredients = listOf(
                main("糯米粉", 150.0, "g"),
                season("红糖", 30.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("tangyou_baba", "糖油粑粑", OTHER, 690.0, 9.0, 15.0, 131.0, fiber = 1.0, sodium = 10.0,
            tags = listOf("湘菜", "小吃"),
            ingredients = listOf(
                main("糯米粉", 120.0, "g"),
                season("红糖", 30.0, "g"),
                season("蜂蜜", 10.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("putao_danta", "葡式蛋挞", OTHER, 655.0, 14.0, 44.0, 52.0, fiber = 1.0, sodium = 415.0,
            tags = listOf("粤菜", "小吃"),
            ingredients = listOf(
                main("蛋挞皮", 100.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("淡奶油", 50.0, "ml"),
                main("牛奶", 50.0, "ml"),
                season("白糖", 15.0, "g")
            )),
        dish("shuangpinai", "双皮奶", OTHER, 210.0, 13.0, 7.0, 25.0, fiber = 0.0, sodium = 195.0,
            tags = listOf("粤菜", "小吃"),
            ingredients = listOf(
                main("牛奶", 200.0, "ml"),
                main("蛋清", 2.0, "个"),
                season("白糖", 15.0, "g")
            )),
        dish("jiangzhuangnai", "姜撞奶", OTHER, 175.0, 6.0, 7.0, 27.0, fiber = 0.5, sodium = 95.0,
            tags = listOf("粤菜", "小吃"),
            ingredients = listOf(
                main("牛奶", 200.0, "ml"),
                main("姜", 20.0, "g"),
                season("白糖", 15.0, "g")
            )),
        dish("yangzhi_ganlu", "杨枝甘露", OTHER, 470.0, 6.0, 27.0, 58.0, fiber = 4.1, sodium = 55.0,
            tags = listOf("粤菜", "小吃"),
            ingredients = listOf(
                main("芒果", 150.0, "g"),
                main("西米", 30.0, "g"),
                main("椰浆", 100.0, "ml"),
                main("牛奶", 80.0, "ml"),
                season("白糖", 10.0, "g")
            )),
        dish("xianrou_yuebing", "鲜肉月饼", OTHER, 680.0, 28.0, 25.0, 86.0, fiber = 2.1, sodium = 510.0,
            tags = listOf("苏菜", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("猪肉", 80.0, "g"),
                season("白糖", 10.0, "g"),
                season("生抽", 8.0, "ml"),
                season("食用油", 20.0, "ml")
            )),
        dish("jiuniang_yuanzi", "酒酿圆子", OTHER, 535.0, 15.0, 6.0, 105.0, fiber = 0.9, sodium = 80.0,
            tags = listOf("苏菜", "小吃"),
            ingredients = listOf(
                main("糯米粉", 80.0, "g"),
                main("酒酿", 150.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("枸杞", 3.0, "g"),
                season("白糖", 10.0, "g")
            )),
        dish("guihua_nuomiu", "桂花糯米藕", OTHER, 640.0, 11.0, 1.0, 149.0, fiber = 5.9, sodium = 120.0,
            tags = listOf("浙菜", "小吃"),
            ingredients = listOf(
                main("莲藕", 250.0, "g"),
                main("糯米", 80.0, "g"),
                season("红糖", 30.0, "g"),
                season("白糖", 15.0, "g")
            )),
        dish("ningbo_tangyuan", "宁波汤圆", OTHER, 735.0, 13.0, 30.0, 105.0, fiber = 5.0, sodium = 5.0,
            tags = listOf("浙菜", "小吃"),
            ingredients = listOf(
                main("糯米粉", 100.0, "g"),
                main("黑芝麻", 30.0, "g"),
                season("猪油", 15.0, "g"),
                season("白糖", 20.0, "g")
            )),
        dish("dingsheng_gao", "定胜糕", OTHER, 575.0, 10.0, 2.0, 129.0, fiber = 2.6, sodium = 15.0,
            tags = listOf("浙菜", "小吃"),
            ingredients = listOf(
                main("米粉", 80.0, "g"),
                main("糯米粉", 40.0, "g"),
                main("红豆沙", 40.0, "g"),
                season("白糖", 15.0, "g")
            )),
        dish("haili_jian", "海蛎煎", OTHER, 405.0, 29.0, 27.0, 15.0, fiber = 0.3, sodium = 1620.0,
            tags = listOf("闽菜", "小吃"),
            ingredients = listOf(
                main("生蚝", 150.0, "g"),
                main("鸡蛋", 2.0, "个"),
                main("粉皮", 40.0, "g"),
                main("葱", 15.0, "g"),
                season("盐", 2.0, "g"),
                season("食用油", 15.0, "ml")
            )),
        dish("guobianhu", "锅边糊", OTHER, 145.0, 6.0, 2.0, 29.0, fiber = 1.6, sodium = 1505.0,
            tags = listOf("闽菜", "早餐"),
            ingredients = listOf(
                main("米浆", 150.0, "g"),
                main("虾皮", 5.0, "g"),
                main("香菇", 30.0, "g"),
                main("葱", 10.0, "g"),
                season("生抽", 8.0, "ml"),
                season("盐", 2.0, "g")
            )),
        dish("yuni", "芋泥", OTHER, 465.0, 6.0, 18.0, 71.0, fiber = 3.2, sodium = 85.0,
            tags = listOf("闽菜", "小吃"),
            ingredients = listOf(
                main("芋头", 250.0, "g"),
                season("白糖", 25.0, "g"),
                season("猪油", 15.0, "g"),
                main("芝麻", 5.0, "g")
            )),
        dish("huangshan_shaobing", "黄山烧饼", OTHER, 625.0, 24.0, 21.0, 84.0, fiber = 5.2, sodium = 1410.0,
            tags = listOf("徽菜", "小吃", "早餐"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("猪肉", 50.0, "g"),
                main("梅干菜", 30.0, "g"),
                season("食用油", 15.0, "ml"),
                main("芝麻", 5.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("yuzishao", "玉子烧", OTHER, 285.0, 20.0, 19.0, 7.0, fiber = 0.0, sodium = 610.0,
            tags = listOf("日韩", "早餐"),
            ingredients = listOf(
                main("鸡蛋", 3.0, "个"),
                main("牛奶", 20.0, "ml"),
                season("白糖", 5.0, "g"),
                season("盐", 1.0, "g"),
                season("食用油", 5.0, "ml")
            )),
        dish("zhangyu_shaowan", "章鱼小丸子", OTHER, 615.0, 30.0, 27.0, 62.0, fiber = 2.1, sodium = 270.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("鱿鱼", 80.0, "g"),
                main("葱", 10.0, "g"),
                season("沙拉酱", 15.0, "g"),
                main("海苔", 3.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("daban_shao", "大阪烧", OTHER, 625.0, 27.0, 27.0, 69.0, fiber = 4.1, sodium = 885.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("圆白菜", 120.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("虾仁", 50.0, "g"),
                season("沙拉酱", 15.0, "g"),
                season("生抽", 10.0, "ml"),
                season("食用油", 10.0, "ml")
            )),
        dish("tongluo_shao", "铜锣烧", OTHER, 570.0, 19.0, 12.0, 95.0, fiber = 3.7, sodium = 105.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 40.0, "ml"),
                season("蜂蜜", 10.0, "g"),
                main("红豆沙", 50.0, "g"),
                season("食用油", 5.0, "ml")
            )),
        dish("paocai_bing", "泡菜饼", OTHER, 480.0, 18.0, 15.0, 66.0, fiber = 4.8, sodium = 1125.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("泡菜", 150.0, "g"),
                main("面粉", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("葱", 10.0, "g"),
                season("食用油", 10.0, "ml")
            )),
        dish("haixian_congbing", "海鲜葱饼", OTHER, 580.0, 38.0, 18.0, 66.0, fiber = 2.6, sodium = 260.0,
            tags = listOf("日韩", "小吃"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("葱", 80.0, "g"),
                main("虾仁", 60.0, "g"),
                main("鱿鱼", 60.0, "g"),
                main("鸡蛋", 1.0, "个"),
                season("食用油", 12.0, "ml")
            )),
        dish("tudou_ni", "土豆泥", OTHER, 355.0, 7.0, 17.0, 45.0, fiber = 5.5, sodium = 825.0,
            tags = listOf("西餐"),
            ingredients = listOf(
                main("土豆", 250.0, "g"),
                main("牛奶", 50.0, "ml"),
                season("黄油", 15.0, "g"),
                season("盐", 2.0, "g")
            )),
        dish("regou", "热狗", OTHER, 610.0, 23.0, 35.0, 50.0, fiber = 2.0, sodium = 1935.0,
            tags = listOf("西餐", "小吃"),
            ingredients = listOf(
                main("面包胚", 80.0, "g"),
                main("香肠", 60.0, "g"),
                main("生菜", 20.0, "g"),
                season("番茄酱", 15.0, "g"),
                season("沙拉酱", 10.0, "g")
            )),
        dish("huafubing", "华夫饼", OTHER, 550.0, 18.0, 18.0, 78.0, fiber = 1.7, sodium = 115.0,
            tags = listOf("西餐", "早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 80.0, "ml"),
                season("白糖", 15.0, "g"),
                season("黄油", 10.0, "g")
            )),
        dish("songbing", "松饼", OTHER, 520.0, 18.0, 16.0, 75.0, fiber = 1.7, sodium = 115.0,
            tags = listOf("西餐", "早餐", "小吃"),
            ingredients = listOf(
                main("面粉", 80.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 80.0, "ml"),
                season("白糖", 12.0, "g"),
                season("黄油", 8.0, "g")
            )),
        dish("tilamisu", "提拉米苏", OTHER, 780.0, 35.0, 61.0, 29.0, fiber = 2.4, sodium = 705.0,
            tags = listOf("西餐", "小吃"),
            ingredients = listOf(
                main("芝士", 100.0, "g"),
                season("淡奶油", 80.0, "ml"),
                main("鸡蛋", 1.0, "个"),
                season("白糖", 20.0, "g"),
                season("可可粉", 8.0, "g")
            )),
        dish("zhishi_dangao", "芝士蛋糕", OTHER, 840.0, 42.0, 51.0, 56.0, fiber = 0.6, sodium = 760.0,
            tags = listOf("西餐", "小吃"),
            ingredients = listOf(
                main("芝士", 100.0, "g"),
                season("淡奶油", 40.0, "ml"),
                main("鸡蛋", 2.0, "个"),
                season("白糖", 30.0, "g"),
                main("面粉", 30.0, "g")
            )),
        dish("pingguo_pai", "苹果派", OTHER, 765.0, 12.0, 26.0, 121.0, fiber = 5.8, sodium = 20.0,
            tags = listOf("西餐", "小吃"),
            ingredients = listOf(
                main("面粉", 100.0, "g"),
                main("苹果", 150.0, "g"),
                season("白糖", 20.0, "g"),
                season("黄油", 25.0, "g"),
                season("淀粉", 8.0, "g")
            )),
        dish("mangguo_nuomifan", "芒果糯米饭", OTHER, 610.0, 10.0, 20.0, 103.0, fiber = 3.7, sodium = 15.0,
            tags = listOf("东南亚", "小吃"),
            ingredients = listOf(
                main("糯米", 100.0, "g"),
                main("芒果", 100.0, "g"),
                main("椰浆", 80.0, "ml"),
                season("白糖", 12.0, "g")
            )),
        dish("yuenan_chunjuan", "越南春卷", OTHER, 435.0, 24.0, 2.0, 83.0, fiber = 2.5, sodium = 1035.0,
            tags = listOf("东南亚", "小吃"),
            ingredients = listOf(
                main("春卷皮", 100.0, "g"),
                main("虾仁", 80.0, "g"),
                main("豆芽", 50.0, "g"),
                main("生菜", 50.0, "g"),
                main("黄瓜", 50.0, "g"),
                season("鱼露", 8.0, "ml"),
                season("香醋", 10.0, "ml")
            )),
        dish("yezhi_ximilu", "椰汁西米露", OTHER, 640.0, 7.0, 39.0, 73.0, fiber = 3.9, sodium = 70.0,
            tags = listOf("东南亚", "小吃"),
            ingredients = listOf(
                main("西米", 50.0, "g"),
                main("椰浆", 150.0, "ml"),
                main("牛奶", 100.0, "ml"),
                season("白糖", 12.0, "g"),
                main("芒果", 50.0, "g")
            )),
        dish("mangguo_banji", "芒果班戟", OTHER, 635.0, 17.0, 35.0, 63.0, fiber = 2.4, sodium = 145.0,
            tags = listOf("东南亚", "小吃"),
            ingredients = listOf(
                main("面粉", 50.0, "g"),
                main("鸡蛋", 1.0, "个"),
                main("牛奶", 100.0, "ml"),
                season("淡奶油", 60.0, "ml"),
                main("芒果", 100.0, "g"),
                season("白糖", 10.0, "g"),
                season("黄油", 5.0, "g")
            )),
        dish("shuizhu_jidan", "水煮鸡蛋", OTHER, 145.0, 13.0, 10.0, 1.0, fiber = 0.0, sodium = 530.0,
            tags = listOf("家常", "早餐", "高蛋白", "低脂"),
            ingredients = listOf(
                main("鸡蛋", 2.0, "个"),
                season("盐", 1.0, "g")
            )),
        dish("jiandan", "煎蛋", OTHER, 185.0, 13.0, 14.0, 1.0, fiber = 0.0, sodium = 530.0,
            tags = listOf("家常", "早餐", "高蛋白"),
            ingredients = listOf(
                main("鸡蛋", 2.0, "个"),
                season("食用油", 5.0, "ml"),
                season("盐", 1.0, "g")
            )),
        dish("chayedan", "茶叶蛋", OTHER, 235.0, 20.0, 15.0, 5.0, fiber = 1.1, sodium = 2245.0,
            tags = listOf("家常", "早餐", "小吃"),
            ingredients = listOf(
                main("鸡蛋", 3.0, "个"),
                main("龙井茶", 5.0, "g"),
                season("生抽", 15.0, "ml"),
                main("八角", 2.0, "g"),
                main("桂皮", 2.0, "g"),
                season("盐", 3.0, "g")
            ))
    )

    private fun group12(): List<Dish> = listOf(
        dish("suannai_shuiguobei", "酸奶水果杯", OTHER, 235.0, 5.0, 4.0, 46.0, fiber = 3.4, sodium = 60.0,
            tags = listOf("家常", "早餐", "低脂"),
            ingredients = listOf(
                main("酸奶", 150.0, "g"),
                main("香蕉", 80.0, "g"),
                main("苹果", 100.0, "g")
            ))
    )

    val dishes: List<Dish> = group1() + group2() + group3() + group4() + group5() + group6() + group7() + group8() + group9() + group10() + group11() + group12()
    val byId: Map<String, Dish> = dishes.associateBy { it.id }

    fun categories(): List<DishCategory> = listOf(MEAT, VEGETABLE, STAPLE, SOUP, OTHER)
}
