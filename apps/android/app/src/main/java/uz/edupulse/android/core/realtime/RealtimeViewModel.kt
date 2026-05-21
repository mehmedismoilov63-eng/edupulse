package uz.edupulse.android.core.realtime

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.launch
import uz.edupulse.android.core.auth.AuthRepository
import uz.edupulse.android.core.model.RealTimeEvent

@HiltViewModel
class RealtimeViewModel @Inject constructor(
    authRepository: AuthRepository,
    private val socketManager: SocketManager,
) : ViewModel() {
    private val _messages = MutableSharedFlow<String>(extraBufferCapacity = 16)
    val messages: SharedFlow<String> = _messages.asSharedFlow()

    init {
        viewModelScope.launch {
            authRepository.session.collect { session ->
                if (session == null) socketManager.disconnect() else socketManager.connect()
            }
        }
        viewModelScope.launch {
            socketManager.events.collect { event ->
                _messages.emit(event.toMessage())
            }
        }
    }

    override fun onCleared() {
        socketManager.disconnect()
        super.onCleared()
    }
}

private fun RealTimeEvent.toMessage(): String = when (this) {
    is RealTimeEvent.BadgeEarned -> "Badge olindi: $badgeName"
    is RealTimeEvent.CoinReceived -> "$amount coin olindi. Balans: $balance"
    is RealTimeEvent.LevelUp -> "Yangi level: $levelName"
    is RealTimeEvent.NotificationNew -> payload.title
    is RealTimeEvent.TaskSubmitted -> "$studentName vazifa topshirdi: $taskTitle"
}
