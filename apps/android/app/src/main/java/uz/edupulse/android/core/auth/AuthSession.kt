package uz.edupulse.android.core.auth

import uz.edupulse.android.core.model.Role
import uz.edupulse.android.core.model.UserDto

data class AuthSession(
    val accessToken: String,
    val refreshToken: String,
    val user: UserDto,
)

sealed interface LoginOutcome {
    data class Authenticated(val session: AuthSession) : LoginOutcome
    data class RequiresTwoFactor(val tempToken: String) : LoginOutcome
}

fun Role.homeRoute(): String = when (this) {
    Role.SUPERADMIN -> "super/dashboard"
    Role.CENTER_ADMIN -> "admin/dashboard"
    Role.TEACHER -> "teacher/today"
    Role.STUDENT -> "student/dashboard"
    Role.PARENT -> "parent/dashboard"
}
