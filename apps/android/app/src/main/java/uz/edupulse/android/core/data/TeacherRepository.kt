package uz.edupulse.android.core.data

import javax.inject.Inject
import javax.inject.Singleton
import java.util.UUID
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import uz.edupulse.android.core.database.PendingMutationDao
import uz.edupulse.android.core.database.PendingMutationEntity
import uz.edupulse.android.core.model.AttendanceItemRequest
import uz.edupulse.android.core.model.AttendanceStatus
import uz.edupulse.android.core.model.BulkCreateResultDto
import uz.edupulse.android.core.model.CreateBulkTasksRequest
import uz.edupulse.android.core.model.CreateTaskRequest
import uz.edupulse.android.core.model.GiveCoinsRequest
import uz.edupulse.android.core.model.GroupDto
import uz.edupulse.android.core.model.MarkAttendanceRequest
import uz.edupulse.android.core.model.ReviewTaskRequest
import uz.edupulse.android.core.model.StudentDto
import uz.edupulse.android.core.model.TaskDto
import uz.edupulse.android.core.network.ApiResult
import uz.edupulse.android.core.network.EduPulseApi
import uz.edupulse.android.core.network.safeApiCall
import uz.edupulse.android.core.network.safeUnitApiCall
import uz.edupulse.android.core.sync.AttendanceSyncWorker
import uz.edupulse.android.core.sync.SyncScheduler

@Singleton
class TeacherRepository @Inject constructor(
    private val api: EduPulseApi,
    private val pendingMutationDao: PendingMutationDao,
    private val syncScheduler: SyncScheduler,
    private val json: Json,
) {
    suspend fun groups(): ApiResult<List<GroupDto>> =
        safeApiCall { api.groups() }

    suspend fun students(groupId: String? = null, search: String? = null): ApiResult<List<StudentDto>> =
        safeApiCall { api.students(groupId, search) }

    suspend fun markAttendance(
        groupId: String,
        date: String,
        items: Map<String, AttendanceStatus>,
    ): ApiResult<Unit> {
        val request = MarkAttendanceRequest(
            groupId = groupId,
            date = date,
            items = items.map { (studentId, status) -> AttendanceItemRequest(studentId, status) },
        )

        val result = safeUnitApiCall { api.markAttendance(request) }
        if (result == ApiResult.NetworkUnavailable) {
            pendingMutationDao.enqueue(
                PendingMutationEntity(
                    id = UUID.randomUUID().toString(),
                    type = AttendanceSyncWorker.ATTENDANCE_MUTATION_TYPE,
                    payloadJson = json.encodeToString(request),
                    idempotencyKey = "$groupId:$date",
                    createdAt = System.currentTimeMillis(),
                ),
            )
            syncScheduler.enqueueAttendanceSync()
            return ApiResult.Success(Unit)
        }

        return result
    }

    suspend fun giveCoins(studentIds: List<String>, amount: Int, note: String?): ApiResult<Unit> =
        safeUnitApiCall { api.giveCoins(GiveCoinsRequest(studentIds, amount, note)) }

    suspend fun tasks(status: String? = null, studentId: String? = null): ApiResult<List<TaskDto>> =
        safeApiCall { api.teacherTasks(status, studentId) }

    suspend fun createTask(
        studentId: String,
        title: String,
        description: String?,
        coinReward: Int,
        deadline: String?,
    ): ApiResult<TaskDto> =
        safeApiCall {
            api.createTask(
                CreateTaskRequest(
                    studentId = studentId,
                    title = title,
                    description = description,
                    coinReward = coinReward,
                    deadline = deadline,
                ),
            )
        }

    suspend fun createBulkTasks(
        groupId: String,
        title: String,
        description: String?,
        coinReward: Int,
        deadline: String?,
    ): ApiResult<BulkCreateResultDto> =
        safeApiCall {
            api.createBulkTasks(
                CreateBulkTasksRequest(
                    groupId = groupId,
                    title = title,
                    description = description,
                    coinReward = coinReward,
                    deadline = deadline,
                ),
            )
        }

    suspend fun reviewTask(taskId: String, approved: Boolean, note: String?): ApiResult<TaskDto> =
        safeApiCall { api.reviewTask(taskId, ReviewTaskRequest(approved, note)) }
}
