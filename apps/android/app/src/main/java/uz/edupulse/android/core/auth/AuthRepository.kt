package uz.edupulse.android.core.auth

import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.flow.Flow
import uz.edupulse.android.core.model.LoginRequest
import uz.edupulse.android.core.model.LoginResponseDto
import uz.edupulse.android.core.model.RefreshRequest
import uz.edupulse.android.core.model.VerifyTwoFactorRequest
import uz.edupulse.android.core.network.ApiResult
import uz.edupulse.android.core.network.EduPulseApi
import uz.edupulse.android.core.network.safeApiCall

@Singleton
class AuthRepository @Inject constructor(
    private val api: EduPulseApi,
    private val tokenStore: TokenStore,
) {
    val session: Flow<AuthSession?> = tokenStore.session

    fun currentSession(): AuthSession? = tokenStore.currentSession()

    suspend fun login(phone: String, password: String): ApiResult<LoginOutcome> =
        when (val result = safeApiCall { api.login(LoginRequest(phone.trim(), password)) }) {
            is ApiResult.Success -> result.data.toLoginOutcome()
            is ApiResult.Failure -> result
            ApiResult.NetworkUnavailable -> ApiResult.NetworkUnavailable
            ApiResult.Unauthorized -> ApiResult.Unauthorized
        }

    suspend fun verifyTwoFactor(tempToken: String, code: String): ApiResult<LoginOutcome> =
        when (val result = safeApiCall { api.verifyTwoFactor(VerifyTwoFactorRequest(tempToken, code.trim())) }) {
            is ApiResult.Success -> result.data.toLoginOutcome()
            is ApiResult.Failure -> result
            ApiResult.NetworkUnavailable -> ApiResult.NetworkUnavailable
            ApiResult.Unauthorized -> ApiResult.Unauthorized
        }

    suspend fun refresh(refreshToken: String): ApiResult<AuthSession> =
        when (val result = safeApiCall { api.refresh(RefreshRequest(refreshToken)) }) {
            is ApiResult.Success -> {
                val dto = result.data
                val user = dto.user ?: tokenStore.session.value?.user
                    ?: return ApiResult.Failure("AUTH_REFRESH_INVALID", "Refresh javobi to'liq emas")
                val access = dto.resolvedAccessToken ?: return ApiResult.Failure("AUTH_REFRESH_INVALID", "Access token kelmadi")
                val refresh = dto.resolvedRefreshToken ?: return ApiResult.Failure("AUTH_REFRESH_INVALID", "Refresh token kelmadi")
                val session = AuthSession(access, refresh, user)
                tokenStore.saveSession(session)
                ApiResult.Success(session)
            }
            is ApiResult.Failure -> result
            ApiResult.NetworkUnavailable -> ApiResult.NetworkUnavailable
            ApiResult.Unauthorized -> ApiResult.Unauthorized
        }

    suspend fun logout() {
        val refreshToken = tokenStore.blockingRefreshToken()
        if (!refreshToken.isNullOrBlank()) {
            runCatching { api.logout(RefreshRequest(refreshToken)) }
        }
        tokenStore.clear()
    }

    private suspend fun LoginResponseDto.toLoginOutcome(): ApiResult<LoginOutcome> {
        if (requires2FA) {
            val token = tempToken ?: return ApiResult.Failure("TWO_FACTOR_TOKEN_MISSING", "2FA token kelmadi")
            return ApiResult.Success(LoginOutcome.RequiresTwoFactor(token))
        }

        val access = resolvedAccessToken ?: return ApiResult.Failure("ACCESS_TOKEN_MISSING", "Access token kelmadi")
        val refresh = resolvedRefreshToken ?: return ApiResult.Failure("REFRESH_TOKEN_MISSING", "Refresh token kelmadi")
        val user = user ?: return ApiResult.Failure("USER_MISSING", "User ma'lumoti kelmadi")
        val session = AuthSession(access, refresh, user)
        tokenStore.saveSession(session)
        return ApiResult.Success(LoginOutcome.Authenticated(session))
    }
}
