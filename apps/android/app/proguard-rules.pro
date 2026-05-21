-keep class kotlinx.serialization.** { *; }
-keepclassmembers class uz.edupulse.android.** {
    @kotlinx.serialization.Serializable *;
}
-dontwarn io.socket.**
-dontwarn okhttp3.**
-dontwarn okio.**
