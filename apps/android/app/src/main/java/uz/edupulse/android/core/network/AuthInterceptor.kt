package uz.edupulse.android.core.network

import javax.inject.Inject
import javax.inject.Singleton
import okhttp3.Interceptor
import okhttp3.Response
import uz.edupulse.android.core.auth.TokenStore

@Singleton
class AuthInterceptor @Inject constructor(
    private val tokenStore: TokenStore,
    private val refreshTokenClient: RefreshTokenClient,
) : Interceptor {
    private val refreshLock = Any()

    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val accessToken = tokenStore.blockingAccessToken()
        val authorized = original.newBuilder()
            .apply {
                if (!accessToken.isNullOrBlank()) header("Authorization", "Bearer $accessToken")
            }
            .build()

        val first = chain.proceed(authorized)
        if (first.code != 401 || accessToken.isNullOrBlank()) return first

        first.close()
        val newAccess = synchronized(refreshLock) {
            val latestAccess = tokenStore.blockingAccessToken()
            if (latestAccess != accessToken && !latestAccess.isNullOrBlank()) {
                latestAccess
            } else {
                val refreshToken = tokenStore.blockingRefreshToken() ?: return@synchronized null
                val refreshed = refreshTokenClient.refresh(refreshToken)
                val nextAccess = refreshed?.resolvedAccessToken
                val nextRefresh = refreshed?.resolvedRefreshToken
                if (!nextAccess.isNullOrBlank() && !nextRefresh.isNullOrBlank()) {
                    tokenStore.blockingSaveTokens(nextAccess, nextRefresh)
                    nextAccess
                } else {
                    null
                }
            }
        } ?: return chain.proceed(original)

        return chain.proceed(
            original.newBuilder()
                .header("Authorization", "Bearer $newAccess")
                .build(),
        )
    }
}
