package com.example.myapp.data

import org.json.JSONArray
import org.json.JSONObject

/** 应用版本号（与根目录 VERSION / app/build.gradle 保持一致） */
const val APP_VERSION = "v0.0.0.07"

/** 默认每日热量目标（kcal） */
const val DEFAULT_CALORIE_TARGET = 2000.0

/** 食材分类 */
enum class IngredientType(val label: String) {
    MAIN("主料"),
    SEASONING("调料");

    companion object {
        fun from(value: String): IngredientType =
            entries.firstOrNull { it.name == value } ?: MAIN
    }
}

/** 菜品分类 */
enum class DishCategory(val label: String, val emoji: String) {
    MEAT("荤菜", "🍖"),
    VEGETABLE("素菜", "🥬"),
    STAPLE("主食", "🍚"),
    SOUP("汤羹", "🍲"),
    OTHER("其他", "🍽️");

    companion object {
        fun from(value: String): DishCategory =
            entries.firstOrNull { it.name == value } ?: OTHER
    }
}

/** 餐次：早餐 / 午餐 / 晚餐 / 加餐 */
enum class MealType(val label: String, val emoji: String) {
    BREAKFAST("早餐", "🌅"),
    LUNCH("午餐", "☀️"),
    DINNER("晚餐", "🌙"),
    SNACK("加餐", "🍎");

    companion object {
        fun from(value: String): MealType =
            entries.firstOrNull { it.name == value } ?: LUNCH

        /** 按当前时间给出建议餐次 */
        fun suggestCurrent(): MealType {
            val hour = java.time.LocalTime.now().hour
            return when {
                hour < 10 -> BREAKFAST
                hour < 15 -> LUNCH
                hour < 21 -> DINNER
                else -> SNACK
            }
        }
    }
}

/**
 * 食材项：name 名称，amount 用量（克/毫升），type 主料或调料。
 */
data class Ingredient(
    val name: String,
    val amount: Double,
    val unit: String = "g",
    val type: IngredientType = IngredientType.MAIN
)

/**
 * 营养成分：以“每 1 份”为单位。
 * calories 千卡, protein 蛋白质g, fat 脂肪g, carbs 碳水g, fiber 膳食纤维g, sodium 钠mg
 */
data class Nutrition(
    val calories: Double,
    val protein: Double,
    val fat: Double,
    val carbs: Double,
    val fiber: Double = 0.0,
    val sodium: Double = 0.0
) {
    operator fun plus(other: Nutrition): Nutrition = Nutrition(
        calories + other.calories,
        protein + other.protein,
        fat + other.fat,
        carbs + other.carbs,
        fiber + other.fiber,
        sodium + other.sodium
    )

    operator fun times(factor: Double): Nutrition = Nutrition(
        calories * factor,
        protein * factor,
        fat * factor,
        carbs * factor,
        fiber * factor,
        sodium * factor
    )

    /** 三大营养素供能占比（0-100 的整数） */
    fun macroPercent(): Triple<Int, Int, Int> {
        val pk = protein * 4
        val fk = fat * 9
        val ck = carbs * 4
        val total = pk + fk + ck
        if (total <= 0) return Triple(0, 0, 0)
        return Triple(
            (pk / total * 100).toInt(),
            (fk / total * 100).toInt(),
            (ck / total * 100).toInt()
        )
    }

    companion object {
        val ZERO = Nutrition(0.0, 0.0, 0.0, 0.0)
    }
}

/** 菜品：含食材清单与每份营养 */
data class Dish(
    val id: String,
    val name: String,
    val category: DishCategory,
    val ingredients: List<Ingredient>,
    val nutrition: Nutrition,
    val tags: List<String> = emptyList(),
    val custom: Boolean = false
)

/** 某一天选的一道菜（含餐次，旧数据缺省为午餐） */
data class MealEntry(
    val dishId: String,
    val servings: Double = 1.0,
    val mealType: MealType = MealType.LUNCH
)

/** 某一天的全部记录 */
data class DayPlan(
    val date: String,
    val entries: List<MealEntry>
) {
    val isEmpty: Boolean get() = entries.isEmpty()

    /** 按餐次分组，只返回有菜品的餐次，顺序为早/午/晚/加餐 */
    fun byMeal(): List<Pair<MealType, List<MealEntry>>> =
        MealType.entries.map { type -> type to entries.filter { it.mealType == type } }
            .filter { it.second.isNotEmpty() }

    /** 汇总当天所有菜品的营养 */
    fun totalNutrition(catalog: Map<String, Dish>): Nutrition =
        entries.fold(Nutrition.ZERO) { acc, entry ->
            val dish = catalog[entry.dishId]
            if (dish != null) acc + dish.nutrition * entry.servings else acc
        }

    /** 汇总某餐次的营养 */
    fun nutritionOf(meal: MealType, catalog: Map<String, Dish>): Nutrition =
        entries.filter { it.mealType == meal }.fold(Nutrition.ZERO) { acc, entry ->
            val dish = catalog[entry.dishId]
            if (dish != null) acc + dish.nutrition * entry.servings else acc
        }

    /**
     * 汇总当天食材与调料用量。
     * 相同名称+单位+类型合并，用量按份数累加，按类型与用量排序。
     */
    fun aggregatedIngredients(catalog: Map<String, Dish>): List<AggregatedIngredient> {
        val map = linkedMapOf<String, AggregatedIngredient>()
        for (entry in entries) {
            val dish = catalog[entry.dishId] ?: continue
            for (ing in dish.ingredients) {
                val key = "${ing.name}|${ing.unit}|${ing.type.name}"
                val prev = map[key]
                if (prev == null) {
                    map[key] = AggregatedIngredient(
                        name = ing.name,
                        amount = ing.amount * entry.servings,
                        unit = ing.unit,
                        type = ing.type
                    )
                } else {
                    map[key] = prev.copy(amount = prev.amount + ing.amount * entry.servings)
                }
            }
        }
        return map.values.sortedWith(
            compareBy<AggregatedIngredient> { it.type.ordinal }.thenByDescending { it.amount }
        )
    }
}

/** 汇总后的食材用量 */
data class AggregatedIngredient(
    val name: String,
    val amount: Double,
    val unit: String,
    val type: IngredientType
) {
    val amountText: String
        get() = if (amount % 1.0 == 0.0) "${amount.toInt()}$unit"
                else String.format("%.1f$unit", amount)
}

/* ==================== 自定义菜品 JSON 序列化 ==================== */

fun Dish.toJson(): JSONObject {
    val obj = JSONObject()
    obj.put("id", id)
    obj.put("name", name)
    obj.put("category", category.name)
    obj.put("custom", custom)
    val nut = JSONObject()
    nut.put("calories", nutrition.calories)
    nut.put("protein", nutrition.protein)
    nut.put("fat", nutrition.fat)
    nut.put("carbs", nutrition.carbs)
    nut.put("fiber", nutrition.fiber)
    nut.put("sodium", nutrition.sodium)
    obj.put("nutrition", nut)
    val ings = JSONArray()
    ingredients.forEach { ing ->
        val io = JSONObject()
        io.put("name", ing.name)
        io.put("amount", ing.amount)
        io.put("unit", ing.unit)
        io.put("type", ing.type.name)
        ings.put(io)
    }
    obj.put("ingredients", ings)
    val tagsArr = JSONArray()
    tags.forEach { tagsArr.put(it) }
    obj.put("tags", tagsArr)
    return obj
}

fun dishFromJson(obj: JSONObject): Dish? = try {
    val nut = obj.getJSONObject("nutrition")
    val ingsArr = obj.optJSONArray("ingredients") ?: JSONArray()
    val ingredients = (0 until ingsArr.length()).mapNotNull { i ->
        try {
            val io = ingsArr.getJSONObject(i)
            Ingredient(
                name = io.getString("name"),
                amount = io.optDouble("amount", 0.0),
                unit = io.optString("unit", "g"),
                type = IngredientType.from(io.optString("type", "MAIN"))
            )
        } catch (_: Exception) {
            null
        }
    }
    val tagsArr = obj.optJSONArray("tags") ?: JSONArray()
    val tags = (0 until tagsArr.length()).map { tagsArr.optString(it) }
    Dish(
        id = obj.getString("id"),
        name = obj.getString("name"),
        category = DishCategory.from(obj.optString("category", "OTHER")),
        nutrition = Nutrition(
            calories = nut.optDouble("calories", 0.0),
            protein = nut.optDouble("protein", 0.0),
            fat = nut.optDouble("fat", 0.0),
            carbs = nut.optDouble("carbs", 0.0),
            fiber = nut.optDouble("fiber", 0.0),
            sodium = nut.optDouble("sodium", 0.0)
        ),
        ingredients = ingredients,
        tags = tags,
        custom = obj.optBoolean("custom", true)
    )
} catch (_: Exception) {
    null
}
