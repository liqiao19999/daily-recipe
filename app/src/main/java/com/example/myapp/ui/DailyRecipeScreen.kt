package com.example.myapp.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.myapp.data.AggregatedIngredient
import com.example.myapp.data.Dish
import com.example.myapp.data.DishCategory
import com.example.myapp.data.Ingredient
import com.example.myapp.data.IngredientType
import com.example.myapp.data.MealEntry
import com.example.myapp.data.MealRepository
import com.example.myapp.data.MealType
import com.example.myapp.data.Nutrition
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/** 每日食谱主页 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DailyRecipeScreen(
    repo: MealRepository,
    date: String,
    onDateChange: (String) -> Unit,
    snackbarHostState: SnackbarHostState,
    modifier: Modifier = Modifier
) {
    var showAddSheet by remember { mutableStateOf(false) }
    var showClearDayConfirm by remember { mutableStateOf(false) }
    var refreshTick by remember { mutableIntStateOf(0) }
    val plan = remember(date, refreshTick) { repo.getDay(date) }
    val catalog = remember(refreshTick) { repo.dishCatalog() }
    val scope = rememberCoroutineScope()
    val clipboard = LocalClipboardManager.current

    fun refresh() { refreshTick++ }

    Scaffold(
        modifier = modifier,
        floatingActionButton = {
            FloatingActionButton(onClick = { showAddSheet = true }) {
                Icon(Icons.Filled.Add, contentDescription = "添加菜品")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item { Spacer(Modifier.height(4.dp)) }

            item {
                DateBar(
                    date = date,
                    onPrev = {
                        val d = LocalDate.parse(date).minusDays(1)
                        onDateChange(d.format(DateTimeFormatter.ISO_LOCAL_DATE))
                    },
                    onNext = {
                        val d = LocalDate.parse(date).plusDays(1)
                        onDateChange(d.format(DateTimeFormatter.ISO_LOCAL_DATE))
                    },
                    onPick = { onDateChange(it) }
                )
            }

            if (plan.isEmpty) {
                item {
                    EmptyCard(
                        onAdd = { showAddSheet = true },
                        onQuickFill = {
                            repo.addDish(date, "xiaomi zhou", 1.0, MealType.BREAKFAST)
                            repo.addDish(date, "hongshaorou", 1.0, MealType.LUNCH)
                            repo.addDish(date, "xihualan", 1.0, MealType.LUNCH)
                            repo.addDish(date, "mifan", 1.0, MealType.LUNCH)
                            repo.addDish(date, "donggu paigu tang", 1.0, MealType.DINNER)
                            refresh()
                            scope.launch { snackbarHostState.showSnackbar("已填充一日示例食谱") }
                        }
                    )
                }
            } else {
                plan.byMeal().forEach { (meal, entries) ->
                    item {
                        MealSectionHeader(
                            meal = meal,
                            count = entries.size,
                            kcal = entries.fold(0.0) { acc, e ->
                                acc + (catalog[e.dishId]?.nutrition?.calories ?: 0.0) * e.servings
                            }
                        )
                    }
                    items(entries, key = { "${it.dishId}_${it.mealType.name}" }) { entry ->
                        val dish = catalog[entry.dishId]
                        if (dish != null) {
                            DishCard(
                                dish = dish,
                                entry = entry,
                                allMeals = MealType.entries,
                                onServingsChange = { new ->
                                    if (new <= 0.0) {
                                        repo.removeDish(date, entry.dishId, entry.mealType); refresh()
                                    } else {
                                        repo.setServings(date, entry.dishId, new, entry.mealType); refresh()
                                    }
                                },
                                onMove = { to -> repo.moveDish(date, entry.dishId, entry.mealType, to); refresh() },
                                onRemove = {
                                    repo.removeDish(date, entry.dishId, entry.mealType); refresh()
                                    scope.launch { snackbarHostState.showSnackbar("已移除 ${dish.name}") }
                                }
                            )
                        }
                    }
                }

                item {
                    val aggregated = plan.aggregatedIngredients(catalog)
                    val text = buildShoppingText(aggregated)
                    IngredientSummary(
                        aggregated = aggregated,
                        onCopy = {
                            clipboard.setText(AnnotatedString(text))
                            scope.launch { snackbarHostState.showSnackbar("采购清单已复制") }
                        },
                        onClear = { showClearDayConfirm = true }
                    )
                }
            }

            item { Spacer(Modifier.height(80.dp)) }
        }
    }

    if (showClearDayConfirm) {
        AlertDialog(
            onDismissRequest = { showClearDayConfirm = false },
            title = { Text("清空当天食谱？") },
            text = { Text("将清空这一天的全部菜品记录，此操作不可撤销。") },
            confirmButton = {
                TextButton(onClick = {
                    showClearDayConfirm = false
                    repo.clearDay(date); refresh()
                    scope.launch { snackbarHostState.showSnackbar("已清空当天食谱") }
                }) { Text("确认清空", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = {
                TextButton(onClick = { showClearDayConfirm = false }) { Text("取消") }
            }
        )
    }

    if (showAddSheet) {
        AddDishSheet(
            key = refreshTick,
            onDismiss = { showAddSheet = false },
            repo = repo,
            existingKeys = plan.entries.map { "${it.dishId}_${it.mealType.name}" },
            onAdd = { dish, servings, meal ->
                repo.addDish(date, dish.id, servings, meal)
                refresh()
                showAddSheet = false
                scope.launch { snackbarHostState.showSnackbar("已添加 ${dish.name} 到${meal.label}") }
            },
            onCustomSaved = {
                refresh()
                scope.launch { snackbarHostState.showSnackbar("自定义菜品已保存") }
            }
        )
    }
}

/** 把汇总清单拼成可复制的纯文本 */
private fun buildShoppingText(items: List<AggregatedIngredient>): String {
    if (items.isEmpty()) return ""
    val sb = StringBuilder("【每日食谱 · 采购清单】\n")
    val mains = items.filter { it.type == IngredientType.MAIN }
    val seasonings = items.filter { it.type == IngredientType.SEASONING }
    sb.append("— 主料 —\n")
    mains.forEach { sb.append("· ${it.name}  ${it.amountText}\n") }
    if (seasonings.isNotEmpty()) {
        sb.append("— 调料 —\n")
        seasonings.forEach { sb.append("· ${it.name}  ${it.amountText}\n") }
    }
    return sb.toString()
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DateBar(
    date: String,
    onPrev: () -> Unit,
    onNext: () -> Unit,
    onPick: (String) -> Unit
) {
    var showPicker by remember { mutableStateOf(false) }
    val isToday = date == MealRepository.today()

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        IconButton(onClick = onPrev) {
            Icon(Icons.Filled.ChevronLeft, contentDescription = "前一天")
        }
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .weight(1f)
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.secondaryContainer)
                .clickable { showPicker = true }
                .padding(vertical = 10.dp)
        ) {
            Text(
                text = MealRepository.format(date),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSecondaryContainer
            )
            Text(
                text = if (isToday) "今天 · 点击选择日期" else "点击选择日期",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSecondaryContainer.copy(alpha = 0.7f)
            )
        }
        IconButton(onClick = onNext) {
            Icon(Icons.Filled.ChevronRight, contentDescription = "后一天")
        }
    }

    if (showPicker) {
        val state = rememberDatePickerState(
            initialSelectedDateMillis = LocalDate.parse(date)
                .atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        )
        DatePickerDialog(
            onDismissRequest = { showPicker = false },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let { millis ->
                        val d = Instant.ofEpochMilli(millis).atZone(ZoneId.systemDefault()).toLocalDate()
                        onPick(d.format(DateTimeFormatter.ISO_LOCAL_DATE))
                    }
                    showPicker = false
                }) { Text("确定") }
            },
            dismissButton = { TextButton(onClick = { showPicker = false }) { Text("取消") } }
        ) {
            DatePicker(state = state)
        }
    }
}

@Composable
private fun EmptyCard(onAdd: () -> Unit, onQuickFill: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text("🍽️", style = MaterialTheme.typography.displaySmall)
            Text("这一天还没有安排食谱", style = MaterialTheme.typography.titleMedium)
            Text(
                "点右下角 + 添加今天要吃的菜",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Button(onClick = onAdd) { Text("添加第一道菜") }
            TextButton(onClick = onQuickFill) { Text("一键填充一日示例") }
        }
    }
}

@Composable
private fun MealSectionHeader(meal: MealType, count: Int, kcal: Double) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            "${meal.emoji} ${meal.label}",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
        Spacer(Modifier.width(8.dp))
        Surface(shape = RoundedCornerShape(8.dp), color = MaterialTheme.colorScheme.secondaryContainer) {
            Text(
                "$count 道",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSecondaryContainer,
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
            )
        }
        Spacer(Modifier.weight(1f))
        Text(
            "${kcal.toInt()} kcal",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.primary,
            fontWeight = FontWeight.Medium
        )
    }
}

@Composable
private fun DishCard(
    dish: Dish,
    entry: MealEntry,
    allMeals: List<MealType>,
    onServingsChange: (Double) -> Unit,
    onMove: (MealType) -> Unit,
    onRemove: () -> Unit
) {
    var showMealPicker by remember { mutableStateOf(false) }
    var showRemoveConfirm by remember { mutableStateOf(false) }
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(dish.category.emoji, style = MaterialTheme.typography.titleLarge)
                Spacer(Modifier.width(8.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        dish.name,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        "${dish.category.label} · 每份 ${dish.nutrition.calories.toInt()} kcal" +
                            if (dish.custom) " · 自定义" else "",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                IconButton(onClick = { showRemoveConfirm = true }, modifier = Modifier.size(36.dp)) {
                    Icon(
                        Icons.Filled.Delete,
                        contentDescription = "移除",
                        modifier = Modifier.size(18.dp),
                        tint = MaterialTheme.colorScheme.error
                    )
                }
            }
            if (dish.tags.isNotEmpty()) {
                Spacer(Modifier.height(5.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    dish.tags.forEach { tag ->
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = MaterialTheme.colorScheme.tertiaryContainer
                        ) {
                            Text(
                                tag,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onTertiaryContainer,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("份数", style = MaterialTheme.typography.bodySmall)
                Spacer(Modifier.width(8.dp))
                IconButton(
                    onClick = {
                        if (entry.servings - 0.5 <= 0.0) showRemoveConfirm = true
                        else onServingsChange(entry.servings - 0.5)
                    },
                    modifier = Modifier.size(32.dp)
                ) {
                    Text("−", style = MaterialTheme.typography.titleLarge)
                }
                Text(
                    if (entry.servings % 1.0 == 0.0) "${entry.servings.toInt()}" else "${entry.servings}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.width(36.dp),
                    textAlign = TextAlign.Center
                )
                IconButton(
                    onClick = { onServingsChange(entry.servings + 0.5) },
                    modifier = Modifier.size(32.dp)
                ) {
                    Text("+", style = MaterialTheme.typography.titleLarge)
                }
                Spacer(Modifier.weight(1f))
                Text(
                    "${(dish.nutrition.calories * entry.servings).toInt()} kcal",
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Bold
                )
                TextButton(onClick = { showMealPicker = !showMealPicker }) {
                    Text("移餐次", style = MaterialTheme.typography.labelMedium)
                }
            }
            if (showMealPicker) {
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    allMeals.filter { it != entry.mealType }.forEach { target ->
                        FilterChip(
                            selected = false,
                            onClick = { onMove(target); showMealPicker = false },
                            label = { Text("${target.emoji}${target.label}") }
                        )
                    }
                }
            }
        }
    }
    if (showRemoveConfirm) {
        AlertDialog(
            onDismissRequest = { showRemoveConfirm = false },
            title = { Text("移除菜品？") },
            text = { Text("将从「${entry.mealType.label}」中移除「${dish.name}」，此操作不可撤销。") },
            confirmButton = {
                TextButton(onClick = {
                    showRemoveConfirm = false
                    onRemove()
                }) { Text("确认移除", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = {
                TextButton(onClick = { showRemoveConfirm = false }) { Text("取消") }
            }
        )
    }
}

@Composable
private fun IngredientSummary(
    aggregated: List<AggregatedIngredient>,
    onCopy: () -> Unit,
    onClear: () -> Unit
) {
    val mains = aggregated.filter { it.type == IngredientType.MAIN }
    val seasonings = aggregated.filter { it.type == IngredientType.SEASONING }

    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.4f)
        )
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        "🛒 需要采购的食材与调料",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        "已根据份数自动汇总用量",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                IconButton(onClick = onCopy) {
                    Icon(Icons.Filled.ContentCopy, contentDescription = "复制清单")
                }
            }
            Spacer(Modifier.height(12.dp))

            Text("主料", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(4.dp))
            mains.forEach { IngredientRow(it) }

            if (seasonings.isNotEmpty()) {
                Spacer(Modifier.height(12.dp))
                Text("调料", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(4.dp))
                seasonings.forEach { IngredientRow(it) }
            }

            Spacer(Modifier.height(12.dp))
            TextButton(onClick = onClear) {
                Text("清空当天食谱", color = MaterialTheme.colorScheme.error)
            }
        }
    }
}

@Composable
private fun IngredientRow(item: AggregatedIngredient) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text("· ${item.name}", style = MaterialTheme.typography.bodyMedium)
        Text(
            item.amountText,
            style = MaterialTheme.typography.bodyMedium,
            fontWeight = FontWeight.Medium,
            color = MaterialTheme.colorScheme.primary
        )
    }
}

/** 添加菜品底部弹窗：搜索 + 分类 + 餐次 + 自定义菜 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AddDishSheet(
    key: Int,
    onDismiss: () -> Unit,
    repo: MealRepository,
    existingKeys: List<String>,
    onAdd: (Dish, Double, MealType) -> Unit,
    onCustomSaved: () -> Unit
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var selectedCategory by remember { mutableStateOf<DishCategory?>(null) }
    var selectedCuisine by remember { mutableStateOf<String?>(null) }
    var selectedDish by remember { mutableStateOf<Dish?>(null) }
    var servings by remember { mutableStateOf(1.0) }
    var selectedMeal by remember { mutableStateOf(MealType.suggestCurrent()) }
    var query by remember { mutableStateOf("") }
    var showCustomForm by remember { mutableStateOf(false) }

    val catalog = remember(key) { repo.dishCatalog().values.toList() }

    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .padding(bottom = 24.dp)
        ) {
            Text("添加菜品", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))

            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                label = { Text("搜索菜名、食材或标签") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(12.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MealType.entries.forEach { meal ->
                    FilterChip(
                        selected = selectedMeal == meal,
                        onClick = { selectedMeal = meal },
                        label = { Text("${meal.emoji}${meal.label}") }
                    )
                }
            }
            Spacer(Modifier.height(12.dp))

            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = selectedCategory == null,
                    onClick = { selectedCategory = null; selectedDish = null },
                    label = { Text("全部") }
                )
                DishCategory.entries.filter { it != DishCategory.OTHER }.forEach { cat ->
                    FilterChip(
                        selected = selectedCategory == cat,
                        onClick = { selectedCategory = cat; selectedDish = null },
                        label = { Text("${cat.emoji} ${cat.label}") }
                    )
                }
            }
            Spacer(Modifier.height(8.dp))

            val cuisineTags = listOf(
                "家常", "川菜", "粤菜", "鲁菜", "苏菜", "浙菜", "闽菜", "湘菜", "徽菜",
                "早餐", "面食", "小吃", "凉菜"
            )
            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = selectedCuisine == null,
                    onClick = { selectedCuisine = null; selectedDish = null },
                    label = { Text("全部菜系") }
                )
                cuisineTags.forEach { tag ->
                    FilterChip(
                        selected = selectedCuisine == tag,
                        onClick = { selectedCuisine = tag; selectedDish = null },
                        label = { Text(tag) }
                    )
                }
            }
            Spacer(Modifier.height(12.dp))

            val dishes = catalog.filter { dish ->
                (selectedCategory == null || dish.category == selectedCategory) &&
                    (selectedCuisine == null || selectedCuisine!! in dish.tags) &&
                    (query.isBlank() ||
                        (dish.name + " " + dish.tags.joinToString(" ") + " " +
                            dish.ingredients.joinToString(" ") { it.name })
                            .contains(query.trim(), ignoreCase = true))
            }
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(220.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                items(dishes, key = { it.id }) { dish ->
                    val alreadyAdded = "${dish.id}_${selectedMeal.name}" in existingKeys
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { selectedDish = dish },
                        colors = CardDefaults.cardColors(
                            containerColor = if (selectedDish?.id == dish.id)
                                MaterialTheme.colorScheme.primaryContainer
                            else MaterialTheme.colorScheme.surface
                        )
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(dish.category.emoji, style = MaterialTheme.typography.titleLarge)
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(dish.name, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Medium)
                                val sub = "${dish.nutrition.calories.toInt()} kcal/份" +
                                    (if (dish.custom) " · 自定义" else "") +
                                    (if (alreadyAdded) " · 已在本餐" else "")
                                Text(
                                    sub,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("份数", style = MaterialTheme.typography.bodyMedium)
                Spacer(Modifier.width(8.dp))
                IconButton(onClick = { servings = (servings - 0.5).coerceAtLeast(0.5) }) {
                    Text("−", style = MaterialTheme.typography.titleLarge)
                }
                Text(
                    if (servings % 1.0 == 0.0) "${servings.toInt()}" else "$servings",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.width(36.dp),
                    textAlign = TextAlign.Center
                )
                IconButton(onClick = { servings = (servings + 0.5).coerceAtMost(10.0) }) {
                    Text("+", style = MaterialTheme.typography.titleLarge)
                }
                Spacer(Modifier.weight(1f))
                TextButton(onClick = { showCustomForm = true }) { Text("＋新菜") }
                Button(
                    onClick = { selectedDish?.let { onAdd(it, servings, selectedMeal) } },
                    enabled = selectedDish != null
                ) {
                    Text("添加")
                }
            }
        }
    }

    if (showCustomForm) {
        CustomDishDialog(
            onDismiss = { showCustomForm = false },
            onSave = { dish ->
                repo.saveCustomDish(dish)
                showCustomForm = false
                onCustomSaved()
            }
        )
    }
}

/** 新建自定义菜品弹窗 */
@Composable
private fun CustomDishDialog(
    onDismiss: () -> Unit,
    onSave: (Dish) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var category by remember { mutableStateOf(DishCategory.OTHER) }
    var calories by remember { mutableStateOf("") }
    var protein by remember { mutableStateOf("") }
    var fat by remember { mutableStateOf("") }
    var carbs by remember { mutableStateOf("") }
    var fiber by remember { mutableStateOf("") }
    var sodium by remember { mutableStateOf("") }
    var ingredientText by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("新增自定义菜品") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = name, onValueChange = { name = it },
                    label = { Text("菜名") }, singleLine = true, modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    DishCategory.entries.filter { it != DishCategory.OTHER }.forEach { cat ->
                        FilterChip(
                            selected = category == cat,
                            onClick = { category = cat },
                            label = { Text("${cat.emoji}${cat.label}") }
                        )
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = calories, onValueChange = { calories = it },
                        label = { Text("热量kcal") }, singleLine = true, modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = protein, onValueChange = { protein = it },
                        label = { Text("蛋白质g") }, singleLine = true, modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = fat, onValueChange = { fat = it },
                        label = { Text("脂肪g") }, singleLine = true, modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = carbs, onValueChange = { carbs = it },
                        label = { Text("碳水g") }, singleLine = true, modifier = Modifier.weight(1f)
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = fiber, onValueChange = { fiber = it },
                        label = { Text("纤维g") }, singleLine = true, modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = sodium, onValueChange = { sodium = it },
                        label = { Text("钠mg") }, singleLine = true, modifier = Modifier.weight(1f)
                    )
                }
                OutlinedTextField(
                    value = ingredientText, onValueChange = { ingredientText = it },
                    label = { Text("食材(每行:名称,用量,单位,主料或调料)") },
                    modifier = Modifier.fillMaxWidth(), minLines = 2
                )
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val cal = calories.toDoubleOrNull() ?: 0.0
                    if (name.isNotBlank() && cal > 0) {
                        val ings = ingredientText.lines().mapNotNull { line ->
                            val parts = line.split(",").map { it.trim() }
                            if (parts.isNotEmpty() && parts[0].isNotEmpty()) {
                                Ingredient(
                                    name = parts[0],
                                    amount = parts.getOrNull(1)?.toDoubleOrNull() ?: 0.0,
                                    unit = parts.getOrNull(2)?.takeIf { it.isNotEmpty() } ?: "g",
                                    type = if (parts.getOrNull(3) == "调料") IngredientType.SEASONING
                                    else IngredientType.MAIN
                                )
                            } else null
                        }
                        onSave(
                            Dish(
                                id = "custom_${System.currentTimeMillis()}",
                                name = name.trim(),
                                category = category,
                                nutrition = Nutrition(
                                    calories = cal,
                                    protein = protein.toDoubleOrNull() ?: 0.0,
                                    fat = fat.toDoubleOrNull() ?: 0.0,
                                    carbs = carbs.toDoubleOrNull() ?: 0.0,
                                    fiber = fiber.toDoubleOrNull() ?: 0.0,
                                    sodium = sodium.toDoubleOrNull() ?: 0.0
                                ),
                                ingredients = ings,
                                tags = listOf("自定义"),
                                custom = true
                            )
                        )
                    }
                },
                enabled = name.isNotBlank() && (calories.toDoubleOrNull() ?: 0.0) > 0
            ) { Text("保存") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("取消") } }
    )
}
