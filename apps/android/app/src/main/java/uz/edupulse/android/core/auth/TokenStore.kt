package uz.edupulse.android.core.auth

import android.content.Context
import android.content.SharedPreferences
import androidx.core.content.edit
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.withContext
import uz.edupulse.android.core.model.Role
import uz.edupulse.android.core.model.UserDto

@Singleton
class TokenStore @Inject constructor(
    @ApplicationContext context: Context,
) {
    private val prefs: SharedPreferences = EncryptedSharedPreferences.create(
        context,
        "secure_auth_session",
        MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
    )

    private val _session = MutableStateFlow(readSession())
    val session: StateFlow<AuthSession?> = _session

    fun currentSession(): AuthSession? = _session.value

    fun blockingAccessToken(): String? = prefs.getString(ACCESS_TOKEN, null)

    fun blockingRefreshToken(): String? = prefs.getString(REFRESH_TOKEN, null)

    suspend fun saveSession(session: AuthSession) = withContext(Dispatchers.IO) {
        prefs.edit(commit = true) {
            putString(ACCESS_TOKEN, session.accessToken)
            putString(REFRESH_TOKEN, session.refreshToken)
            putString(USER_ID, session.user.id)
            putString(FIRST_NAME, session.user.firstName)
            putString(LAST_NAME, session.user.lastName)
            putString(PHONE, session.user.phone)
            putString(ROLE, session.user.role.name)
            putString(CENTER_ID, session.user.centerId)
        }
        _session.value = session
    }

    fun blockingSaveTokens(accessToken: String, refreshToken: String) {
        prefs.edit(commit = true) {
            putString(ACCESS_TOKEN, accessToken)
            putString(REFRESH_TOKEN, refreshToken)
        }
        _session.value = readSession()
    }

    suspend fun clear() = withContext(Dispatchers.IO) {
        prefs.edit(commit = true) { clear() }
        _session.value = null
    }

    private fun readSession(): AuthSession? {
        val access = prefs.getString(ACCESS_TOKEN, null) ?: return null
        val refresh = prefs.getString(REFRESH_TOKEN, null) ?: return null
        val id = prefs.getString(USER_ID, null) ?: return null
        val role = prefs.getString(ROLE, null)
            ?.let { runCatching { Role.valueOf(it) }.getOrNull() }
            ?: return null

        return AuthSession(
            accessToken = access,
            refreshToken = refresh,
            user = UserDto(
                id = id,
                phone = prefs.getString(PHONE, null),
                firstName = prefs.getString(FIRST_NAME, null).orEmpty(),
                lastName = prefs.getString(LAST_NAME, null).orEmpty(),
                role = role,
                centerId = prefs.getString(CENTER_ID, null),
            ),
        )
    }

    private companion object {
        const val ACCESS_TOKEN = "access_token"
        const val REFRESH_TOKEN = "refresh_token"
        const val USER_ID = "user_id"
        const val FIRST_NAME = "first_name"
        const val LAST_NAME = "last_name"
        const val PHONE = "phone"
        const val ROLE = "role"
        const val CENTER_ID = "center_id"
    }
}
