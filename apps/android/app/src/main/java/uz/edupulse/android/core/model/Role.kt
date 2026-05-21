package uz.edupulse.android.core.model

import kotlinx.serialization.Serializable

@Serializable
enum class Role {
    SUPERADMIN,
    CENTER_ADMIN,
    TEACHER,
    STUDENT,
    PARENT,
}

@Serializable
enum class StudentStatus {
    ACTIVE,
    PAUSED,
    ARCHIVED,
}

@Serializable
enum class AttendanceStatus {
    PRESENT,
    ABSENT,
    LATE,
    EXCUSED,
}

@Serializable
enum class TaskStatus {
    PENDING,
    SUBMITTED,
    APPROVED,
    REJECTED,
    OVERDUE,
}

@Serializable
enum class TransactionType {
    MANUAL_GIVE,
    TASK_REWARD,
    STREAK_BONUS,
    CHALLENGE_REWARD,
    STORE_PURCHASE,
    ADMIN_ADJUSTMENT,
}

fun String.toRoleOrNull(): Role? = runCatching { Role.valueOf(this) }.getOrNull()
