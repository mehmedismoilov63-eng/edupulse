package uz.edupulse.android

import android.app.Application
import androidx.hilt.work.HiltWorkerFactory
import androidx.work.Configuration
import dagger.hilt.android.HiltAndroidApp
import javax.inject.Inject
import uz.edupulse.android.core.notifications.NotificationRenderer

@HiltAndroidApp
class EduPulseApp : Application(), Configuration.Provider {
    @Inject lateinit var workerFactory: HiltWorkerFactory
    @Inject lateinit var notificationRenderer: NotificationRenderer

    override fun onCreate() {
        super.onCreate()
        notificationRenderer.ensureChannels()
    }

    override fun getWorkManagerConfiguration(): Configuration =
        Configuration.Builder()
            .setWorkerFactory(workerFactory)
            .build()
}
