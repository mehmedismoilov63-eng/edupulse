package uz.edupulse.android.feature.parent

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import uz.edupulse.android.core.designsystem.EduSurface
import uz.edupulse.android.core.designsystem.MetricCard

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ParentDashboardScreen(onLogout: () -> Unit) {
    EduSurface {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text("Parent dashboard") },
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
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        MetricCard("Farzandlar", "-", Modifier.weight(1f))
                        MetricCard("Unread", "-", Modifier.weight(1f))
                    }
                }
                item { ParentModuleCard("Children", "Coin, level, streak va bugungi holat") }
                item { ParentModuleCard("History", "Farzand coin transaction tarixi") }
                item { ParentModuleCard("Attendance", "Oylik attendance kalendari") }
                item { ParentModuleCard("Tasks", "Vazifa statuslari va review natijalari") }
            }
        }
    }
}

@Composable
private fun ParentModuleCard(title: String, description: String) {
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(description)
        }
    }
}
