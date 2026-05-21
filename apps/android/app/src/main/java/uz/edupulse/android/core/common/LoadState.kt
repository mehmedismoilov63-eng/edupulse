package uz.edupulse.android.core.common

sealed interface LoadState<out T> {
    data object Idle : LoadState<Nothing>
    data object Loading : LoadState<Nothing>
    data class Data<T>(val value: T) : LoadState<T>
    data class Error(val message: String) : LoadState<Nothing>
}

fun Throwable.userMessage(): String = message ?: "Kutilmagan xato"
