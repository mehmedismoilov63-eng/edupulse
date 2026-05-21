package uz.edupulse.android.feature.student

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Logout
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import uz.edupulse.android.core.common.LoadState
import uz.edupulse.android.core.designsystem.CoinPill
import uz.edupulse.android.core.designsystem.EduSurface
import uz.edupulse.android.core.designsystem.LevelShield
import uz.edupulse.android.core.designsystem.MetricCard
import uz.edupulse.android.core.designsystem.PrimaryAction
import uz.edupulse.android.core.model.GamificationMeDto
import uz.edupulse.android.core.model.ProductDto
import uz.edupulse.android.core.model.TaskDto

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentDashboardScreen(
    onOpenTasks: () -> Unit,
    onOpenStore: () -> Unit,
    onLogout: () -> Unit,
    viewModel: StudentViewModel = hiltViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    EduSurface {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text("Student dashboard") },
                    actions = {
                        IconButton(onClick = onLogout) {
                            Icon(Icons.Rounded.Logout, contentDescription = "Chiqish")
                        }
                    },
                )
            },
        ) { padding ->
            LazyColumn(
                modifier = Modifier
                    .padding(padding)
                    .fillMaxSize()
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                when (val dashboard = state.dashboard) {
                    LoadState.Idle, LoadState.Loading -> item { Text("Yuklanmoqda...") }
                    is LoadState.Error -> item { ErrorBlock(dashboard.message, viewModel::refreshDashboard) }
                    is LoadState.Data -> {
                        item { StudentHero(dashboard.value) }
                        item {
                            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                MetricCard("Streak", "${dashboard.value.currentStreak} kun", Modifier.weight(1f))
                                MetricCard("Tasdiqlangan vazifa", "${dashboard.value.tasksApproved}", Modifier.weight(1f))
                            }
                        }
                    }
                }

                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        PrimaryAction("Vazifalar", onOpenTasks, Modifier.weight(1f))
                        PrimaryAction("Do'kon", onOpenStore, Modifier.weight(1f))
                    }
                }

                item { SectionTitle("Leaderboard") }
                when (val leaderboard = state.leaderboard) {
                    LoadState.Idle, LoadState.Loading -> item { Text("Top o'quvchilar yuklanmoqda...") }
                    is LoadState.Error -> item { Text(leaderboard.message, color = MaterialTheme.colorScheme.error) }
                    is LoadState.Data -> items(leaderboard.value.take(5)) { entry ->
                        SimpleCard("${entry.rank ?: "-"}  ${entry.displayName}", "${entry.displayCoins} coin")
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentTasksScreen(
    onBack: () -> Unit,
    viewModel: StudentViewModel = hiltViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    LaunchedEffect(Unit) { viewModel.loadTasks() }
    EduSurface {
        Scaffold(
            topBar = { BackTopBar("Vazifalar", onBack) },
        ) { padding ->
            LazyColumn(
                modifier = Modifier.padding(padding).fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                state.actionMessage?.let { item { Text(it, color = MaterialTheme.colorScheme.primary) } }
                when (val tasks = state.tasks) {
                    LoadState.Idle, LoadState.Loading -> item { Text("Vazifalar yuklanmoqda...") }
                    is LoadState.Error -> item { ErrorBlock(tasks.message, viewModel::loadTasks) }
                    is LoadState.Data -> items(tasks.value) { task -> TaskCard(task, onSubmit = { viewModel.submitTask(task.id) }) }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentStoreScreen(
    onBack: () -> Unit,
    viewModel: StudentViewModel = hiltViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    LaunchedEffect(Unit) { viewModel.loadProducts() }
    EduSurface {
        Scaffold(topBar = { BackTopBar("Do'kon", onBack) }) { padding ->
            LazyColumn(
                modifier = Modifier.padding(padding).fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                state.actionMessage?.let { item { Text(it, color = MaterialTheme.colorScheme.primary) } }
                when (val products = state.products) {
                    LoadState.Idle, LoadState.Loading -> item { Text("Mahsulotlar yuklanmoqda...") }
                    is LoadState.Error -> item { ErrorBlock(products.message, viewModel::loadProducts) }
                    is LoadState.Data -> items(products.value) { product -> ProductCard(product, onPurchase = { viewModel.purchase(product.id) }) }
                }
            }
        }
    }
}

@Composable
private fun StudentHero(data: GamificationMeDto) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        CoinPill(amount = data.coinBalance)
        LevelShield(
            level = data.level?.current?.level ?: 1,
            name = data.level?.current?.name ?: "Bronze",
            progress = ((data.level?.progress ?: 0) / 100f).coerceIn(0f, 1f),
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
private fun TaskCard(task: TaskDto, onSubmit: () -> Unit) {
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(task.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            task.description?.let { Text(it) }
            Text("${task.coinReward} coin - ${task.status}")
            if (task.status.name == "PENDING") {
                PrimaryAction("Bajardim", onSubmit)
            }
        }
    }
}

@Composable
private fun ProductCard(product: ProductDto, onPurchase: () -> Unit) {
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(product.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            product.description?.let { Text(it) }
            Text("${product.price} coin - qoldiq: ${product.stock}")
            PrimaryAction("Sotib olish", onPurchase, enabled = product.stock > 0)
        }
    }
}

@Composable
private fun SectionTitle(title: String) {
    Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
}

@Composable
private fun SimpleCard(title: String, subtitle: String) {
    Card {
        Column(Modifier.fillMaxWidth().padding(16.dp)) {
            Text(title, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(4.dp))
            Text(subtitle)
        }
    }
}

@Composable
private fun ErrorBlock(message: String, onRetry: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(message, color = MaterialTheme.colorScheme.error)
        PrimaryAction("Qayta urinish", onRetry)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackTopBar(title: String, onBack: () -> Unit) {
    TopAppBar(
        title = { Text(title) },
        navigationIcon = {
            IconButton(onClick = onBack) {
                Icon(Icons.Rounded.ArrowBack, contentDescription = "Orqaga")
            }
        },
    )
}
