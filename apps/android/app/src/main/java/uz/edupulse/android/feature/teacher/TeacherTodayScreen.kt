package uz.edupulse.android.feature.teacher

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Logout
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import uz.edupulse.android.core.common.LoadState
import uz.edupulse.android.core.designsystem.EduSurface
import uz.edupulse.android.core.designsystem.MetricCard
import uz.edupulse.android.core.designsystem.PrimaryAction
import uz.edupulse.android.core.model.AttendanceStatus
import uz.edupulse.android.core.model.GroupDto
import uz.edupulse.android.core.model.StudentDto
import uz.edupulse.android.core.model.TaskDto

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TeacherTodayScreen(
    onLogout: () -> Unit,
    viewModel: TeacherViewModel = hiltViewModel(),
) {
    val state by viewModel.uiState.collectAsState()
    EduSurface {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text("Teacher today") },
                    actions = {
                        IconButton(onClick = onLogout) {
                            Icon(Icons.Rounded.Logout, contentDescription = "Chiqish")
                        }
                    },
                )
            },
        ) { padding ->
            LazyColumn(
                modifier = Modifier.padding(padding).fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                state.actionMessage?.let { item { Text(it, color = MaterialTheme.colorScheme.primary) } }

                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        MetricCard("Tanlangan", "${state.selectedStudentIds.size}", Modifier.weight(1f))
                        MetricCard("Coin", state.coinAmount.ifBlank { "0" }, Modifier.weight(1f))
                    }
                }

                item { GroupSelector(state.groups, state.selectedGroupId, viewModel::selectGroup, viewModel::loadGroups) }

                item {
                    Text("Davomat va coin", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                }
                when (val students = state.students) {
                    LoadState.Idle, LoadState.Loading -> item { Text("O'quvchilar yuklanmoqda...") }
                    is LoadState.Error -> item { ErrorBlock(students.message, { viewModel.loadStudents() }) }
                    is LoadState.Data -> items(students.value) { student ->
                        StudentAttendanceRow(
                            student = student,
                            selected = student.id in state.selectedStudentIds,
                            status = state.attendance[student.id] ?: AttendanceStatus.PRESENT,
                            onToggle = { viewModel.toggleStudent(student.id) },
                            onStatus = { viewModel.setAttendance(student.id, it) },
                        )
                    }
                }

                item {
                    OutlinedTextField(
                        value = state.coinAmount,
                        onValueChange = viewModel::coinAmountChanged,
                        label = { Text("Coin miqdori") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                    )
                }
                item {
                    OutlinedTextField(
                        value = state.note,
                        onValueChange = viewModel::noteChanged,
                        label = { Text("Izoh") },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        PrimaryAction("Davomatni saqlash", viewModel::submitAttendance, Modifier.weight(1f))
                        PrimaryAction("Coin berish", viewModel::giveCoins, Modifier.weight(1f))
                    }
                }

                item { Text("Review kutayotgan vazifalar", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold) }
                when (val tasks = state.tasks) {
                    LoadState.Idle, LoadState.Loading -> item { Text("Vazifalar yuklanmoqda...") }
                    is LoadState.Error -> item { Text(tasks.message, color = MaterialTheme.colorScheme.error) }
                    is LoadState.Data -> items(tasks.value) { task -> ReviewTaskCard(task, viewModel::reviewTask) }
                }
            }
        }
    }
}

@Composable
private fun GroupSelector(
    groups: LoadState<List<GroupDto>>,
    selectedId: String?,
    onSelect: (String) -> Unit,
    onRetry: () -> Unit,
) {
    when (groups) {
        LoadState.Idle, LoadState.Loading -> Text("Guruhlar yuklanmoqda...")
        is LoadState.Error -> ErrorBlock(groups.message, onRetry)
        is LoadState.Data -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            groups.value.forEach { group ->
                AssistChip(
                    onClick = { onSelect(group.id) },
                    label = { Text(if (group.id == selectedId) "${group.name} (tanlangan)" else group.name) },
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun StudentAttendanceRow(
    student: StudentDto,
    selected: Boolean,
    status: AttendanceStatus,
    onToggle: () -> Unit,
    onStatus: (AttendanceStatus) -> Unit,
) {
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth().clickable(onClick = onToggle),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Checkbox(checked = selected, onCheckedChange = { onToggle() })
                Text(student.user?.let { "${it.firstName} ${it.lastName}" } ?: student.id, fontWeight = FontWeight.SemiBold)
            }
            SingleChoiceSegmentedButtonRow {
                AttendanceStatus.entries.forEachIndexed { index, item ->
                    SegmentedButton(
                        selected = item == status,
                        onClick = { onStatus(item) },
                        shape = SegmentedButtonDefaults.itemShape(index = index, count = AttendanceStatus.entries.size),
                    ) {
                        Text(item.name.take(1))
                    }
                }
            }
        }
    }
}

@Composable
private fun ReviewTaskCard(task: TaskDto, onReview: (String, Boolean) -> Unit) {
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(task.title, fontWeight = FontWeight.Bold)
            Text("${task.coinReward} coin - ${task.status}")
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                PrimaryAction("Tasdiqlash", { onReview(task.id, true) }, Modifier.weight(1f))
                PrimaryAction("Rad etish", { onReview(task.id, false) }, Modifier.weight(1f))
            }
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
