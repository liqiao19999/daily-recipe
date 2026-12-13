package com.example.myapp.ui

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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.myapp.data.APP_VERSION
import com.example.myapp.data.Dish
import com.example.myapp.data.IngredientCatalog
import com.example.myapp.data.IngredientImporter
import com.example.myapp.data.MealRepository
import kotlinx.coroutines.launch

/** 设置页：热量目标、数据备份/恢复、自定义菜管理 */
@Composable
fun SettingsScreen(
    repo: MealRepository,
    snackbarHostState: SnackbarHostState,
    onDataChanged: () -> Unit,
    modifier: Modifier = Modifier
) {
    val scope = rememberCoroutineScope()
    val clipboard = LocalClipboardManager.current

    var targetInput by remember { mutableStateOf(repo.calorieTarget().toInt().toString()) }
    var customDishes by remember { mutableStateOf(repo.customDishes()) }
    var ingredientInput by remember { mutableStateOf("") }
    var ingredientCount by remember { mutableStateOf(repo.ingredientOverrides().size) }
    var useIngredient by remember { mutableStateOf(repo.useIngredientNutrition()) }

    fun refreshCustom() {
        customDishes = repo.customDishes()
    }

    var showExport by remember { mutableStateOf(false) }
    var exportText by remember { mutableStateOf("") }
    var showImport by remember { mutableStateOf(false) }
    var importText by remember { mutableStateOf("") }
    var showImportConfirm by remember { mutableStateOf(false) }
    var showResetIngredientConfirm by remember { mutableStateOf(false) }
    var pendingDeleteDish by remember { mutableStateOf<Dish?>(null) }
    var showClearConfirm by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }

        item {
            Text("设置", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        }

        // 食材营养库
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("🥗 食材营养库", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "内置 ${IngredientCatalog.all.size} 种食材（每 100g），已导入 $ingredientCount 种。" +
                            "支持 CSV / TSV / JSON，同名数据会覆盖内置值。",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(10.dp))
                    OutlinedTextField(
                        value = ingredientInput,
                        onValueChange = { ingredientInput = it },
                        label = { Text("粘贴食材营养数据") },
                        placeholder = { Text("食材,热量,蛋白质,脂肪,碳水,膳食纤维,钠") },
                        modifier = Modifier.fillMaxWidth(),
                        minLines = 3,
                        maxLines = 5
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                val parsed = IngredientImporter.parse(ingredientInput)
                                if (parsed.ok) {
                                    val n = repo.setIngredientNutrition(parsed.items)
                                    ingredientCount = repo.ingredientOverrides().size
                                    ingredientInput = ""
                                    onDataChanged()
                                    scope.launch {
                                        snackbarHostState.showSnackbar(
                                            "已导入 $n 种食材营养" +
                                                if (parsed.errors.isNotEmpty()) "，跳过 ${parsed.errors.size} 条" else ""
                                        )
                                    }
                                } else {
                                    scope.launch {
                                        snackbarHostState.showSnackbar(parsed.errors.firstOrNull() ?: "导入失败")
                                    }
                                }
                            },
                            modifier = Modifier.weight(1f)
                        ) { Text("导入数据") }
                        OutlinedButton(
                            onClick = {
                                val csv = IngredientImporter.toCsv(repo.ingredientList())
                                clipboard.setText(AnnotatedString(csv))
                                scope.launch {
                                    snackbarHostState.showSnackbar("已复制营养表（${csv.lines().size - 1} 种），可编辑后再导入")
                                }
                            },
                            modifier = Modifier.weight(1f)
                        ) { Text("导出并复制") }
                    }
                    Spacer(Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = { showResetIngredientConfirm = true },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("恢复内置") }
                    Spacer(Modifier.height(12.dp))
                    Text("统计口径", style = MaterialTheme.typography.labelLarge)
                    Spacer(Modifier.height(6.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (useIngredient) {
                            OutlinedButton(
                                onClick = {
                                    repo.setUseIngredientNutrition(false)
                                    useIngredient = false
                                    onDataChanged()
                                },
                                modifier = Modifier.weight(1f)
                            ) { Text("按菜品标称值") }
                            Button(onClick = {}, modifier = Modifier.weight(1f)) { Text("✓ 按食材明细") }
                        } else {
                            Button(onClick = {}, modifier = Modifier.weight(1f)) { Text("✓ 按菜品标称值") }
                            OutlinedButton(
                                onClick = {
                                    repo.setUseIngredientNutrition(true)
                                    useIngredient = true
                                    onDataChanged()
                                },
                                modifier = Modifier.weight(1f)
                            ) { Text("按食材明细") }
                        }
                    }
                }
            }
        }

        // 热量目标
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("🎯 每日热量目标", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "统计进度与饮食建议会参考这个值（默认 2000 kcal）",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(12.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(
                            value = targetInput,
                            onValueChange = { targetInput = it },
                            label = { Text("kcal / 天") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        Spacer(Modifier.width(8.dp))
                        Button(
                            onClick = {
                                val value = targetInput.toDoubleOrNull()
                                if (value != null && value in 800.0..6000.0) {
                                    repo.setCalorieTarget(value)
                                    onDataChanged()
                                    scope.launch { snackbarHostState.showSnackbar("热量目标已设为 ${value.toInt()} kcal") }
                                } else {
                                    scope.launch { snackbarHostState.showSnackbar("请输入 800–6000 之间的数值") }
                                }
                            }
                        ) { Text("保存") }
                    }
                }
            }
        }

        // 数据备份
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("💾 数据备份与恢复", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "导出为文本复制到备忘录；换机或重装后粘贴恢复",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = {
                                exportText = repo.exportData()
                                showExport = true
                            },
                            modifier = Modifier.weight(1f)
                        ) { Text("导出数据") }
                        OutlinedButton(
                            onClick = { showImport = true },
                            modifier = Modifier.weight(1f)
                        ) { Text("恢复数据") }
                    }
                }
            }
        }

        // 自定义菜品
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        "🍳 自定义菜品 (${customDishes.size})",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "在「食谱」页点 + → ＋新菜 添加自定义菜",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        if (customDishes.isEmpty()) {
            item {
                Text(
                    "还没有自定义菜品",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                )
            }
        } else {
            items(customDishes, key = { it.id }) { dish ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(dish.category.emoji, style = MaterialTheme.typography.titleLarge)
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(dish.name, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Medium)
                            Text(
                                "${dish.nutrition.calories.toInt()} kcal/份 · 每份营养由你录入",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        IconButton(onClick = { pendingDeleteDish = dish }) {
                            Icon(Icons.Filled.Delete, contentDescription = "删除", tint = MaterialTheme.colorScheme.error)
                        }
                    }
                }
            }
        }

        // 清空数据
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer
                )
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("⚠️ 危险操作", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "清空所有日期的食谱、自定义菜和目标设置，且不可撤销",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onErrorContainer
                    )
                    Spacer(Modifier.height(10.dp))
                    OutlinedButton(onClick = { showClearConfirm = true }) {
                        Text("清空全部数据", color = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }

        item {
            Text(
                "每日食谱 · $APP_VERSION",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(vertical = 16.dp)
            )
        }

        item { Spacer(Modifier.height(60.dp)) }
    }

    // 导出弹窗
    if (showExport) {
        AlertDialog(
            onDismissRequest = { showExport = false },
            title = { Text("导出数据") },
            text = {
                Column {
                    Text("复制下面文本并保存到备忘录或网盘：", style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(8.dp))
                    OutlinedTextField(
                        value = exportText,
                        onValueChange = {},
                        readOnly = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(180.dp)
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    clipboard.setText(AnnotatedString(exportText))
                    scope.launch { snackbarHostState.showSnackbar("备份文本已复制") }
                }) { Text("复制") }
            },
            dismissButton = { TextButton(onClick = { showExport = false }) { Text("关闭") } }
        )
    }

    // 恢复弹窗
    if (showImport) {
        AlertDialog(
            onDismissRequest = { showImport = false },
            title = { Text("恢复数据") },
            text = {
                Column {
                    Text("粘贴之前导出的备份文本：", style = MaterialTheme.typography.bodySmall)
                    Spacer(Modifier.height(8.dp))
                    OutlinedTextField(
                        value = importText,
                        onValueChange = { importText = it },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(180.dp),
                        placeholder = { Text("在此粘贴备份文本…") }
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = { if (importText.isNotBlank()) showImportConfirm = true }) { Text("恢复") }
            },
            dismissButton = { TextButton(onClick = { showImport = false }) { Text("取消") } }
        )
    }

    // 清空确认弹窗
    if (showClearConfirm) {
        AlertDialog(
            onDismissRequest = { showClearConfirm = false },
            title = { Text("确认清空全部数据？") },
            text = { Text("此操作不可撤销，请先导出备份。") },
            confirmButton = {
                TextButton(onClick = {
                    repo.clearAll()
                    showClearConfirm = false
                    targetInput = repo.calorieTarget().toInt().toString()
                    refreshCustom()
                    onDataChanged()
                    scope.launch { snackbarHostState.showSnackbar("全部数据已清空") }
                }) { Text("确认清空", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = { TextButton(onClick = { showClearConfirm = false }) { Text("取消") } }
        )
    }

    // 恢复备份确认（会覆盖当前数据）
    if (showImportConfirm) {
        AlertDialog(
            onDismissRequest = { showImportConfirm = false },
            title = { Text("恢复备份？") },
            text = { Text("将用备份内容覆盖当前的全部食谱记录、自定义菜与设置，此操作不可撤销。") },
            confirmButton = {
                TextButton(onClick = {
                    val count = repo.importData(importText)
                    showImportConfirm = false
                    if (count >= 0) {
                        showImport = false
                        importText = ""
                        targetInput = repo.calorieTarget().toInt().toString()
                        refreshCustom()
                        ingredientCount = repo.ingredientOverrides().size
                        onDataChanged()
                        scope.launch { snackbarHostState.showSnackbar("已恢复 $count 条菜品记录") }
                    } else {
                        scope.launch { snackbarHostState.showSnackbar("备份格式无效，恢复失败") }
                    }
                }) { Text("确认恢复", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = { TextButton(onClick = { showImportConfirm = false }) { Text("取消") } }
        )
    }

    // 恢复内置食材营养确认
    if (showResetIngredientConfirm) {
        AlertDialog(
            onDismissRequest = { showResetIngredientConfirm = false },
            title = { Text("恢复内置食材数据？") },
            text = { Text("将删除全部导入/自定义的食材营养，恢复为内置数值，此操作不可撤销。") },
            confirmButton = {
                TextButton(onClick = {
                    repo.resetIngredientNutrition()
                    ingredientCount = 0
                    showResetIngredientConfirm = false
                    onDataChanged()
                    scope.launch { snackbarHostState.showSnackbar("已恢复内置食材营养") }
                }) { Text("确认恢复", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = { TextButton(onClick = { showResetIngredientConfirm = false }) { Text("取消") } }
        )
    }

    // 删除自定义菜确认
    pendingDeleteDish?.let { dish ->
        AlertDialog(
            onDismissRequest = { pendingDeleteDish = null },
            title = { Text("删除自定义菜？") },
            text = { Text("各天食谱中对「${dish.name}」的引用会一并移除，此操作不可撤销。") },
            confirmButton = {
                TextButton(onClick = {
                    repo.deleteCustomDish(dish.id)
                    pendingDeleteDish = null
                    refreshCustom()
                    onDataChanged()
                    scope.launch { snackbarHostState.showSnackbar("已删除 ${dish.name}") }
                }) { Text("确认删除", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = { TextButton(onClick = { pendingDeleteDish = null }) { Text("取消") } }
        )
    }
}
