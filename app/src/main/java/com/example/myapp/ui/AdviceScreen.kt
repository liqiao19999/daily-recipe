package com.example.myapp.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.myapp.data.DayPlan
import com.example.myapp.data.DishCategory
import com.example.myapp.data.MealRepository
import com.example.myapp.data.MealType
import com.example.myapp.data.Nutrition

/** 饮食建议页 */
@Composable
fun AdviceScreen(
    repo: MealRepository,
    date: String,
    calorieTarget: Double,
    modifier: Modifier = Modifier
) {
    val catalog = repo.dishCatalog()
    val plan = repo.getDay(date)
    val nutrition = plan.totalNutrition(catalog)

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Text(
                "饮食建议 · ${MealRepository.format(date)}",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }

        if (plan.isEmpty) {
            item {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(32.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("💡", style = MaterialTheme.typography.displaySmall)
                        Text("还没有可分析的记录", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "添加菜品后，这里会给出针对性的饮食建议",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        } else {
            item {
                Text(
                    "以下建议依据《中国居民膳食指南》通用原则及你设定的热量目标生成，仅供参考。",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            val adviceList = buildAdvice(plan, nutrition, catalog, calorieTarget)
            items(adviceList) { advice ->
                AdviceCard(advice)
            }
            item {
                Text(
                    "⚠️ 本工具营养数据为估算值，不构成医疗建议。特殊人群（如糖尿病、肾病、孕产妇）请咨询专业营养师。",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.error,
                    modifier = Modifier.padding(vertical = 8.dp)
                )
            }
        }
        item { Spacer(Modifier.height(80.dp)) }
    }
}

data class Advice(
    val level: AdviceLevel,
    val title: String,
    val detail: String
)

enum class AdviceLevel(val emoji: String, val label: String, val color: Color) {
    GOOD("✅", "良好", Color(0xFF2E7D32)),
    TIP("💡", "建议", Color(0xFFF9A825)),
    WARN("⚠️", "注意", Color(0xFFE53935))
}

/** 规则化建议引擎 */
private fun buildAdvice(
    plan: DayPlan,
    nutrition: Nutrition,
    catalog: Map<String, com.example.myapp.data.Dish>,
    calorieTarget: Double
): List<Advice> {
    val result = mutableListOf<Advice>()
    val target = calorieTarget.takeIf { it > 0 } ?: 2000.0

    // 1. 热量（相对个人目标）
    val cal = nutrition.calories
    when {
        cal < target * 0.6 -> result.add(
            Advice(AdviceLevel.WARN, "热量摄入偏低",
                "当日 ${cal.toInt()} kcal，仅为目标的 ${(cal / target * 100).toInt()}%。建议适当增加主食或优质蛋白，避免过度节食。")
        )
        cal < target * 0.9 -> result.add(
            Advice(AdviceLevel.TIP, "热量略低",
                "当日 ${cal.toInt()} kcal，约为目标的 ${(cal / target * 100).toInt()}%。若活动量较大，可加一份主食或坚果补充能量。")
        )
        cal <= target * 1.1 -> result.add(
            Advice(AdviceLevel.GOOD, "热量适中",
                "当日 ${cal.toInt()} kcal，接近你设定的目标 ${target.toInt()} kcal，保持得不错。")
        )
        else -> result.add(
            Advice(AdviceLevel.WARN, "热量摄入偏高",
                "当日 ${cal.toInt()} kcal，超出目标 ${(cal - target).toInt()} kcal。可减少高油高糖菜品或适当增加运动量。")
        )
    }

    // 2. 蛋白质
    if (nutrition.protein < 45) {
        result.add(
            Advice(AdviceLevel.TIP, "蛋白质不足",
                "蛋白质 ${nutrition.protein.toInt()} g，低于推荐（约 60 g）。建议增加鱼、蛋、瘦肉、豆制品。")
        )
    } else {
        result.add(
            Advice(AdviceLevel.GOOD, "蛋白质充足",
                "蛋白质 ${nutrition.protein.toInt()} g，满足日常所需，有助于维持肌肉与免疫力。")
        )
    }

    // 3. 脂肪供能比
    val totalEnergy = nutrition.protein * 4 + nutrition.fat * 9 + nutrition.carbs * 4
    if (totalEnergy > 0) {
        val fatRatio = (nutrition.fat * 9 / totalEnergy) * 100
        when {
            fatRatio > 35 -> result.add(
                Advice(AdviceLevel.WARN, "脂肪供能偏高",
                    "脂肪供能占 ${fatRatio.toInt()}%，超过推荐的 20–30%。建议减少油炸、肥肉，多用蒸煮炖。")
            )
            fatRatio < 15 -> result.add(
                Advice(AdviceLevel.TIP, "脂肪供能偏低",
                    "脂肪供能占 ${fatRatio.toInt()}%，略低于推荐。适量优质脂肪（如坚果、橄榄油）有助脂溶性维生素吸收。")
            )
            else -> result.add(
                Advice(AdviceLevel.GOOD, "脂肪比例合理",
                    "脂肪供能占 ${fatRatio.toInt()}%，处于推荐的 20–30% 区间。")
            )
        }
    }

    // 4. 蔬菜与膳食纤维
    val veggieCount = plan.entries.count { entry ->
        catalog[entry.dishId]?.category == DishCategory.VEGETABLE
    }
    when {
        veggieCount == 0 -> result.add(
            Advice(AdviceLevel.TIP, "今日缺少蔬菜",
                "没有安排素菜。建议每天摄入 300–500 g 蔬菜，深色蔬菜占一半以上。")
        )
        veggieCount == 1 -> result.add(
            Advice(AdviceLevel.TIP, "蔬菜种类偏少",
                "只有 1 道素菜，建议增加至 2 道以上，并注意深色蔬菜（如西兰花、菠菜）的搭配。")
        )
        else -> result.add(
            Advice(AdviceLevel.GOOD, "蔬菜搭配不错",
                "安排了 $veggieCount 道素菜，符合多样搭配的原则。")
        )
    }

    if (nutrition.fiber < 15 && nutrition.calories > 0) {
        result.add(
            Advice(AdviceLevel.TIP, "膳食纤维不足",
                "膳食纤维 ${nutrition.fiber.toInt()} g，建议增至 25 g 左右。可多选粗粮、豆类和高纤维蔬菜。")
        )
    }

    // 5. 钠（盐）
    if (nutrition.sodium > 2000) {
        result.add(
            Advice(AdviceLevel.WARN, "钠摄入偏高",
                "估算钠 ${nutrition.sodium.toInt()} mg，偏高。建议少放盐和酱油，少吃腌制、加工食品。")
        )
    }

    // 6. 饮食多样性
    val categories = plan.entries.mapNotNull { catalog[it.dishId]?.category }.toSet()
    if (categories.size <= 1 && plan.entries.size >= 2) {
        result.add(
            Advice(AdviceLevel.TIP, "食物种类单一",
                "今天菜品集中在单一类别。建议主食、荤菜、素菜、汤羹合理搭配，营养更均衡。")
        )
    } else if (categories.size >= 3) {
        result.add(
            Advice(AdviceLevel.GOOD, "搭配较为均衡",
                "涵盖了 ${categories.size} 类食物，种类丰富，继续保持。")
        )
    }

    // 7. 主食
    val hasStaple = categories.contains(DishCategory.STAPLE)
    if (!hasStaple && nutrition.calories < target * 0.8) {
        result.add(
            Advice(AdviceLevel.TIP, "缺少主食",
                "未安排米饭、面食等主食。主食是碳水主要来源，有助于提供稳定能量。")
        )
    }

    // 8. 三餐均衡（新增）
    val mealCount = plan.byMeal().size
    when {
        mealCount <= 1 && plan.entries.size >= 2 -> result.add(
            Advice(AdviceLevel.TIP, "餐次过于集中",
                "所有菜品都安排在同一餐。建议把菜品分散到早/午/晚，避免单餐摄入过多。")
        )
        mealCount >= 3 -> result.add(
            Advice(AdviceLevel.GOOD, "三餐规律",
                "覆盖了 $mealCount 个餐次，进食节奏较规律，有利于血糖稳定。")
        )
    }
    val breakfastKcal = plan.nutritionOf(MealType.BREAKFAST, catalog).calories
    if (plan.entries.any { it.mealType == MealType.BREAKFAST } && breakfastKcal < target * 0.15) {
        result.add(
            Advice(AdviceLevel.TIP, "早餐偏少",
                "早餐仅 ${breakfastKcal.toInt()} kcal。建议早餐占全天 25-30%，可加主食、蛋或牛奶。")
        )
    }

    return result
}

@Composable
private fun AdviceCard(advice: Advice) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Row(modifier = Modifier.padding(14.dp)) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .padding(top = 2.dp),
                contentAlignment = Alignment.CenterStart
            ) {
                Text(advice.level.emoji, style = MaterialTheme.typography.headlineSmall)
            }
            Spacer(Modifier.width(8.dp))
            Column {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        advice.title,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = advice.level.color
                    )
                }
                Spacer(Modifier.height(4.dp))
                Text(
                    advice.detail,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
