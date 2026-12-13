package com.example.myapp.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.myapp.data.MealRepository
import com.example.myapp.data.MealType
import com.example.myapp.data.Nutrition
import java.time.LocalDate
import java.time.format.DateTimeFormatter

/** 营养统计页 */
@Composable
fun NutritionScreen(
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
                "营养统计 · ${MealRepository.format(date)}",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }

        if (plan.isEmpty) {
            item {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(32.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("📊", style = MaterialTheme.typography.displaySmall)
                        Text("这一天还没有记录", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "先在「食谱」页添加菜品，再来查看统计",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        } else {
            item { CalorieHero(nutrition, calorieTarget) }

            item { MealDistribution(plan, catalog, calorieTarget) }

            item { MacroChart(nutrition) }

            item { NutrientBars(nutrition, calorieTarget) }

            item { WeekTrend(repo, date, calorieTarget) }
        }

        item { Spacer(Modifier.height(80.dp)) }
    }
}

@Composable
private fun CalorieHero(nutrition: Nutrition, target: Double) {
    val ratio = if (target > 0) nutrition.calories / target else 0.0
    val cardColor = if (ratio > 1.15) Color(0xFFC62828) else MaterialTheme.colorScheme.primary
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = cardColor)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                "当日总热量",
                style = MaterialTheme.typography.labelLarge,
                color = Color.White.copy(alpha = 0.85f)
            )
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.Center) {
                Text(
                    "${nutrition.calories.toInt()}",
                    style = MaterialTheme.typography.displayLarge,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Spacer(Modifier.width(6.dp))
                Text(
                    "kcal",
                    style = MaterialTheme.typography.titleMedium,
                    color = Color.White.copy(alpha = 0.85f),
                    modifier = Modifier.padding(bottom = 12.dp)
                )
            }
            Text(
                "目标 ${target.toInt()} kcal · 已完成 ${(ratio * 100).toInt()}%",
                style = MaterialTheme.typography.labelMedium,
                color = Color.White.copy(alpha = 0.9f)
            )
            Spacer(Modifier.height(10.dp))
            LinearProgressIndicator(
                progress = { ratio.toFloat().coerceIn(0f, 1f) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp),
                color = Color.White,
                trackColor = Color.White.copy(alpha = 0.3f)
            )
        }
    }
}

/** 三餐热量分布 */
@Composable
private fun MealDistribution(
    plan: com.example.myapp.data.DayPlan,
    catalog: Map<String, com.example.myapp.data.Dish>,
    target: Double
) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("三餐热量分布", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(6.dp))
            Text(
                "合理比例参考：早餐 25-30% · 午餐 30-40% · 晚餐 25-35%",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(Modifier.height(14.dp))
            val total = plan.totalNutrition(catalog).calories
            MealType.entries.forEach { meal ->
                val kcal = plan.nutritionOf(meal, catalog).calories
                val pct = if (total > 0) (kcal / total * 100).toInt() else 0
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("${meal.emoji} ${meal.label}", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        "$pct% · ${kcal.toInt()} kcal",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium
                    )
                }
                Spacer(Modifier.height(4.dp))
                LinearProgressIndicator(
                    progress = { (pct / 100f).coerceIn(0f, 1f) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(7.dp),
                    color = when (meal) {
                        MealType.BREAKFAST -> Color(0xFFFFB74D)
                        MealType.LUNCH -> MaterialTheme.colorScheme.primary
                        MealType.DINNER -> Color(0xFF42A5F5)
                        MealType.SNACK -> Color(0xFFAB47BC)
                    },
                    trackColor = MaterialTheme.colorScheme.surfaceVariant
                )
                Spacer(Modifier.height(9.dp))
            }
        }
    }
}

/** 三大营养素供能占比环形图 */
@Composable
private fun MacroChart(nutrition: Nutrition) {
    val (proteinPct, fatPct, carbPct) = nutrition.macroPercent()
    val proteinColor = Color(0xFF42A5F5)
    val fatColor = Color(0xFFFFA726)
    val carbColor = Color(0xFF66BB6A)
    val totalEnergy = (nutrition.protein * 4 + nutrition.fat * 9 + nutrition.carbs * 4).toInt()

    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("三大营养素供能占比", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(modifier = Modifier.size(150.dp)) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val strokeWidth = 34.dp.toPx()
                        val radius = (size.minDimension - strokeWidth) / 2
                        val center = Offset(size.width / 2, size.height / 2)
                        val segments = listOf(
                            proteinPct to proteinColor,
                            fatPct to fatColor,
                            carbPct to carbColor
                        )
                        if (totalEnergy <= 0) {
                            drawCircle(
                                color = Color.LightGray,
                                radius = radius,
                                center = center,
                                style = Stroke(width = strokeWidth)
                            )
                        } else {
                            var startAngle = -90f
                            segments.forEach { (pct, color) ->
                                val sweep = pct / 100f * 360f
                                if (sweep > 0f) {
                                    drawArc(
                                        color = color,
                                        startAngle = startAngle,
                                        sweepAngle = sweep,
                                        useCenter = false,
                                        topLeft = Offset(center.x - radius, center.y - radius),
                                        size = Size(radius * 2, radius * 2),
                                        style = Stroke(width = strokeWidth)
                                    )
                                    startAngle += sweep
                                }
                            }
                        }
                    }
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text("供能", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("$totalEnergy", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text("kcal", style = MaterialTheme.typography.labelSmall)
                    }
                }
                Spacer(Modifier.width(20.dp))
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    MacroLegend("蛋白质", proteinPct, proteinColor)
                    MacroLegend("脂肪", fatPct, fatColor)
                    MacroLegend("碳水", carbPct, carbColor)
                }
            }
            Spacer(Modifier.height(10.dp))
            Text(
                "推荐区间：蛋白质 10-20% · 脂肪 20-30% · 碳水 50-65%",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

@Composable
private fun MacroLegend(name: String, percent: Int, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(12.dp)
                .background(color)
        )
        Spacer(Modifier.width(8.dp))
        Text(name, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.width(80.dp))
        Text(
            "$percent%",
            style = MaterialTheme.typography.bodyMedium,
            fontWeight = FontWeight.Bold,
            color = color
        )
    }
}

/** 各营养素相对推荐量的进度条 */
@Composable
private fun NutrientBars(nutrition: Nutrition, calorieTarget: Double) {
    val targets = listOf(
        NutrientTarget("热量 (kcal)", nutrition.calories, calorieTarget),
        NutrientTarget("蛋白质 (g)", nutrition.protein, 60.0),
        NutrientTarget("脂肪 (g)", nutrition.fat, 60.0),
        NutrientTarget("碳水 (g)", nutrition.carbs, 275.0),
        NutrientTarget("膳食纤维 (g)", nutrition.fiber, 25.0)
    )

    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("摄入量 vs 每日推荐", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))
            targets.forEach { target ->
                val ratio = (target.value / target.target).coerceAtMost(1.5).toFloat()
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(target.name, style = MaterialTheme.typography.bodySmall)
                    Text(
                        "${target.value.toInt()} / ${target.target.toInt()}",
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.Medium
                    )
                }
                Spacer(Modifier.height(4.dp))
                LinearProgressIndicator(
                    progress = { (ratio / 1.5f).coerceIn(0f, 1f) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(8.dp),
                    color = if (ratio > 1.1f) Color(0xFFE53935) else MaterialTheme.colorScheme.primary,
                    trackColor = MaterialTheme.colorScheme.surfaceVariant
                )
                Spacer(Modifier.height(10.dp))
            }
            Text(
                "进度条满格 = 推荐量的 150%；红色表示超出推荐",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

data class NutrientTarget(val name: String, val value: Double, val target: Double)

/** 近 7 天热量趋势 */
@Composable
private fun WeekTrend(repo: MealRepository, endDate: String, calorieTarget: Double) {
    val end = LocalDate.parse(endDate)
    val days = (6 downTo 0).map { offset ->
        val d = end.minusDays(offset.toLong())
        val dateStr = d.format(DateTimeFormatter.ISO_LOCAL_DATE)
        val cal = repo.getDay(dateStr).totalNutrition(repo.dishCatalog()).calories
        dateStr to cal
    }
    val maxCal = maxOf(days.maxOf { it.second }, calorieTarget).coerceAtLeast(1.0)

    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("近 7 天热量趋势", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(6.dp))
            Text(
                "虚线为目标 ${calorieTarget.toInt()} kcal",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(Modifier.height(16.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(160.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.Bottom
            ) {
                days.forEach { (dateStr, cal) ->
                    val d = LocalDate.parse(dateStr)
                    val isEnd = dateStr == endDate
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Bottom,
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            if (cal > 0) cal.toInt().toString() else "",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(Modifier.height(4.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(0.6f)
                                .height(((cal / maxCal) * 110).dp.coerceAtLeast(2.dp))
                                .background(
                                    if (isEnd) MaterialTheme.colorScheme.primary
                                    else MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)
                                )
                        )
                        Spacer(Modifier.height(6.dp))
                        Text(
                            "${d.dayOfMonth}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (isEnd) FontWeight.Bold else FontWeight.Normal
                        )
                    }
                }
            }
        }
    }
}
