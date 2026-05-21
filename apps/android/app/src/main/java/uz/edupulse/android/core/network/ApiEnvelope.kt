package uz.edupulse.android.core.network

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

@Serializable
data class ApiEnvelope<T>(
    val success: Boolean,
    val data: T? = null,
    val meta: Map<String, JsonElement>? = null,
    val message: String? = null,
    val error: ApiErrorDto? = null,
)

@Serializable
data class ApiErrorDto(
    val code: String? = null,
    val message: JsonElement? = null,
)

sealed interface ApiResult<out T> {
    data class Success<T>(val data: T, val meta: Map<String, JsonElement>? = null) : ApiResult<T>
    data class Failure(val code: String, val message: String, val httpCode: Int? = null) : ApiResult<Nothing>
    data object NetworkUnavailable : ApiResult<Nothing>
    data object Unauthorized : ApiResult<Nothing>
}
