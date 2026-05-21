package uz.edupulse.android.feature.teacher

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import uz.edupulse.android.core.common.LoadState
import uz.edupulse.android.core.data.TeacherRepository
import uz.edupulse.android.core.model.AttendanceStatus
import uz.edupulse.android.core.model.GroupDto
import uz.edupulse.android.core.model.StudentDto
import uz.edupulse.android.core.model.TaskDto
import uz.edupulse.android.core.network.ApiResult

data class TeacherUiState(
    val groups: LoadState<List<GroupDto>> = LoadState.Idle,
    val students: LoadState<List<StudentDto>> = LoadState.Idle,
    val tasks: LoadState<List<TaskDto>> = LoadState.Idle,
    val selectedGroupId: String? = null,
    val selectedStudentIds: Set<String> = emptySet(),
    val attendance: Map<String, AttendanceStatus> = emptyMap(),
    val coinAmount: String = "10",
    val note: String = "",
    val actionMessage: String? = null,
)

@HiltViewModel
class TeacherViewModel @Inject constructor(
    private val repository: TeacherRepository,
) : ViewModel() {
    private val _uiState = MutableStateFlow(TeacherUiState())
    val uiState: StateFlow<TeacherUiState> = _uiState

    init {
        loadGroups()
        loadTasks()
    }

    fun loadGroups() = viewModelScope.launch {
        _uiState.update { it.copy(groups = LoadState.Loading) }
        when (val result = repository.groups()) {
            is ApiResult.Success -> {
                val groups = result.data
                _uiState.update {
                    it.copy(
                        groups = LoadState.Data(groups),
                        selectedGroupId = it.selectedGroupId ?: groups.firstOrNull()?.id,
                    )
                }
                _uiState.value.selectedGroupId?.let(::loadStudents)
            }
            is ApiResult.Failure -> _uiState.update { it.copy(groups = LoadState.Error(result.message)) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(groups = LoadState.Error("Internet ulanmagan")) }
            ApiResult.Unauthorized -> _uiState.update { it.copy(groups = LoadState.Error("Sessiya tugagan")) }
        }
    }

    fun selectGroup(groupId: String) {
        _uiState.update {
            it.copy(
                selectedGroupId = groupId,
                selectedStudentIds = emptySet(),
                attendance = emptyMap(),
            )
        }
        loadStudents(groupId)
    }

    fun loadStudents(groupId: String? = _uiState.value.selectedGroupId) = viewModelScope.launch {
        _uiState.update { it.copy(students = LoadState.Loading) }
        when (val result = repository.students(groupId)) {
            is ApiResult.Success -> _uiState.update { state ->
                state.copy(
                    students = LoadState.Data(result.data),
                    attendance = result.data.associate { it.id to AttendanceStatus.PRESENT },
                )
            }
            is ApiResult.Failure -> _uiState.update { it.copy(students = LoadState.Error(result.message)) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(students = LoadState.Error("Internet ulanmagan")) }
            ApiResult.Unauthorized -> _uiState.update { it.copy(students = LoadState.Error("Sessiya tugagan")) }
        }
    }

    fun loadTasks() = viewModelScope.launch {
        _uiState.update { it.copy(tasks = LoadState.Loading) }
        when (val result = repository.tasks(status = "SUBMITTED")) {
            is ApiResult.Success -> _uiState.update { it.copy(tasks = LoadState.Data(result.data)) }
            is ApiResult.Failure -> _uiState.update { it.copy(tasks = LoadState.Error(result.message)) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(tasks = LoadState.Error("Internet ulanmagan")) }
            ApiResult.Unauthorized -> _uiState.update { it.copy(tasks = LoadState.Error("Sessiya tugagan")) }
        }
    }

    fun toggleStudent(studentId: String) {
        _uiState.update { state ->
            val next = if (studentId in state.selectedStudentIds) {
                state.selectedStudentIds - studentId
            } else {
                state.selectedStudentIds + studentId
            }
            state.copy(selectedStudentIds = next)
        }
    }

    fun setAttendance(studentId: String, status: AttendanceStatus) {
        _uiState.update { it.copy(attendance = it.attendance + (studentId to status)) }
    }

    fun coinAmountChanged(value: String) = _uiState.update { it.copy(coinAmount = value.filter(Char::isDigit)) }
    fun noteChanged(value: String) = _uiState.update { it.copy(note = value) }

    fun submitAttendance() = viewModelScope.launch {
        val state = _uiState.value
        val groupId = state.selectedGroupId ?: return@launch
        when (val result = repository.markAttendance(groupId, LocalDate.now().toString(), state.attendance)) {
            is ApiResult.Success -> _uiState.update { it.copy(actionMessage = "Davomat saqlandi") }
            is ApiResult.Failure -> _uiState.update { it.copy(actionMessage = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(actionMessage = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(actionMessage = "Sessiya tugagan") }
        }
    }

    fun giveCoins() = viewModelScope.launch {
        val state = _uiState.value
        val amount = state.coinAmount.toIntOrNull() ?: 0
        if (state.selectedStudentIds.isEmpty() || amount !in 1..100) {
            _uiState.update { it.copy(actionMessage = "O'quvchi va 1..100 coin tanlang") }
            return@launch
        }
        when (val result = repository.giveCoins(state.selectedStudentIds.toList(), amount, state.note.ifBlank { null })) {
            is ApiResult.Success -> _uiState.update { it.copy(actionMessage = "Coin berildi", selectedStudentIds = emptySet()) }
            is ApiResult.Failure -> _uiState.update { it.copy(actionMessage = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(actionMessage = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(actionMessage = "Sessiya tugagan") }
        }
    }

    fun reviewTask(taskId: String, approved: Boolean) = viewModelScope.launch {
        when (val result = repository.reviewTask(taskId, approved, note = null)) {
            is ApiResult.Success -> {
                _uiState.update { it.copy(actionMessage = if (approved) "Vazifa tasdiqlandi" else "Vazifa rad etildi") }
                loadTasks()
            }
            is ApiResult.Failure -> _uiState.update { it.copy(actionMessage = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(actionMessage = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(actionMessage = "Sessiya tugagan") }
        }
    }
}
