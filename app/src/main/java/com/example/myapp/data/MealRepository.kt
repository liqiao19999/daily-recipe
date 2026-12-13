package com.example.myapp.data

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.format.DateTimeFormatter

/** 本地存储：用 SharedPreferences + org.json，零额外依赖。 */
class MealRepository(context: Context) {

    private val prefs: SharedPreferences =
        context.getSharedPreferences("recipe_plans_v001", Context.MODE_PRIVATE)

    private val dateFmt = DateTimeFormatter.ISO_LOCAL_DATE

    private companion object {
        const val KEY_CUSTOM_DISHES = "_custom_dishes"
        const val KEY_CALORIE_TARGET = "_calorie_target"
        const val KEY_INGREDIENTS = "_ingredient_nutrition"
        const val KEY_NUTRITION_MODE = "_nutrition_mode"
        const val BACKUP_VERSION = 1
    }

    /* ==================== 每日食谱 ==================== */

    /** 读取某天的食谱（兼容旧数据：无 mealType 的记录归为午餐） */
    fun getDay(date: String): DayPlan {
        val arr = try {
            JSONArray(prefs.getString(date, "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }
        val entries = (0 until arr.length()).mapNotNull { i ->
            try {
                val obj = arr.getJSONObject(i)
                MealEntry(
                    dishId = obj.getString("dishId"),
                    servings = obj.optDouble("servings", 1.0),
                    mealType = MealType.from(obj.optString("mealType", MealType.LUNCH.name))
                )
            } catch (_: Exception) {
                null
            }
        }
        return DayPlan(date, entries)
    }

    /** 保存某天的食谱 */
    fun saveDay(plan: DayPlan) {
        val arr = JSONArray()
        plan.entries.forEach { entry ->
            val obj = JSONObject()
            obj.put("dishId", entry.dishId)
            obj.put("servings", entry.servings)
            obj.put("mealType", entry.mealType.name)
            arr.put(obj)
        }
        prefs.edit().putString(plan.date, arr.toString()).apply()
    }

    /** 添加一道菜到指定餐次（同菜同餐累加份数） */
    fun addDish(
        date: String,
        dishId: String,
        servings: Double = 1.0,
        mealType: MealType = MealType.LUNCH
    ) {
        val plan = getDay(date)
        val entries = plan.entries.toMutableList()
        val idx = entries.indexOfFirst { it.dishId == dishId && it.mealType == mealType }
        if (idx >= 0) {
            entries[idx] = entries[idx].copy(servings = entries[idx].servings + servings)
        } else {
            entries.add(MealEntry(dishId, servings, mealType))
        }
        saveDay(plan.copy(entries = entries))
    }

    /** 移除某餐的一道菜（不指定餐次则移除全部该菜） */
    fun removeDish(date: String, dishId: String, mealType: MealType? = null) {
        val plan = getDay(date)
        val rest = plan.entries.filterNot { entry ->
            entry.dishId == dishId && (mealType == null || entry.mealType == mealType)
        }
        saveDay(plan.copy(entries = rest))
    }

    /** 移动菜品到另一餐次 */
    fun moveDish(date: String, dishId: String, from: MealType, to: MealType) {
        if (from == to) return
        val plan = getDay(date)
        val entries = plan.entries.map { entry ->
            if (entry.dishId == dishId && entry.mealType == from) {
                entry.copy(mealType = to)
            } else entry
        }
        // 若目标餐次已有同菜，合并份数
        val merged = mutableListOf<MealEntry>()
        entries.forEach { entry ->
            val idx = merged.indexOfFirst { it.dishId == entry.dishId && it.mealType == entry.mealType }
            if (idx >= 0) {
                merged[idx] = merged[idx].copy(servings = merged[idx].servings + entry.servings)
            } else {
                merged.add(entry)
            }
        }
        saveDay(plan.copy(entries = merged))
    }

    /** 设置某菜在某餐的份数 */
    fun setServings(
        date: String,
        dishId: String,
        servings: Double,
        mealType: MealType = MealType.LUNCH
    ) {
        val plan = getDay(date)
        val entries = plan.entries.map {
            if (it.dishId == dishId && it.mealType == mealType) it.copy(servings = servings) else it
        }
        saveDay(plan.copy(entries = entries))
    }

    /** 清空某天 */
    fun clearDay(date: String) {
        prefs.edit().remove(date).apply()
    }

    /** 已记录的所有日期（升序，排除内部 KEY） */
    fun recordedDates(): List<String> =
        prefs.all.keys.filter { it.matches(Regex("\\d{4}-\\d{2}-\\d{2}")) }.sorted()

    /* ==================== 菜品目录（内置 + 自定义） ==================== */

    /** 全部菜品目录：内置菜 + 自定义菜 */
    fun dishCatalog(): Map<String, Dish> =
        (RecipeCatalog.dishes + customDishes()).associateBy { it.id }.mapValues { effectiveDish(it.value) }

    /* ==================== 食材营养库 ==================== */

    /** 用户导入/覆盖的食材营养（按名称索引） */
    fun ingredientOverrides(): Map<String, IngredientNutrition> {
        val raw = prefs.getString(KEY_INGREDIENTS, "{}") ?: "{}"
        val obj = try { JSONObject(raw) } catch (_: Exception) { return emptyMap() }
        return (0 until obj.length()).mapNotNull { key ->
            val name = obj.names()?.optString(key) ?: return@mapNotNull null
            val rec = try { ingredientFromJson(obj.getJSONObject(name)) } catch (_: Exception) { null }
            rec?.let { IngredientCatalog.norm(name) to it }
        }.toMap()
    }

    /** 内置 + 覆盖后的全量食材列表（按名称排序），供导出使用 */
    fun ingredientList(): List<IngredientNutrition> {
        val merged = LinkedHashMap<String, IngredientNutrition>()
        IngredientCatalog.all.forEach { merged[IngredientCatalog.norm(it.name)] = it }
        ingredientOverrides().forEach { (key, rec) -> merged[key] = rec }
        return merged.values.sortedBy { it.name }
    }

    /** 内置 + 覆盖后的完整食材索引（含别名） */
    fun ingredientLookup(): Map<String, IngredientNutrition> {
        val map = IngredientCatalog.all.associateBy { IngredientCatalog.norm(it.name) }.toMutableMap()
        IngredientCatalog.all.forEach { rec ->
            rec.aliases.forEach { alias -> map.putIfAbsent(IngredientCatalog.norm(alias), rec) }
        }
        ingredientOverrides().forEach { (key, rec) -> map[IngredientCatalog.norm(key)] = rec }
        return map
    }

    /** 批量写入食材营养，同名覆盖。返回写入条数。 */
    fun setIngredientNutrition(list: List<IngredientNutrition>): Int {
        val obj = JSONObject(prefs.getString(KEY_INGREDIENTS, "{}") ?: "{}")
        list.forEach { rec ->
            if (rec.name.isBlank()) return@forEach
            obj.put(rec.name, ingredientToJson(rec))
        }
        prefs.edit().putString(KEY_INGREDIENTS, obj.toString()).apply()
        return list.count { it.name.isNotBlank() }
    }

    fun resetIngredientNutrition() {
        prefs.edit().remove(KEY_INGREDIENTS).apply()
    }

    /** true 表示统计按食材明细估算，false 表示按菜品标称值 */
    fun useIngredientNutrition(): Boolean = prefs.getBoolean(KEY_NUTRITION_MODE, false)

    fun setUseIngredientNutrition(value: Boolean) {
        prefs.edit().putBoolean(KEY_NUTRITION_MODE, value).apply()
    }

    /** 按当前统计口径返回菜品（不修改原菜谱） */
    fun effectiveDish(dish: Dish): Dish {
        if (!useIngredientNutrition()) return dish
        val estimated = IngredientCatalog.estimate(dish, ingredientLookup())
        if (estimated.calories <= 0.0) return dish
        return dish.copy(nutrition = estimated)
    }

    private fun ingredientToJson(r: IngredientNutrition): JSONObject = JSONObject().apply {
        put("name", r.name)
        put("calories", r.calories)
        put("protein", r.protein)
        put("fat", r.fat)
        put("carbs", r.carbs)
        put("fiber", r.fiber)
        put("sodium", r.sodium)
        put("gramPerUnit", r.gramPerUnit)
        put("density", r.density)
        put("aliases", JSONArray().also { arr -> r.aliases.forEach { arr.put(it) } })
    }

    private fun ingredientFromJson(o: JSONObject): IngredientNutrition? {
        val name = o.optString("name", "").trim()
        if (name.isEmpty()) return null
        val aliases = o.optJSONArray("aliases")
        return IngredientNutrition(
            name = name,
            calories = o.optDouble("calories", 0.0),
            protein = o.optDouble("protein", 0.0),
            fat = o.optDouble("fat", 0.0),
            carbs = o.optDouble("carbs", 0.0),
            fiber = o.optDouble("fiber", 0.0),
            sodium = o.optDouble("sodium", 0.0),
            gramPerUnit = o.optDouble("gramPerUnit", 0.0),
            density = o.optDouble("density", 1.0).takeIf { it > 0 } ?: 1.0,
            aliases = (0 until (aliases?.length() ?: 0)).map { aliases!!.optString(it) }
        )
    }

    /** 自定义菜品列表 */
    fun customDishes(): List<Dish> {
        val raw = prefs.getString(KEY_CUSTOM_DISHES, "[]") ?: "[]"
        val arr = try { JSONArray(raw) } catch (_: Exception) { return emptyList() }
        return (0 until arr.length()).mapNotNull { i ->
            try { dishFromJson(arr.getJSONObject(i)) } catch (_: Exception) { null }
        }
    }

    /** 新增或更新自定义菜品 */
    fun saveCustomDish(dish: Dish) {
        val list = customDishes().toMutableList()
        val idx = list.indexOfFirst { it.id == dish.id }
        val stored = dish.copy(custom = true)
        if (idx >= 0) list[idx] = stored else list.add(stored)
        writeCustomDishes(list)
    }

    /** 删除自定义菜品（同时移除各天对该菜的引用） */
    fun deleteCustomDish(dishId: String) {
        writeCustomDishes(customDishes().filterNot { it.id == dishId })
        recordedDates().forEach { date ->
            val plan = getDay(date)
            val rest = plan.entries.filterNot { it.dishId == dishId }
            if (rest.size != plan.entries.size) saveDay(plan.copy(entries = rest))
        }
    }

    private fun writeCustomDishes(list: List<Dish>) {
        val arr = JSONArray()
        list.forEach { arr.put(it.toJson()) }
        prefs.edit().putString(KEY_CUSTOM_DISHES, arr.toString()).apply()
    }

    /* ==================== 设置：热量目标 ==================== */

    fun calorieTarget(): Double {
        val raw = prefs.getString(KEY_CALORIE_TARGET, null) ?: return DEFAULT_CALORIE_TARGET
        return raw.toDoubleOrNull()?.takeIf { it > 0 } ?: DEFAULT_CALORIE_TARGET
    }

    fun setCalorieTarget(value: Double) {
        prefs.edit().putString(KEY_CALORIE_TARGET, value.toString()).apply()
    }

    /* ==================== 数据备份与恢复 ==================== */

    /** 导出全部数据为 JSON 字符串 */
    fun exportData(): String {
        val root = JSONObject()
        root.put("_version", BACKUP_VERSION)
        root.put("_exportedAt", java.time.Instant.now().toString())
        root.put(KEY_CALORIE_TARGET, calorieTarget())
        root.put("_nutrition_mode", useIngredientNutrition())
        val ingObj = JSONObject()
        ingredientOverrides().forEach { (_, rec) -> ingObj.put(rec.name, ingredientToJson(rec)) }
        root.put(KEY_INGREDIENTS, ingObj)

        val customArr = JSONArray()
        customDishes().forEach { customArr.put(it.toJson()) }
        root.put(KEY_CUSTOM_DISHES, customArr)

        val plans = JSONObject()
        recordedDates().forEach { date ->
            val plan = getDay(date)
            val arr = JSONArray()
            plan.entries.forEach { entry ->
                val obj = JSONObject()
                obj.put("dishId", entry.dishId)
                obj.put("servings", entry.servings)
                obj.put("mealType", entry.mealType.name)
                arr.put(obj)
            }
            plans.put(date, arr)
        }
        root.put("plans", plans)
        return root.toString(2)
    }

    /**
     * 从 JSON 恢复数据。返回恢复的菜品记录条数，失败返回 -1。
     * 采用覆盖式恢复：先清空现有自定义菜与每日计划，再写入备份内容。
     */
    fun importData(json: String): Int {
        return try {
            val root = JSONObject(json)
            val plans = root.optJSONObject("plans") ?: JSONObject()
            val customArr = root.optJSONArray(KEY_CUSTOM_DISHES) ?: JSONArray()

            // 先解析，全部成功后再写入，避免半途失败破坏数据
            val parsedCustom = (0 until customArr.length()).mapNotNull { i ->
                try { dishFromJson(customArr.getJSONObject(i)) } catch (_: Exception) { null }
            }
            data class ParsedDay(val date: String, val plan: DayPlan)
            val parsedDays = mutableListOf<ParsedDay>()
            val keys = plans.keys()
            while (keys.hasNext()) {
                val date = keys.next()
                if (!date.matches(Regex("\\d{4}-\\d{2}-\\d{2}"))) continue
                val arr = plans.getJSONArray(date)
                val entries = (0 until arr.length()).mapNotNull { i ->
                    try {
                        val obj = arr.getJSONObject(i)
                        MealEntry(
                            dishId = obj.getString("dishId"),
                            servings = obj.optDouble("servings", 1.0),
                            mealType = MealType.from(obj.optString("mealType", MealType.LUNCH.name))
                        )
                    } catch (_: Exception) { null }
                }
                parsedDays.add(ParsedDay(date, DayPlan(date, entries)))
            }

            val editor = prefs.edit()
            // 清掉旧的每日计划
            recordedDates().forEach { editor.remove(it) }
            parsedDays.forEach { (date, plan) -> editor.putString(date, dayToJson(plan)) }
            editor.putString(KEY_CUSTOM_DISHES, JSONArray().also { arr ->
                parsedCustom.forEach { arr.put(it.toJson()) }
            }.toString())
            root.optString(KEY_CALORIE_TARGET, null)?.toDoubleOrNull()?.takeIf { it > 0 }?.let {
                editor.putString(KEY_CALORIE_TARGET, it.toString())
            }
            root.optJSONObject(KEY_INGREDIENTS)?.let { editor.putString(KEY_INGREDIENTS, it.toString()) }
            if (root.has("_nutrition_mode")) {
                editor.putBoolean(KEY_NUTRITION_MODE, root.optBoolean("_nutrition_mode", false))
            }
            editor.apply()
            parsedDays.sumOf { it.plan.entries.size }
        } catch (_: Exception) {
            -1
        }
    }

    private fun dayToJson(plan: DayPlan): String {
        val arr = JSONArray()
        plan.entries.forEach { entry ->
            val obj = JSONObject()
            obj.put("dishId", entry.dishId)
            obj.put("servings", entry.servings)
            obj.put("mealType", entry.mealType.name)
            arr.put(obj)
        }
        return arr.toString()
    }

    /** 清空全部数据 */
    fun clearAll() {
        val editor = prefs.edit()
        recordedDates().forEach { editor.remove(it) }
        editor.remove(KEY_CUSTOM_DISHES)
        editor.remove(KEY_CALORIE_TARGET)
        editor.remove(KEY_INGREDIENTS)
        editor.remove(KEY_NUTRITION_MODE)
        editor.apply()
    }

    companion object {
        fun today(): String = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        fun format(date: String): String {
            val d = LocalDate.parse(date)
            val week = listOf("周日", "周一", "周二", "周三", "周四", "周五", "周六")
            return "${d.monthValue}月${d.dayOfMonth}日 ${week[d.dayOfWeek.value % 7]}"
        }
    }
}
