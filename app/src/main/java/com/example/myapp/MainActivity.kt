package com.example.myapp

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Insights
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import com.example.myapp.data.APP_VERSION
import com.example.myapp.data.MealRepository
import com.example.myapp.ui.AdviceScreen
import com.example.myapp.ui.DailyRecipeScreen
import com.example.myapp.ui.NutritionScreen
import com.example.myapp.ui.SettingsScreen
import com.example.myapp.ui.theme.MyAppTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyAppTheme {
                RecipeApp(repo = MealRepository(this))
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RecipeApp(repo: MealRepository) {
    var selectedTab by rememberSaveable { mutableIntStateOf(0) }
    var currentDate by rememberSaveable { mutableStateOf(MealRepository.today()) }
    var dataVersion by remember { mutableIntStateOf(0) }
    val snackbarHostState = remember { SnackbarHostState() }
    val calorieTarget = remember(dataVersion) { repo.calorieTarget() }

    val tabs = listOf(
        TabItem("食谱", Icons.Filled.CalendarMonth),
        TabItem("统计", Icons.Filled.Insights),
        TabItem("建议", Icons.Filled.Lightbulb),
        TabItem("设置", Icons.Filled.Settings)
    )

    Scaffold(
        topBar = {
            CenterAlignedTopAppBar(
                title = {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("每日食谱", fontWeight = FontWeight.Bold)
                        Text(
                            APP_VERSION,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                },
                colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface
                )
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            NavigationBar {
                tabs.forEachIndexed { index, tab ->
                    NavigationBarItem(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label) }
                    )
                }
            }
        }
    ) { innerPadding ->
        val modifier = Modifier.padding(innerPadding)
        when (selectedTab) {
            0 -> DailyRecipeScreen(
                repo = repo,
                date = currentDate,
                onDateChange = { currentDate = it },
                snackbarHostState = snackbarHostState,
                modifier = modifier
            )
            1 -> NutritionScreen(
                repo = repo,
                date = currentDate,
                calorieTarget = calorieTarget,
                modifier = modifier
            )
            2 -> AdviceScreen(
                repo = repo,
                date = currentDate,
                calorieTarget = calorieTarget,
                modifier = modifier
            )
            3 -> SettingsScreen(
                repo = repo,
                snackbarHostState = snackbarHostState,
                onDataChanged = { dataVersion++ },
                modifier = modifier
            )
        }
    }
}

data class TabItem(
    val label: String,
    val icon: ImageVector
)
