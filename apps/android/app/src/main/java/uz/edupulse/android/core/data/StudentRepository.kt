package uz.edupulse.android.core.data

import javax.inject.Inject
import javax.inject.Singleton
import uz.edupulse.android.core.model.GamificationMeDto
import uz.edupulse.android.core.model.LeaderboardEntryDto
import uz.edupulse.android.core.model.ProductDto
import uz.edupulse.android.core.model.PurchaseRequest
import uz.edupulse.android.core.model.SubmitTaskRequest
import uz.edupulse.android.core.model.TaskDto
import uz.edupulse.android.core.network.ApiResult
import uz.edupulse.android.core.network.EduPulseApi
import uz.edupulse.android.core.network.safeApiCall
import uz.edupulse.android.core.network.safeUnitApiCall

@Singleton
class StudentRepository @Inject constructor(
    private val api: EduPulseApi,
) {
    suspend fun dashboard(): ApiResult<GamificationMeDto> =
        safeApiCall { api.gamificationMe() }

    suspend fun myTasks(status: String? = null): ApiResult<List<TaskDto>> =
        safeApiCall { api.myTasks(status) }

    suspend fun submitTask(id: String, note: String?): ApiResult<TaskDto> =
        safeApiCall { api.submitTask(id, SubmitTaskRequest(note)) }

    suspend fun leaderboard(): ApiResult<List<LeaderboardEntryDto>> =
        safeApiCall { api.leaderboard() }

    suspend fun products(category: String? = null): ApiResult<List<ProductDto>> =
        safeApiCall { api.products(category) }

    suspend fun purchase(productId: String, quantity: Int = 1): ApiResult<Unit> =
        safeUnitApiCall { api.purchase(PurchaseRequest(productId, quantity)) }
}
