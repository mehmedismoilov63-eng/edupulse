package uz.edupulse.android.core.sync

import android.content.Context
import androidx.hilt.work.HiltWorker
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import dagger.assisted.Assisted
import dagger.assisted.AssistedInject
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.json.Json
import uz.edupulse.android.core.database.PendingMutationDao
import uz.edupulse.android.core.model.MarkAttendanceRequest
import uz.edupulse.android.core.network.ApiResult
import uz.edupulse.android.core.network.EduPulseApi
import uz.edupulse.android.core.network.safeUnitApiCall

@HiltWorker
class AttendanceSyncWorker @AssistedInject constructor(
    @Assisted appContext: Context,
    @Assisted params: WorkerParameters,
    private val pendingMutationDao: PendingMutationDao,
    private val api: EduPulseApi,
    private val json: Json,
) : CoroutineWorker(appContext, params) {
    override suspend fun doWork(): Result {
        val pending = pendingMutationDao.pending()
            .filter { it.type == ATTENDANCE_MUTATION_TYPE }

        var shouldRetry = false
        pending.forEach { mutation ->
            val payload = runCatching {
                json.decodeFromString<MarkAttendanceRequest>(mutation.payloadJson)
            }.getOrElse {
                pendingMutationDao.delete(mutation.id)
                return@forEach
            }

            when (val result = safeUnitApiCall { api.markAttendance(payload) }) {
                is ApiResult.Success -> pendingMutationDao.delete(mutation.id)
                is ApiResult.Failure -> {
                    pendingMutationDao.markFailed(mutation.id, result.message)
                    shouldRetry = true
                }
                ApiResult.NetworkUnavailable -> {
                    pendingMutationDao.markFailed(mutation.id, "Internet ulanmagan")
                    shouldRetry = true
                }
                ApiResult.Unauthorized -> {
                    pendingMutationDao.markFailed(mutation.id, "Sessiya tugagan")
                    shouldRetry = true
                }
            }
        }

        return if (shouldRetry) Result.retry() else Result.success()
    }

    companion object {
        const val UNIQUE_WORK_NAME = "attendance-sync"
        const val ATTENDANCE_MUTATION_TYPE = "MARK_ATTENDANCE"
    }
}
