package uz.edupulse.android.core.model

import kotlinx.serialization.Serializable

@Serializable
data class UserDto(
    val id: String,
    val email: String? = null,
    val phone: String? = null,
    val firstName: String,
    val lastName: String,
    val avatar: String? = null,
    val role: Role,
    val centerId: String? = null,
    val twoFactorEnabled: Boolean = false,
    val language: String = "uz",
)

@Serializable
data class AuthTokensDto(
    val accessToken: String,
    val refreshToken: String,
    val expiresIn: Int? = null,
)

@Serializable
data class LoginRequest(
    val phone: String,
    val password: String,
)

@Serializable
data class RefreshRequest(
    val refreshToken: String,
)

@Serializable
data class VerifyTwoFactorRequest(
    val tempToken: String,
    val code: String,
)

@Serializable
data class LoginResponseDto(
    val accessToken: String? = null,
    val refreshToken: String? = null,
    val tokens: AuthTokensDto? = null,
    val user: UserDto? = null,
    val requires2FA: Boolean = false,
    val tempToken: String? = null,
) {
    val resolvedAccessToken: String? get() = accessToken ?: tokens?.accessToken
    val resolvedRefreshToken: String? get() = refreshToken ?: tokens?.refreshToken
}

@Serializable
data class CenterDto(
    val id: String,
    val name: String,
    val slug: String,
    val logo: String? = null,
    val coinName: String = "EduCoin",
    val maxCoinPerGive: Int = 100,
    val dailyCoinLimit: Int = 500,
    val storeEnabled: Boolean = false,
    val streakEnabled: Boolean = true,
    val timezone: String = "Asia/Tashkent",
    val language: String = "uz",
)

@Serializable
data class StudentDto(
    val id: String,
    val userId: String,
    val centerId: String,
    val user: UserDto? = null,
    val status: StudentStatus = StudentStatus.ACTIVE,
    val coinBalance: Int = 0,
    val totalCoinsEarned: Int = 0,
    val currentLevel: Int = 1,
    val currentStreak: Int = 0,
    val longestStreak: Int = 0,
)

@Serializable
data class GroupDto(
    val id: String,
    val centerId: String,
    val name: String,
    val description: String? = null,
    val color: String? = null,
    val isActive: Boolean = true,
)

@Serializable
data class LevelDto(
    val level: Int,
    val name: String,
    val minCoins: Int,
    val color: String,
    val icon: String,
    val description: String? = null,
)

@Serializable
data class LevelSummaryDto(
    val current: LevelDto,
    val next: LevelDto? = null,
    val progress: Int = 0,
    val coinsToNext: Int = 0,
)

@Serializable
data class BadgeDto(
    val id: String? = null,
    val code: String,
    val name: String,
    val description: String? = null,
    val icon: String,
    val category: String,
    val conditionType: String,
    val conditionValue: Int,
    val earnedAt: String? = null,
)

@Serializable
data class GamificationMeDto(
    val coinBalance: Int = 0,
    val totalCoinsEarned: Int = 0,
    val currentStreak: Int = 0,
    val longestStreak: Int = 0,
    val tasksApproved: Int = 0,
    val level: LevelSummaryDto? = null,
    val badges: List<BadgeDto> = emptyList(),
)

@Serializable
data class TaskDto(
    val id: String,
    val centerId: String,
    val studentId: String,
    val groupId: String? = null,
    val title: String,
    val description: String? = null,
    val coinReward: Int,
    val status: TaskStatus,
    val deadline: String? = null,
    val submittedAt: String? = null,
    val submissionNote: String? = null,
    val reviewedAt: String? = null,
    val reviewNote: String? = null,
)

@Serializable
data class CoinTransactionDto(
    val id: String,
    val studentId: String,
    val type: TransactionType,
    val amount: Int,
    val balanceAfter: Int,
    val note: String? = null,
    val createdAt: String,
)

@Serializable
data class ProductDto(
    val id: String,
    val name: String,
    val description: String? = null,
    val images: List<String> = emptyList(),
    val price: Int,
    val stock: Int,
    val category: String? = null,
    val isActive: Boolean = true,
)

@Serializable
data class LeaderboardEntryDto(
    val rank: Int? = null,
    val studentId: String,
    val studentName: String? = null,
    val fullName: String? = null,
    val totalCoinsEarned: Int? = null,
    val totalEarned: Int? = null,
    val coins: Int? = null,
    val level: Int? = null,
) {
    val displayName: String get() = studentName ?: fullName ?: studentId
    val displayCoins: Int get() = totalCoinsEarned ?: totalEarned ?: coins ?: 0
}

@Serializable
data class MarkAttendanceRequest(
    val groupId: String,
    val date: String,
    val items: List<AttendanceItemRequest>,
)

@Serializable
data class AttendanceItemRequest(
    val studentId: String,
    val status: AttendanceStatus,
    val note: String? = null,
)

@Serializable
data class GiveCoinsRequest(
    val studentIds: List<String>,
    val amount: Int,
    val note: String? = null,
)

@Serializable
data class CreateTaskRequest(
    val studentId: String,
    val title: String,
    val description: String? = null,
    val coinReward: Int,
    val deadline: String? = null,
)

@Serializable
data class CreateBulkTasksRequest(
    val groupId: String,
    val title: String,
    val description: String? = null,
    val coinReward: Int,
    val deadline: String? = null,
)

@Serializable
data class SubmitTaskRequest(
    val note: String? = null,
)

@Serializable
data class ReviewTaskRequest(
    val approved: Boolean,
    val note: String? = null,
)

@Serializable
data class BulkCreateResultDto(
    val created: Int,
)

@Serializable
data class PurchaseRequest(
    val productId: String,
    val quantity: Int = 1,
)

@Serializable
data class PaginatedDto<T>(
    val items: List<T> = emptyList(),
    val total: Int? = null,
    val page: Int? = null,
    val limit: Int? = null,
)

@Serializable
data class NotificationEventDto(
    val id: String,
    val type: String,
    val title: String,
    val body: String,
)

@Serializable
sealed interface RealTimeEvent {
    @Serializable
    data class CoinReceived(val amount: Int, val balance: Int, val actorName: String, val note: String? = null) : RealTimeEvent

    @Serializable
    data class LevelUp(val newLevel: Int, val levelName: String, val icon: String) : RealTimeEvent

    @Serializable
    data class BadgeEarned(val badgeName: String, val badgeIcon: String) : RealTimeEvent

    @Serializable
    data class TaskSubmitted(
        val taskId: String,
        val studentId: String,
        val studentName: String,
        val taskTitle: String,
        val submittedAt: String,
        val note: String? = null,
    ) : RealTimeEvent

    @Serializable
    data class NotificationNew(val payload: NotificationEventDto) : RealTimeEvent
}
