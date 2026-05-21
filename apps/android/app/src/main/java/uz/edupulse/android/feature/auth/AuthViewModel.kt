package uz.edupulse.android.feature.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import uz.edupulse.android.core.auth.AuthRepository
import uz.edupulse.android.core.auth.AuthSession
import uz.edupulse.android.core.auth.LoginOutcome
import uz.edupulse.android.core.network.ApiResult

data class AuthUiState(
    val phone: String = "+998",
    val password: String = "",
    val code: String = "",
    val tempToken: String? = null,
    val loading: Boolean = false,
    val error: String? = null,
) {
    val requiresTwoFactor: Boolean = tempToken != null
}

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val repository: AuthRepository,
) : ViewModel() {
    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState

    val session: StateFlow<AuthSession?> = repository.session
        .map { it }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), repository.currentSession())

    fun phoneChanged(value: String) = _uiState.update { it.copy(phone = value, error = null) }
    fun passwordChanged(value: String) = _uiState.update { it.copy(password = value, error = null) }
    fun codeChanged(value: String) = _uiState.update { it.copy(code = value, error = null) }

    fun submit() {
        val state = _uiState.value
        if (state.requiresTwoFactor) verifyTwoFactor() else login()
    }

    fun login() = viewModelScope.launch {
        val state = _uiState.value
        _uiState.update { it.copy(loading = true, error = null) }
        when (val result = repository.login(state.phone, state.password)) {
            is ApiResult.Success -> handleLoginOutcome(result.data)
            is ApiResult.Failure -> _uiState.update { it.copy(error = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(error = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(error = "Telefon yoki parol noto'g'ri") }
        }
        _uiState.update { it.copy(loading = false) }
    }

    private fun verifyTwoFactor() = viewModelScope.launch {
        val state = _uiState.value
        val token = state.tempToken ?: return@launch
        _uiState.update { it.copy(loading = true, error = null) }
        when (val result = repository.verifyTwoFactor(token, state.code)) {
            is ApiResult.Success -> handleLoginOutcome(result.data)
            is ApiResult.Failure -> _uiState.update { it.copy(error = result.message) }
            ApiResult.NetworkUnavailable -> _uiState.update { it.copy(error = "Internet ulanmagan") }
            ApiResult.Unauthorized -> _uiState.update { it.copy(error = "2FA kod noto'g'ri") }
        }
        _uiState.update { it.copy(loading = false) }
    }

    fun logout() = viewModelScope.launch {
        repository.logout()
        _uiState.value = AuthUiState()
    }

    private fun handleLoginOutcome(outcome: LoginOutcome) {
        when (outcome) {
            is LoginOutcome.Authenticated -> Unit
            is LoginOutcome.RequiresTwoFactor -> _uiState.update { it.copy(tempToken = outcome.tempToken) }
        }
    }
}
