# EduPulse Android

Kotlin + Jetpack Compose Android port scaffold for EduPulse.

## Import

Open this folder in Android Studio:

```text
apps/android
```

Create `local.properties` from `local.properties.example` and keep debug values for emulator:

```properties
API_BASE_URL_DEBUG=http://10.0.2.2:4000/api/v1/
WS_URL_DEBUG=http://10.0.2.2:4000
```

## Implemented

- Gradle Kotlin DSL Android project.
- Compose + Material 3 app shell.
- Hilt DI.
- Retrofit + OkHttp + kotlinx.serialization API layer.
- TokenStore + 401 refresh interceptor.
- Encrypted token/session storage with `EncryptedSharedPreferences`.
- Room cache and pending mutation tables.
- WorkManager-backed attendance retry queue.
- Socket.IO manager for real-time events.
- Foreground real-time snackbar wiring.
- Android notification channel and Android 13 notification permission request.
- Role-based navigation.
- Login + 2FA flow.
- Student dashboard, tasks, store screens.
- Teacher today screen with groups, attendance, coin give, task review.
- Admin, Parent, and Superadmin dashboard shells.
- Gamification level calculator unit test.

## Local backend

From the repo root:

```bash
pnpm dev:api
```

Swagger:

```text
http://localhost:4000/api/v1/docs
```

Seed user:

```text
+998901234567 / changeme123
```

## Build

This shell currently has an invalid `JAVA_HOME` (`C:\Program Files\Android\Android Studio\jbr`), so Gradle cannot run here until JDK 17 is installed or `JAVA_HOME` is fixed. The Android SDK is available at `C:\Users\MSI\AppData\Local\Android\Sdk` and `local.properties` is configured for it. Build from Android Studio or a terminal with JDK 17 configured:

```bash
./gradlew testDebugUnitTest
./gradlew assembleDebug
```
