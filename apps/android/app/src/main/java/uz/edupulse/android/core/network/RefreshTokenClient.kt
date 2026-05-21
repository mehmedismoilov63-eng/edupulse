package uz.edupulse.android.core.network

import kotlinx.serialization.encodeToString
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import uz.edupulse.android.BuildConfig
import uz.edupulse.android.core.model.LoginResponseDto
import uz.edupulse.android.core.model.RefreshRequest

class RefreshTokenClient(
    private val okHttpClient: OkHttpClient,
    private val json: Json,
) {
    fun refresh(refreshToken: String): LoginResponseDto? {
        val mediaType = "application/json".toMediaType()
        val body = json.encodeToString(RefreshRequest(refreshToken)).toRequestBody(mediaType)
        val request = Request.Builder()
            .url(BuildConfig.API_BASE_URL.trimEnd('/') + "/auth/refresh")
            .post(body)
            .build()

        return okHttpClient.newCall(request).execute().use { response ->
            if (!response.isSuccessful) return null
            val payload = response.body?.string().orEmpty()
            json.decodeFromString<ApiEnvelope<LoginResponseDto>>(payload).data
        }
    }
}
