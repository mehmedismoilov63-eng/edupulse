package uz.edupulse.android.feature.student

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import uz.edupulse.android.core.common.LoadState
import uz.edupulse.android.core.data.StudentRepository
import uz.edupulse.android.core.model.GamificationMeDto
import uz.edupulse.android.core.model.LeaderboardEntryDto
import uz.edupulse.android.core.model.ProductDto
import uz.edupulse.android.core.model.TaskDto
import uz.edupulse.android.core.network.ApiResult

data class StudentUiState(
    val dashboard: LoadState<GamificationMeDto> = LoadState.Idle,
    val tasks: LoadState<List<TaskDto>> = LoadState.Idle,
    val products: LoadState<List<ProductDto>> = LoadState.Idle,
    val leaderboard: LoadState<List<LeaderboardEntryDto>> = LoadState.Idle,
    val actionMessage: String? = null,
)

@HiltViewModel
class StudentViewModel @Inject constructor(
    private val repository: StudentRepository,
) : ViewModel() {
    private val _uiState = MutableStateFlow(StudentUiState())
    val uiState: StateFlow<StudentUiState> = _uiState

    init {
        refreshDashboard()
    }

    fun refreshDashboard() = viewModelScope.launch {
        _uiState.update { it.copy(dashboard = LoadState.Loading, leaderboard = LoadState.Loading) }
        _uiState.update { state -> state.copy(dashboard = repository.dashboard().toLoadState()) }
        _uiState.update { state -> state.copy(leaderboard = repository.leaderboard().toLoadState()) }
    }

    fun loadTasks() = viewModelScope.launch {
        _uiState.update { it.copy(tasks = LoadState.Loading, actionMessage = null) }
        _uiState.update { it.copy(tasks = repository.myTasks().toLoadState()) }
    }

    fun loadProducts() = viewModelScope.launch {
        _uiState.update { it.copy(products = LoadState.Loading, actionMessage = null) }
        _uiState.update { it.copy(products = repository.products().toLoadState()) }
    }

    fun submitTask(taskId: String) = viewModelScope.launch {
        when (val result = repository.submitTask(taskId, note = null)) {
            is ApiResult.Success -> {
                _uiState.update { it.copy(actionMessage = "Vazifa topshirildi") }
                loadTasks()
            }
            is ApiResult.Failure -> _uiState.update { it.copy(actionMessage = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(actionMessage = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(actionMessage = "Sessiya tugagan") }
        }
    }

    fun purchase(productId: String) = viewModelScope.launch {
        when (val result = repository.purchase(productId)) {
            is ApiResult.Success -> {
                _uiState.update { it.copy(actionMessage = "Buyurtma yaratildi") }
                loadProducts()
                refreshDashboard()
            }
            is ApiResult.Failure -> _uiState.update { it.copy(actionMessage = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(actionMessage = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(actionMessage = "Sessiya tugagan") }
        }
    }
}

private fun <T> ApiResult<T>.toLoadState(): LoadState<T> = when (this) {
    is ApiResult.Success -> LoadState.Data(data)
    is ApiResult.Failure -> LoadState.Error(message)
    ApiResult.NetworkUnavailable -> LoadState.Error("Internet ulanmagan")
    ApiResult.Unauthorized -> LoadState.Error("Sessiya tugagan")
}
