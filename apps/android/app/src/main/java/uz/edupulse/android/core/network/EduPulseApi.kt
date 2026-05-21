package uz.edupulse.android.core.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query
import kotlinx.serialization.json.JsonElement
import uz.edupulse.android.core.model.CreateBulkTasksRequest
import uz.edupulse.android.core.model.CreateTaskRequest
import uz.edupulse.android.core.model.BulkCreateResultDto
import uz.edupulse.android.core.model.GamificationMeDto
import uz.edupulse.android.core.model.GiveCoinsRequest
import uz.edupulse.android.core.model.GroupDto
import uz.edupulse.android.core.model.LeaderboardEntryDto
import uz.edupulse.android.core.model.LoginRequest
import uz.edupulse.android.core.model.LoginResponseDto
import uz.edupulse.android.core.model.MarkAttendanceRequest
import uz.edupulse.android.core.model.ProductDto
import uz.edupulse.android.core.model.PurchaseRequest
import uz.edupulse.android.core.model.RefreshRequest
import uz.edupulse.android.core.model.ReviewTaskRequest
import uz.edupulse.android.core.model.StudentDto
import uz.edupulse.android.core.model.SubmitTaskRequest
import uz.edupulse.android.core.model.TaskDto
import uz.edupulse.android.core.model.UserDto
import uz.edupulse.android.core.model.VerifyTwoFactorRequest

interface EduPulseApi {
    @POST("auth/login")
    suspend fun login(@Body body: LoginRequest): Response<ApiEnvelope<LoginResponseDto>>

    @POST("auth/verify-2fa")
    suspend fun verifyTwoFactor(@Body body: VerifyTwoFactorRequest): Response<ApiEnvelope<LoginResponseDto>>

    @POST("auth/refresh")
    suspend fun refresh(@Body body: RefreshRequest): Response<ApiEnvelope<LoginResponseDto>>

    @POST("auth/logout")
    suspend fun logout(@Body body: RefreshRequest): Response<ApiEnvelope<JsonElement>>

    @GET("auth/me")
    suspend fun me(): Response<ApiEnvelope<UserDto>>

    @GET("gamification/my")
    suspend fun gamificationMe(): Response<ApiEnvelope<GamificationMeDto>>

    @GET("tasks/my")
    suspend fun myTasks(@Query("status") status: String? = null): Response<ApiEnvelope<List<TaskDto>>>

    @POST("tasks/{id}/submit")
    suspend fun submitTask(
        @Path("id") id: String,
        @Body body: SubmitTaskRequest,
    ): Response<ApiEnvelope<TaskDto>>

    @GET("tasks")
    suspend fun teacherTasks(
        @Query("status") status: String? = null,
        @Query("studentId") studentId: String? = null,
    ): Response<ApiEnvelope<List<TaskDto>>>

    @POST("tasks")
    suspend fun createTask(@Body body: CreateTaskRequest): Response<ApiEnvelope<TaskDto>>

    @POST("tasks/bulk")
    suspend fun createBulkTasks(@Body body: CreateBulkTasksRequest): Response<ApiEnvelope<BulkCreateResultDto>>

    @PATCH("tasks/{id}/review")
    suspend fun reviewTask(
        @Path("id") id: String,
        @Body body: ReviewTaskRequest,
    ): Response<ApiEnvelope<TaskDto>>

    @GET("groups")
    suspend fun groups(): Response<ApiEnvelope<List<GroupDto>>>

    @GET("students")
    suspend fun students(
        @Query("groupId") groupId: String? = null,
        @Query("search") search: String? = null,
    ): Response<ApiEnvelope<List<StudentDto>>>

    @POST("attendance/mark")
    suspend fun markAttendance(@Body body: MarkAttendanceRequest): Response<ApiEnvelope<JsonElement>>

    @POST("coins/give")
    suspend fun giveCoins(@Body body: GiveCoinsRequest): Response<ApiEnvelope<JsonElement>>

    @GET("leaderboard")
    suspend fun leaderboard(): Response<ApiEnvelope<List<LeaderboardEntryDto>>>

    @GET("store/products")
    suspend fun products(@Query("category") category: String? = null): Response<ApiEnvelope<List<ProductDto>>>

    @POST("store/purchase")
    suspend fun purchase(@Body body: PurchaseRequest): Response<ApiEnvelope<JsonElement>>
}
