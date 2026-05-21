package uz.edupulse.android.core.database

import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Database(
    entities = [
        CachedUserEntity::class,
        CachedStudentEntity::class,
        CachedGroupEntity::class,
        CachedTaskEntity::class,
        CachedTransactionEntity::class,
        PendingMutationEntity::class,
    ],
    version = 1,
    exportSchema = true,
)
abstract class EduPulseDatabase : RoomDatabase() {
    abstract fun cacheDao(): CacheDao
    abstract fun pendingMutationDao(): PendingMutationDao
}

@Entity(tableName = "cached_users")
data class CachedUserEntity(
    @PrimaryKey val id: String,
    val firstName: String,
    val lastName: String,
    val phone: String?,
    val role: String,
    val centerId: String?,
    val cachedAt: Long,
)

@Entity(tableName = "cached_students")
data class CachedStudentEntity(
    @PrimaryKey val id: String,
    val userId: String,
    val centerId: String,
    val fullName: String,
    val status: String,
    val coinBalance: Int,
    val totalCoinsEarned: Int,
    val currentLevel: Int,
    val currentStreak: Int,
    val cachedAt: Long,
)

@Entity(tableName = "cached_groups")
data class CachedGroupEntity(
    @PrimaryKey val id: String,
    val centerId: String,
    val name: String,
    val color: String?,
    val isActive: Boolean,
    val cachedAt: Long,
)

@Entity(tableName = "cached_tasks")
data class CachedTaskEntity(
    @PrimaryKey val id: String,
    val studentId: String,
    val groupId: String?,
    val title: String,
    val description: String?,
    val coinReward: Int,
    val status: String,
    val deadline: String?,
    val cachedAt: Long,
)

@Entity(tableName = "cached_transactions")
data class CachedTransactionEntity(
    @PrimaryKey val id: String,
    val studentId: String,
    val type: String,
    val amount: Int,
    val balanceAfter: Int,
    val note: String?,
    val createdAt: String,
    val cachedAt: Long,
)

@Entity(tableName = "pending_mutations")
data class PendingMutationEntity(
    @PrimaryKey val id: String,
    val type: String,
    val payloadJson: String,
    val idempotencyKey: String,
    val createdAt: Long,
    val retryCount: Int = 0,
    val lastError: String? = null,
)

@Dao
interface CacheDao {
    @Query("SELECT * FROM cached_users LIMIT 1")
    fun observeMe(): Flow<CachedUserEntity?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertUser(user: CachedUserEntity)

    @Query("SELECT * FROM cached_students ORDER BY fullName")
    fun observeStudents(): Flow<List<CachedStudentEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertStudents(students: List<CachedStudentEntity>)

    @Query("SELECT * FROM cached_groups WHERE isActive = 1 ORDER BY name")
    fun observeGroups(): Flow<List<CachedGroupEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertGroups(groups: List<CachedGroupEntity>)

    @Query("SELECT * FROM cached_tasks ORDER BY cachedAt DESC")
    fun observeTasks(): Flow<List<CachedTaskEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertTasks(tasks: List<CachedTaskEntity>)
}

@Dao
interface PendingMutationDao {
    @Query("SELECT * FROM pending_mutations ORDER BY createdAt")
    suspend fun pending(): List<PendingMutationEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun enqueue(entity: PendingMutationEntity)

    @Query("DELETE FROM pending_mutations WHERE id = :id")
    suspend fun delete(id: String)

    @Query("UPDATE pending_mutations SET retryCount = retryCount + 1, lastError = :error WHERE id = :id")
    suspend fun markFailed(id: String, error: String)
}
