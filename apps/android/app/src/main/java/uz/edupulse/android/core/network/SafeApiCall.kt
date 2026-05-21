package uz.edupulse.android.core.network

import java.io.IOException
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import retrofit2.Response

suspend inline fun <T> safeApiCall(crossinline block: suspend () -> Response<ApiEnvelope<T>>): ApiResult<T> {
    return try {
        val response = block()
        if (response.code() == 401) return ApiResult.Unauthorized

        val envelope = response.body()
        if (response.isSuccessful && envelope?.success == true && envelope.data != null) {
            ApiResult.Success(envelope.data, envelope.meta)
        } else if (response.isSuccessful && envelope?.success == true) {
            @Suppress("UNCHECKED_CAST")
            ApiResult.Success(Unit as T, envelope.meta)
        } else {
            ApiResult.Failure(
                code = envelope?.error?.code ?: "HTTP_${response.code()}",
                message = envelope?.error?.message?.toHumanMessage() ?: response.message().ifBlank { "Noma'lum xato" },
                httpCode = response.code(),
            )
        }
    } catch (_: IOException) {
        ApiResult.NetworkUnavailable
    } catch (t: Throwable) {
        ApiResult.Failure(code = "CLIENT_ERROR", message = t.message ?: "Client xatosi")
    }
}

suspend inline fun safeUnitApiCall(crossinline block: suspend () -> Response<ApiEnvelope<JsonElement>>): ApiResult<Unit> {
    return try {
        val response = block()
        if (response.code() == 401) return ApiResult.Unauthorized

        val envelope = response.body()
        if (response.isSuccessful && envelope?.success == true) {
            ApiResult.Success(Unit, envelope.meta)
        } else {
            ApiResult.Failure(
                code = envelope?.error?.code ?: "HTTP_${response.code()}",
                message = envelope?.error?.message?.toHumanMessage() ?: response.message().ifBlank { "Noma'lum xato" },
                httpCode = response.code(),
            )
        }
    } catch (_: IOException) {
        ApiResult.NetworkUnavailable
    } catch (t: Throwable) {
        ApiResult.Failure(code = "CLIENT_ERROR", message = t.message ?: "Client xatosi")
    }
}

private fun kotlinx.serialization.json.JsonElement.toHumanMessage(): String =
    when (this) {
        is JsonPrimitive -> content
        is JsonArray -> joinToString("; ") { it.toHumanMessage() }
        else -> toString()
    }
