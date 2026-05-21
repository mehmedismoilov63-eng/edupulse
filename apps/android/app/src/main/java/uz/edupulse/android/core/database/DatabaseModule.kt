package uz.edupulse.android.core.database

import android.content.Context
import androidx.room.Room
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {
    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): EduPulseDatabase =
        Room.databaseBuilder(
            context,
            EduPulseDatabase::class.java,
            "edupulse.db",
        ).build()

    @Provides
    fun provideCacheDao(database: EduPulseDatabase): CacheDao = database.cacheDao()

    @Provides
    fun providePendingMutationDao(database: EduPulseDatabase): PendingMutationDao = database.pendingMutationDao()
}
