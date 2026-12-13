package com.example.myapp.data

import org.json.JSONArray
import org.json.JSONObject

/** 食材营养数据导入解析：支持 JSON 数组/对象、CSV / TSV（中英文表头或无表头）。 */
object IngredientImporter {

    data class Result(
        val items: List<IngredientNutrition> = emptyList(),
        val errors: List<String> = emptyList()
    ) {
        val ok: Boolean get() = items.isNotEmpty()
    }

    private val fieldAliases = mapOf(
        "name" to listOf("name", "食材", "名称"),
        "calories" to listOf("calories", "kcal", "热量", "能量", "大卡"),
        "protein" to listOf("protein", "蛋白质", "蛋白"),
        "fat" to listOf("fat", "脂肪"),
        "carbs" to listOf("carbs", "碳水化合物", "碳水"),
        "fiber" to listOf("fiber", "膳食纤维", "纤维"),
        "sodium" to listOf("sodium", "钠"),
        "gramPerUnit" to listOf("gramperunit", "gpu", "个重", "每份克数"),
        "density" to listOf("density", "密度"),
        "aliases" to listOf("aliases", "alias", "别名")
    )

    private fun num(value: Any?): Double {
        if (value is Number) return value.toDouble()
        val raw = value?.toString()?.replace(",", "") ?: return Double.NaN
        val match = Regex("-?\\d+(\\.\\d+)?").find(raw) ?: return Double.NaN
        return match.value.toDoubleOrNull() ?: Double.NaN
    }

    private fun positive(value: Any?, fallback: Double = 0.0): Double {
        val v = num(value)
        return if (v.isFinite() && v >= 0) v else fallback
    }

    private fun field(obj: JSONObject, key: String): Any? {
        fieldAliases[key]?.forEach { alias -> if (obj.has(alias)) return obj.get(alias) }
        return null
    }

    private fun record(obj: JSONObject): IngredientNutrition? {
        val name = field(obj, "name")?.toString()?.trim().orEmpty()
        if (name.isEmpty()) return null
        val calories = num(field(obj, "calories"))
        if (!calories.isFinite() || calories < 0) return null
        val aliasesArray = obj.optJSONArray("aliases") ?: obj.optJSONArray("别名")
        val aliases = if (aliasesArray != null) {
            (0 until aliasesArray.length()).map { aliasesArray.optString(it).trim() }.filter { it.isNotEmpty() }
        } else {
            // CSV 导出时别名是分号分隔的字符串
            field(obj, "aliases")?.toString().orEmpty()
                .split(';', '；', '、', '/', '|').map { it.trim() }.filter { it.isNotEmpty() }
        }
        return IngredientNutrition(
            name = name,
            calories = calories,
            protein = positive(field(obj, "protein")),
            fat = positive(field(obj, "fat")),
            carbs = positive(field(obj, "carbs")),
            fiber = positive(field(obj, "fiber")),
            sodium = positive(field(obj, "sodium")),
            gramPerUnit = positive(field(obj, "gramPerUnit")),
            density = positive(field(obj, "density"), 1.0).takeIf { it > 0 } ?: 1.0,
            aliases = aliases
        )
    }

    /** 按 CSV 规则切一行：支持双引号包裹、内部 "" 转义、引号内分隔符。 */
    private fun splitCsvLine(line: String, sep: Char): List<String> {
        val out = mutableListOf<String>()
        val cur = StringBuilder()
        var inQuote = false
        var i = 0
        while (i < line.length) {
            val ch = line[i]
            if (inQuote) {
                if (ch == '"') {
                    if (i + 1 < line.length && line[i + 1] == '"') { cur.append('"'); i++ } else inQuote = false
                } else cur.append(ch)
            } else if (ch == '"' && cur.isBlank()) {
                cur.setLength(0); inQuote = true
            } else if (ch == sep) {
                out.add(cur.toString().trim()); cur.setLength(0)
            } else cur.append(ch)
            i++
        }
        out.add(cur.toString().trim())
        return out
    }

    private val csvHeader = listOf("名称", "热量", "蛋白质", "脂肪", "碳水", "膳食纤维", "钠", "个重", "密度", "别名")

    /** 导出为 CSV：可直接在表格软件里编辑，再粘回导入框（同名覆盖）。 */
    fun toCsv(list: List<IngredientNutrition>): String {
        fun cell(v: String): String =
            if (v.any { it == ',' || it == '"' || it == '\n' }) "\"" + v.replace("\"", "\"\"") + "\"" else v
        fun n(v: Double): String = if (v == v.toLong().toDouble()) v.toLong().toString() else v.toString()
        val sb = StringBuilder(csvHeader.joinToString(","))
        list.forEach { r ->
            if (r.name.isBlank()) return@forEach
            sb.append('\n')
            sb.append(
                listOf(
                    cell(r.name), n(r.calories), n(r.protein), n(r.fat), n(r.carbs), n(r.fiber), n(r.sodium),
                    if (r.gramPerUnit > 0) n(r.gramPerUnit) else "", n(if (r.density > 0) r.density else 1.0),
                    cell(r.aliases.joinToString(";"))
                ).joinToString(",")
            )
        }
        return sb.toString()
    }

    fun parse(text: String): Result {
        val raw = text.trim()
        if (raw.isEmpty()) return Result(errors = listOf("内容为空"))
        return try {
            if (raw.startsWith("[") || raw.startsWith("{")) parseJson(raw) else parseTable(raw)
        } catch (e: Exception) {
            Result(errors = listOf(e.message ?: "格式不正确"))
        }
    }

    private fun parseJson(raw: String): Result {
        val items = mutableListOf<IngredientNutrition>()
        val errors = mutableListOf<String>()
        if (raw.startsWith("[")) {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val rec = record(arr.getJSONObject(i))
                if (rec == null) errors.add("第 ${i + 1} 条缺少名称或热量") else items.add(rec)
            }
        } else {
            val obj = JSONObject(raw)
            val keys = obj.keys()
            var i = 0
            while (keys.hasNext()) {
                val key = keys.next()
                val value = obj.get(key)
                val nested = if (value is JSONObject) {
                    if (!value.has("name")) value.put("name", key)
                    value
                } else {
                    JSONObject().put("name", key)
                }
                val rec = record(nested)
                if (rec == null) errors.add("第 ${i + 1} 条缺少名称或热量") else items.add(rec)
                i++
            }
        }
        return Result(items, errors)
    }

    private fun parseTable(raw: String): Result {
        val lines = raw.lines().filter { it.isNotBlank() && !it.trim().startsWith("#") }
        if (lines.isEmpty()) return Result(errors = listOf("内容为空"))
        val sep = if (raw.contains('\t')) '\t' else ','
        val rows = lines.map { line -> splitCsvLine(line, sep) }
        var headers: Map<String, Int>? = null
        var start = 0
        val first = rows[0]
        if (first.size > 1 && first[0].lowercase() in fieldAliases.getValue("name")) {
            headers = mutableMapOf()
            first.forEachIndexed { idx, h ->
                val key = fieldAliases.entries.firstOrNull { it.value.contains(h.lowercase()) }?.key
                if (key != null && !headers!!.containsKey(key)) headers!![key] = idx
            }
            start = 1
        }
        val items = mutableListOf<IngredientNutrition>()
        val errors = mutableListOf<String>()
        for (i in start until rows.size) {
            val row = rows[i]
            fun get(field: String, defaultIndex: Int): String? {
                val idx = headers?.get(field) ?: defaultIndex
                return row.getOrNull(idx)
            }
            val obj = JSONObject()
            obj.put("name", get("name", 0).orEmpty())
            obj.put("calories", get("calories", 1).orEmpty())
            obj.put("protein", get("protein", 2).orEmpty())
            obj.put("fat", get("fat", 3).orEmpty())
            obj.put("carbs", get("carbs", 4).orEmpty())
            obj.put("fiber", get("fiber", 5).orEmpty())
            obj.put("sodium", get("sodium", 6).orEmpty())
            obj.put("gramPerUnit", get("gramPerUnit", 7).orEmpty())
            obj.put("density", get("density", 8).orEmpty())
            obj.put("aliases", get("aliases", 9).orEmpty())
            val rec = record(obj)
            if (rec == null) errors.add("第 ${i + 1} 行无法解析") else items.add(rec)
        }
        return Result(items, errors)
    }
}
