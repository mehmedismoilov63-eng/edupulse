# EduPulse Android Port Guide

> Auditoriya: EduPulse platformasining Android ilovasini Kotlin + Jetpack Compose asosida yaratadigan dasturchi yoki jamoa.
>
> Maqsad: mavjud NestJS + PostgreSQL backend va Next.js web tajribasini Android mijozga professional, xavfsiz va testlanadigan shaklda ko'chirish uchun kerakli kontekstni bitta joyga jamlash.
>
> Asosiy qaror: server mavjud holatda qoladi. Android yangi mijoz bo'ladi va REST + Socket.IO orqali integratsiya qiladi.

---

## 1. Executive Summary

EduPulse - o'quv markazlari uchun multi-tenant SaaS. Platforma o'quvchilarni coin, level, badge, streak, vazifa va do'kon orqali rag'batlantiradi. Android ilova web mijozdagi asosiy ish oqimlarini mobilga mos, offline-first va role-based tajribada qayta quradi.

MVP uchun eng yuqori qiymat beradigan scope:

1. Auth: login, 2FA login, refresh, logout, `me`.
2. Student: dashboard, tasks, achievements, store, leaderboard.
3. Teacher: today/my groups, attendance, coin give, tasks create/review.
4. Real-time: `coin:received`, `level:up`, `badge:earned`, `task:submitted`, `notification:new`.
5. Offline cache: `me`, students, my tasks, attendance month, last transactions.

Keyingi release'larda CENTER_ADMIN CRUD, FCM push, WorkManager mutation sync, Parent va Superadmin ekranlari kengaytiriladi.

---

## 2. Repo Va Server Haqiqati

Ushbu hujjat 2026-05-21 holatidagi repo fayllariga moslab yozildi.

Muhim manbalar:

- Backend: `apps/api/src/`
- Prisma schema: `apps/api/prisma/schema.prisma`
- Shared constants: `packages/shared/src/constants/index.ts`
- API prefix: `apps/api/src/main.ts` -> default `/api/v1`
- Swagger: `http://localhost:4000/api/v1/docs`
- Web dizayn referens: `apps/web/DESIGN_SYSTEM.md`
- Web components: `apps/web/src/components/`

Backend javoblari global `TransformInterceptor` orqali envelope shaklida qaytadi:

```json
{ "success": true, "data": {} }
```

Xatolar `HttpExceptionFilter` orqali qaytadi. Android client xato body formatini tolerant parse qilishi kerak, chunki ayrim NestJS exception'lar `message`ni string yoki array sifatida berishi mumkin.

---

## 3. Foydalanuvchi Rollari

| Rol            | Androiddagi asosiy vazifa                                         |
| -------------- | ----------------------------------------------------------------- |
| `SUPERADMIN`   | Platforma tenantlari, billing va global monitoring. MVPdan keyin. |
| `CENTER_ADMIN` | Markaz boshqaruvi: student, teacher, group, store, report. V1.1.  |
| `TEACHER`      | Guruh, davomat, coin berish, vazifa yaratish va review. MVP.      |
| `STUDENT`      | Coin, level, streak, vazifalar, achievement, store. MVP.          |
| `PARENT`       | Farzand dashboard/history/attendance/tasks. V2 yoki V1.2.         |

Multi-tenancy server tomonida `centerId` bilan himoyalangan. Android qo'shimcha tenant header yubormaydi; `centerId` JWT va `/auth/me` orqali keladi. UI faqat user roli va server qaytargan resource asosida imkoniyat ko'rsatadi. Asosiy permission darvozasi har doim server.

---

## 4. Android Texnik Standart

| Qatlam        | Tanlov                                                       | Standart                               |
| ------------- | ------------------------------------------------------------ | -------------------------------------- |
| Til           | Kotlin                                                       | Coroutines, Flow, null-safety          |
| UI            | Jetpack Compose + Material 3                                 | Single Activity                        |
| Arxitektura   | MVVM + Repository + UseCase                                  | UI state immutable                     |
| DI            | Hilt                                                         | Singleton network/db/token manager     |
| Network       | Retrofit + OkHttp + kotlinx.serialization                    | JSON, typed DTO                        |
| Local DB      | Room                                                         | Offline read cache + pending mutations |
| Token storage | Encrypted DataStore yoki EncryptedSharedPreferences          | Refresh token encrypted                |
| Real-time     | `io.socket:socket.io-client`                                 | WebSocket transport                    |
| Image         | Coil                                                         | Compose image loading                  |
| Background    | WorkManager                                                  | Retryable sync jobs                    |
| Push          | Firebase Cloud Messaging                                     | Server endpoint kerak                  |
| Tests         | JUnit, coroutines-test, Turbine, MockWebServer, Compose Test | MVP gate                               |
| Minimum SDK   | 26                                                           | Android 8+                             |
| Target SDK    | 35 yoki joriy Play requirement                               | Release oldidan tekshiriladi           |

Tavsiya etilgan package naming:

```text
uz.edupulse.android
```

---

## 5. Tavsiya Etilgan Modul Tuzilmasi

Android loyihasi alohida repository yoki `apps/android` sifatida yuritilishi mumkin. Monorepo ichida saqlansa:

```text
apps/android/
  app/
  core/
    auth/
    common/
    data/
    database/
    designsystem/
    domain/
    network/
    realtime/
    sync/
  feature-auth/
  feature-student/
  feature-teacher/
  feature-admin/
  feature-parent/
  feature-store/
  feature-gamification/
```

Qatlam qoidasi:

```text
feature-* -> core/domain -> core/data -> core/network|database
feature-* -> core/designsystem
core/network and core/database do not depend on feature modules
```

DTO va domain model alohida bo'ladi:

```text
Network DTO -> mapper -> Domain model -> UI model
Room entity -> mapper -> Domain model
```

Bu yondashuv backend contract o'zgarganda UIga kamroq zarba beradi.

---

## 6. Build Configuration

Debug:

```properties
API_BASE_URL_DEBUG=http://10.0.2.2:4000/api/v1/
WS_URL_DEBUG=http://10.0.2.2:4000
```

Release:

```properties
API_BASE_URL_RELEASE=https://api.example.com/api/v1/
WS_URL_RELEASE=https://api.example.com
```

Android Gradle config:

```kotlin
buildConfigField("String", "API_BASE_URL", "\"${apiBaseUrl}\"")
buildConfigField("String", "WS_URL", "\"${wsUrl}\"")
```

OkHttp debugda logging yoqiladi, release'da token va shaxsiy ma'lumotlar log qilinmaydi.

---

## 7. Domain Model Snapshot

Prisma schema asosiy entity'lari:

```text
User:
  id, email?, phone?, firstName, lastName, avatar?, role, centerId?,
  isActive, emailVerified, twoFactorEnabled, telegramChatId?,
  telegramLinked, language, darkMode, pushTokens[], lastLoginAt,
  createdAt, updatedAt
```

```text
Center:
  id, name, slug, logo?, phone?, email?, address?,
  status ACTIVE|TRIAL|SUSPENDED|BLOCKED|ARCHIVED,
  plan STARTER|PROFESSIONAL|ENTERPRISE,
  trialEndsAt?, licenseStart?, licenseEnd?,
  maxCoinPerGive, dailyCoinLimit, coinName,
  workStartTime, workEndTime, restDays[],
  storeEnabled, streakEnabled, weeklyReportDay, weeklyReportTime,
  timezone, language, createdAt, updatedAt
```

```text
Student:
  id, userId, centerId, birthDate?, status ACTIVE|PAUSED|ARCHIVED,
  note?, coinBalance, totalCoinsEarned, currentLevel,
  currentStreak, longestStreak, lastAttendanceDate?,
  portfolioSlug?, portfolioPublic, portfolioSections[],
  createdAt, updatedAt
```

```text
Teacher:
  id, userId, centerId, specialization?, isActive, createdAt, updatedAt
```

```text
Group:
  id, centerId, name, description?, color?, isActive, createdAt, updatedAt
```

```text
StudentGroup:
  id, studentId, groupId, joinedAt, leftAt?
  unique(studentId, groupId)
```

```text
TeacherGroup:
  id, teacherId, groupId, isPrimary, assignedAt
  unique(teacherId, groupId)
```

```text
CoinTransaction:
  id, centerId, studentId, actorId?,
  type MANUAL_GIVE|TASK_REWARD|STREAK_BONUS|CHALLENGE_REWARD|STORE_PURCHASE|ADMIN_ADJUSTMENT,
  amount, balanceAfter, note?, referenceId?, referenceType?, createdAt
```

```text
Attendance:
  id, centerId, studentId, groupId, markedById?,
  date, status PRESENT|ABSENT|LATE|EXCUSED, note?,
  createdAt, updatedAt
  unique(studentId, groupId, date)
```

```text
Task:
  id, centerId, studentId, groupId?, createdById,
  title, description?, coinReward,
  status PENDING|SUBMITTED|APPROVED|REJECTED|OVERDUE,
  deadline?, reviewedAt?, reviewNote?,
  submittedAt?, submissionNote?, createdAt, updatedAt
```

```text
Store:
  Product(id, centerId, name, description?, images[], price, stock, category?, isActive)
  Order(id, studentId, productId, quantity, totalCoins, status, deliveredAt?, cancelledAt?, cancelNote?)
```

Kotlin model qoidalari:

- `Instant` - `createdAt`, `updatedAt`, `deadline`, `submittedAt`.
- `LocalDate` - attendance `date`, holiday `date`.
- `enum class` - backend enumlari bilan bir xil nomda.
- Unknown enum qiymatlari uchun crash qilmaslik kerak. Release client eski bo'lishi mumkin.

---

## 8. Auth Flow

### 8.1 Login

Endpoint:

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "phone": "+998901234567", "password": "changeme123" }
```

Oddiy javob:

```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "user": { "id": "...", "role": "STUDENT", "centerId": "..." }
  }
}
```

2FA yoqilgan bo'lsa:

```json
{
  "success": true,
  "data": {
    "requires2FA": true,
    "tempToken": "..."
  }
}
```

Login 2FA verify endpointi repo bo'yicha:

```http
POST /api/v1/auth/verify-2fa
{ "tempToken": "...", "code": "123456" }
```

Eslatma: `/auth/2fa/verify` login uchun emas, setup paytidagi code tasdiqlash uchun ishlatiladi.

### 8.2 Refresh

```http
POST /api/v1/auth/refresh
{ "refreshToken": "..." }
```

Refresh token rotate qilinadi. Android yangi `accessToken` va `refreshToken`ni atomik saqlaydi. Agar refresh ham 401/403 qaytsa:

1. tokenlar o'chiriladi;
2. socket disconnect qilinadi;
3. local sensitive cache invalidatsiya qilinadi;
4. user login screen'ga yuboriladi.

### 8.3 Token Saqlash

Professional default:

- Access token: memory cache + encrypted persistent fallback.
- Refresh token: encrypted storage only.
- Token update: `Mutex` bilan himoyalangan.
- Bir vaqtda 5 request 401 olsa ham faqat bitta refresh ishlaydi.

Interceptor konsepti:

```kotlin
class AuthInterceptor @Inject constructor(
    private val tokenStore: TokenStore,
    private val authenticator: TokenAuthenticator
) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val access = tokenStore.currentAccessToken()
        val request = chain.request().newBuilder()
            .apply { if (!access.isNullOrBlank()) header("Authorization", "Bearer $access") }
            .build()

        val response = chain.proceed(request)
        if (response.code != 401) return response

        response.close()
        val newAccess = authenticator.refreshOrNull() ?: return response
        return chain.proceed(
            request.newBuilder()
                .header("Authorization", "Bearer $newAccess")
                .build()
        )
    }
}
```

---

## 9. REST API Katalogi

Base URL:

```text
Debug:   http://10.0.2.2:4000/api/v1
Swagger: http://localhost:4000/api/v1/docs
```

### Auth

| Method | Path                                | Role   | Izoh                          |
| ------ | ----------------------------------- | ------ | ----------------------------- |
| POST   | `/auth/login`                       | Public | Phone + password              |
| POST   | `/auth/verify-2fa`                  | Public | Login jarayonidagi 2FA        |
| POST   | `/auth/refresh`                     | Public | Access/refresh rotate         |
| POST   | `/auth/forgot-password`             | Public | Email orqali reset            |
| POST   | `/auth/reset-password`              | Public | Reset token bilan yangi parol |
| POST   | `/auth/logout`                      | Auth   | Refresh token revoke          |
| GET    | `/auth/me`                          | Auth   | Joriy user                    |
| PATCH  | `/auth/change-password`             | Auth   | Parol almashtirish            |
| POST   | `/auth/2fa/setup`                   | Auth   | QR/secret yaratish            |
| POST   | `/auth/2fa/verify`                  | Auth   | Setup code tasdiqlash         |
| DELETE | `/auth/2fa/disable`                 | Auth   | 2FA o'chirish                 |
| POST   | `/auth/2fa/backup-codes/regenerate` | Auth   | Backup kodlar                 |
| GET    | `/auth/sessions`                    | Auth   | Sessiyalar                    |
| DELETE | `/auth/sessions/:id`                | Auth   | Bitta sessiyani revoke        |
| DELETE | `/auth/sessions`                    | Auth   | Barcha sessiyalarni revoke    |

### Students

| Method | Path                            | Role                                   | Izoh                                           |
| ------ | ------------------------------- | -------------------------------------- | ---------------------------------------------- |
| GET    | `/students`                     | CENTER_ADMIN, TEACHER                  | List, filter: search/status/groupId/page/limit |
| POST   | `/students`                     | CENTER_ADMIN                           | Yaratish                                       |
| POST   | `/students/import`              | CENTER_ADMIN                           | CSV import                                     |
| GET    | `/students/:id`                 | Auth role checks                       | Detail                                         |
| GET    | `/students/:id/tasks`           | CENTER_ADMIN, TEACHER, STUDENT, PARENT | Student tasks                                  |
| PATCH  | `/students/:id`                 | CENTER_ADMIN                           | Edit                                           |
| PATCH  | `/students/:id/status`          | CENTER_ADMIN                           | Status update                                  |
| POST   | `/students/:id/groups`          | CENTER_ADMIN                           | Guruhga qo'shish                               |
| DELETE | `/students/:id/groups/:groupId` | CENTER_ADMIN                           | Guruhdan chiqarish                             |
| GET    | `/students/:id/stats`           | Auth role checks                       | Statistika                                     |

### Teachers, Groups, Parents

| Resource | Asosiy endpointlar                                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Teachers | `GET/POST /teachers`, `GET/PATCH/DELETE /teachers/:id`, `GET /teachers/ranking`, `GET /teachers/:id/stats`                                                      |
| Groups   | `GET/POST /groups`, `GET/PATCH/DELETE /groups/:id`, `POST /groups/:id/teachers`, `GET /groups/:id/stats`                                                        |
| Parents  | `GET/POST /parents`, `GET /parents/my-children`, `GET/PATCH/DELETE /parents/:id`, `POST /parents/:id/link-child`, `DELETE /parents/:id/unlink-child/:studentId` |

### Coins

| Method | Path                     | Role                  | Body/Query                          |
| ------ | ------------------------ | --------------------- | ----------------------------------- |
| POST   | `/coins/give`            | TEACHER, CENTER_ADMIN | `{ studentIds: [], amount, note? }` |
| POST   | `/coins/adjust`          | CENTER_ADMIN          | `{ studentId, amount, reason }`     |
| GET    | `/coins/transactions`    | CENTER_ADMIN          | `limit`, `studentId`, `type`        |
| GET    | `/coins/stats`           | CENTER_ADMIN          | Center stats                        |
| GET    | `/coins/my/transactions` | STUDENT, PARENT       | Own/child transactions              |

### Attendance

| Method | Path                                     | Role                                   | Body/Query                                                 |
| ------ | ---------------------------------------- | -------------------------------------- | ---------------------------------------------------------- |
| POST   | `/attendance/mark`                       | TEACHER, CENTER_ADMIN                  | `{ groupId, date, items: [{ studentId, status, note? }] }` |
| GET    | `/attendance/group/:groupId/today`       | TEACHER, CENTER_ADMIN                  | Today records                                              |
| GET    | `/attendance/group/:groupId`             | TEACHER, CENTER_ADMIN                  | `date=YYYY-MM-DD`                                          |
| GET    | `/attendance/group/:groupId/stats`       | TEACHER, CENTER_ADMIN                  | Group stats                                                |
| GET    | `/attendance/student/:studentId/monthly` | TEACHER, CENTER_ADMIN, PARENT, STUDENT | `year`, `month`                                            |
| PATCH  | `/attendance/:id`                        | TEACHER, CENTER_ADMIN                  | `{ status, note? }`                                        |

Davomat idempotency:

- DB unique: `(studentId, groupId, date)`.
- Qayta belgilash statusni yangilaydi.
- Streak/bonus faqat yangi attendance yozuvda berilishi kerak.
- Teacher faqat o'z TeacherGroup scope'idagi group/student bilan ishlaydi.

### Tasks

| Method | Path                | Role                                   | Izoh                            |
| ------ | ------------------- | -------------------------------------- | ------------------------------- |
| POST   | `/tasks`            | TEACHER, CENTER_ADMIN                  | Bitta task                      |
| POST   | `/tasks/bulk`       | TEACHER, CENTER_ADMIN                  | Group bo'yicha bulk             |
| GET    | `/tasks`            | TEACHER, CENTER_ADMIN                  | `status`, `studentId`           |
| GET    | `/tasks/my`         | STUDENT                                | `status`                        |
| GET    | `/tasks/:id`        | TEACHER, CENTER_ADMIN, STUDENT, PARENT | Detail                          |
| PATCH  | `/tasks/:id/review` | TEACHER, CENTER_ADMIN                  | `{ approved, note? }`           |
| POST   | `/tasks/:id/submit` | STUDENT                                | `{ note? }`                     |
| DELETE | `/tasks/:id`        | TEACHER, CENTER_ADMIN                  | Approved task delete qilinmaydi |

State machine:

```text
PENDING -> SUBMITTED -> APPROVED
                    -> REJECTED
```

Student submit coin bermaydi. Coin faqat approve paytida `TASK_REWARD` sifatida beriladi.

### Gamification

| Method | Path                           | Role         | Izoh                       |
| ------ | ------------------------------ | ------------ | -------------------------- |
| GET    | `/gamification/levels`         | Public/Auth  | Default yoki center levels |
| GET    | `/gamification/badges`         | Auth         | Badges                     |
| POST   | `/gamification/badges`         | CENTER_ADMIN | Create                     |
| DELETE | `/gamification/badges/:id`     | CENTER_ADMIN | Soft delete                |
| GET    | `/gamification/challenges`     | Auth         | Challenges                 |
| POST   | `/gamification/challenges`     | CENTER_ADMIN | Create                     |
| PATCH  | `/gamification/challenges/:id` | CENTER_ADMIN | Update                     |
| DELETE | `/gamification/challenges/:id` | CENTER_ADMIN | Delete                     |
| GET    | `/gamification/my`             | STUDENT      | My gamification summary    |

### Store

| Method | Path                       | Role                  | Izoh                   |
| ------ | -------------------------- | --------------------- | ---------------------- |
| GET    | `/store/products`          | Auth                  | `category?`            |
| POST   | `/store/products`          | CENTER_ADMIN          | Create product         |
| PATCH  | `/store/products/:id`      | CENTER_ADMIN          | Edit product           |
| DELETE | `/store/products/:id`      | CENTER_ADMIN          | Soft delete            |
| POST   | `/store/purchase`          | STUDENT               | Atomic purchase        |
| GET    | `/store/orders`            | CENTER_ADMIN, TEACHER | Orders                 |
| GET    | `/store/my-orders`         | STUDENT               | My orders              |
| PATCH  | `/store/orders/:id/status` | CENTER_ADMIN, TEACHER | Confirm/deliver/cancel |

### Qo'shimcha Modullar

| Modul         | Endpointlar                                                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard     | `/dashboard/today`, `/dashboard/top-students`, `/dashboard/top-teachers`, `/dashboard/charts/coins`, `/dashboard/charts/attendance`, `/dashboard/charts/groups`, `/dashboard/alerts` |
| Leaderboard   | `GET /leaderboard`                                                                                                                                                                   |
| Portfolio     | `GET /portfolio/public/:slug`, `GET/PATCH /portfolio/me`                                                                                                                             |
| Schedule      | `GET/POST /schedule`, `GET /schedule/teacher/:teacherId`, `GET /schedule/group/:groupId`, `PATCH/DELETE /schedule/:id`, holidays                                                     |
| Reports       | `/reports/attendance`, `/reports/coins`, `/reports/teachers`, `/reports/student/:id`, `/reports/weekly`                                                                              |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`, `DELETE /notifications/:id`                               |
| Telegram      | `POST /telegram/link`, `DELETE /telegram/link`                                                                                                                                       |
| Uploads       | `POST /uploads/avatar`, `POST /uploads/center/:id/logo`, `POST /uploads/product/:id/image`                                                                                           |

---

## 10. API Client Standarti

Kotlin response wrapper:

```kotlin
@Serializable
data class ApiEnvelope<T>(
    val success: Boolean,
    val data: T? = null,
    val meta: Map<String, JsonElement>? = null,
    val message: String? = null,
    val error: ApiError? = null,
)

@Serializable
data class ApiError(
    val code: String? = null,
    val message: JsonElement? = null,
)

sealed interface ApiResult<out T> {
    data class Success<T>(val data: T, val meta: Map<String, JsonElement>? = null) : ApiResult<T>
    data class Failure(val code: String, val message: String, val httpCode: Int? = null) : ApiResult<Nothing>
    data object NetworkUnavailable : ApiResult<Nothing>
    data object Unauthorized : ApiResult<Nothing>
}
```

Repository qoidasi:

- Retrofit service hech qachon to'g'ridan-to'g'ri UIga chiqmaydi.
- Repository `ApiResult` yoki domain exception qaytaradi.
- ViewModel UI-friendly `UiState` yaratadi.
- Pagination meta mavjud bo'lsa, repository next page uchun cursor/page state saqlaydi.

---

## 11. Real-Time Socket.IO

Ulanish:

```text
WS_URL_DEBUG=http://10.0.2.2:4000
Auth: handshake.auth.token = accessToken
Transport: websocket
```

Server socket rooms:

- `user:<userId>`
- `center:<centerId>`
- service metodlarida `group:<groupId>` ham emit qilinadi.

Server -> Android events:

| Event                 | Receiver          | Payload                                                             |
| --------------------- | ----------------- | ------------------------------------------------------------------- |
| `coin:received`       | Student + parents | `{ amount, balance, actorName, note? }`                             |
| `level:up`            | Student + parents | `{ newLevel, levelName, icon }`                                     |
| `badge:earned`        | Student + parents | `{ badgeName, badgeIcon }`                                          |
| `attendance:marked`   | Group room        | `{ studentId, status }`                                             |
| `leaderboard:updated` | Center room       | `{ top10 }`                                                         |
| `task:submitted`      | Teacher creator   | `{ taskId, studentId, studentName, taskTitle, submittedAt, note? }` |
| `notification:new`    | User              | `{ id, type, title, body }`                                         |

Android `SocketManager`:

```kotlin
@Singleton
class SocketManager @Inject constructor(
    private val tokenStore: TokenStore,
    private val json: Json,
) {
    private val _events = MutableSharedFlow<RealTimeEvent>(extraBufferCapacity = 64)
    val events: SharedFlow<RealTimeEvent> = _events.asSharedFlow()

    fun connect() {
        val opts = IO.Options().apply {
            auth = mapOf("token" to tokenStore.currentAccessToken())
            transports = arrayOf("websocket")
            reconnection = true
        }
        val socket = IO.socket(BuildConfig.WS_URL, opts)
        socket.on("coin:received") { args ->
            decode<CoinReceived>(args)?.let { _events.tryEmit(RealTimeEvent.CoinReceived(it)) }
        }
        socket.connect()
    }
}
```

Token refreshdan keyin socket reconnect qilinadi. Logout paytida socket `off()` + `disconnect()`.

---

## 12. Business Logic

### Coin Engine

- Har coin harakati append-only `CoinTransaction`.
- `Student.coinBalance` va transaction bitta DB transactionda.
- `amount` spend uchun manfiy bo'lishi mumkin.
- `Center.maxCoinPerGive` default 100.
- `Center.dailyCoinLimit` default 500. Backendda bu limit to'liq enforcement qilinmagan bo'lishi mumkin; Android UI warning ko'rsatishi mumkin, lekin serverni almashtirmaydi.
- Coin berilgandan keyin level/badge check ishlaydi.

### Level Hisoblash

Default levels `packages/shared/src/constants/index.ts`:

| Level |     Name | Min coins | Description |
| ----- | -------: | --------: | ----------- |
| 1     |   Bronze |         0 | Boshlovchi  |
| 2     |   Silver |       100 | Tirishqoq   |
| 3     |     Gold |       300 | Yetuk       |
| 4     | Platinum |       600 | Mahoratli   |
| 5     |  Diamond |      1200 | Mutaxassis  |
| 6     |   Legend |      2000 | Afsona      |

Android helper:

```kotlin
fun calculateLevel(totalCoins: Int, levels: List<LevelConfig>): LevelProgress {
    var current = levels.first()
    var next: LevelConfig? = levels.getOrNull(1)

    levels.forEachIndexed { index, level ->
        if (totalCoins >= level.minCoins) {
            current = level
            next = levels.getOrNull(index + 1)
        }
    }

    val progress = next?.let {
        ((totalCoins - current.minCoins).toFloat() / (it.minCoins - current.minCoins) * 100f)
            .coerceIn(0f, 100f)
    } ?: 100f

    return LevelProgress(current = current, next = next, progress = progress)
}
```

### Badge Progress

Condition types:

- `TOTAL_COINS`: `totalCoinsEarned >= conditionValue`
- `STREAK`: `currentStreak >= conditionValue`
- `TASKS_DONE`: approved task count
- `PERFECT_MONTH`, `TOP_3_WEEK`, `TOP_1_MONTH`, `TOP_1_ALLTIME`: server-centric, UI progress tolerant bo'lishi kerak.

### Streak

- `PRESENT` va `LATE`: streak oshadi.
- `ABSENT`: streak 0.
- `EXCUSED`: streak o'zgarmaydi.
- Cron/server job dam olish kunlarini hisobga olishi kerak.

Streak bonuslar:

| Kun | Bonus | Message                    |
| --: | ----: | -------------------------- |
|   5 |    +2 | Kichik rag'bat             |
|  10 |    +5 | O'rta rag'bat              |
|  20 |   +10 | Katta rag'bat              |
|  30 |   +20 | Oy davomida har kuni keldi |
|  60 |   +50 | Temir iroda!               |

### Task Workflow

```text
Teacher/Admin creates task
Student submits task
Teacher/Admin reviews
approved=true  -> APPROVED + coin reward
approved=false -> REJECTED
```

Android UI:

- Student task card submitdan keyin optimistic `SUBMITTED` bo'lishi mumkin, lekin network failure bo'lsa revert qilinadi.
- Teacher review screen approve/reject actionlari double-tapdan himoyalanadi.
- Approved task delete tugmasi ko'rsatilmaydi.

### Store Purchase

Purchase serverda atomik:

```text
stock--, balance--, order create, negative transaction create
```

Android:

- Product detailda stock fresh fetch qilinadi.
- Purchase tugmasi loading holatda bloklanadi.
- 409/400 balance yoki stock xatosi foydalanuvchiga aniq ko'rsatiladi.
- Cancel/refund oqimida order list invalidatsiya qilinadi.

---

## 13. Offline-First Strategiya

Room read-side cache:

| Entity                   | Cache  |      TTL | Sabab                   |
| ------------------------ | ------ | -------: | ----------------------- |
| Me/User                  | Ha     |  Session | Shell va navigation     |
| Students                 | Ha     |  12 soat | Attendance/teacher flow |
| Groups                   | Ha     |  12 soat | Teacher/admin scope     |
| Tasks my/list            | Ha     |   1 soat | Student offline read    |
| CoinTransactions last 50 | Ha     |   1 soat | History tez ochilishi   |
| Attendance month         | Ha     |  24 soat | Calendar                |
| Products                 | Qisman | 5 daqiqa | Stock fresh kerak       |
| Leaderboard              | Yo'q   |        0 | Har safar fresh         |

Repository pattern:

```kotlin
fun observeStudents(groupId: String?): Flow<LoadState<List<Student>>> =
    dao.observeStudents(groupId)
        .map { LoadState.Data(it.map(StudentEntity::toDomain)) }
        .onStart {
            emit(LoadState.Loading)
            refreshStudents(groupId)
        }
```

Pending mutation table:

```text
PendingMutation:
  id, type, payloadJson, idempotencyKey, createdAt, retryCount, lastError
```

MVPda pending mutation faqat attendance uchun tavsiya qilinadi. Coin give va store purchase offline queue qilinmaydi, chunki balans/stock real-time consistency talab qiladi.

---

## 14. Navigation

Start:

```text
splash -> login yoki role home
```

Role home:

```kotlin
fun roleHome(role: Role): String = when (role) {
    Role.SUPERADMIN -> "super/dashboard"
    Role.CENTER_ADMIN -> "admin/dashboard"
    Role.TEACHER -> "teacher/today"
    Role.STUDENT -> "student/dashboard"
    Role.PARENT -> "parent/dashboard"
}
```

Graph:

```text
auth/
  login
  verify-2fa
  forgot-password

student/
  dashboard
  tasks
  achievements
  leaderboard
  store
  portfolio

teacher/
  today
  groups
  attendance
  coins
  tasks
  leaderboard

admin/
  dashboard
  students
  teachers
  parents
  groups
  schedule
  attendance
  tasks
  store
  gamification
  reports
  settings
```

Back stack qoidasi:

- Logout -> `popUpTo(root) { inclusive = true }`.
- Role switch yo'q.
- Deep link auth talab qilsa, login so'ng requested route'ga qaytishi mumkin.

---

## 15. Design System Port

Web brand: "Royal Mint museum + Penguin Classics + field journal".

Ranglar:

| Token     | Hex       | Ishlatilishi             |
| --------- | --------- | ------------------------ |
| Forest    | `#0D6E54` | Primary                  |
| Coin Gold | `#C89018` | Bitta asosiy foil moment |
| Burnished | `#A37414` | Gold shadow/detail       |
| Vellum    | `#F5EFE4` | Surface                  |
| Ink       | `#1C1917` | Text                     |

Typography:

- Fraunces: sarlavha, level label.
- Geist: body/UI.
- JetBrains Mono: coin balance, stats.

Compose komponentlari:

- `EduPulseTheme`
- `LevelShield`
- `FoilBadge`
- `CoinPill`
- `StreakChip`
- `MetricCard`
- `ChronicleSection`
- `EmptyState`

Mobile design qoidalari:

- Dashboard birinchi ekranida coin balance, level progress va streak darhol ko'rinsin.
- Teacher attendance screen bir qo'l bilan ishlatishga qulay bo'lsin.
- Har sahifada faqat bitta gold/foil emphasis.
- Skeleton loading ishlatilsin; full-screen spinner faqat auth/splashda.
- Error state retry action bilan chiqsin.

---

## 16. Permission Matrix

| Resource             | SUPERADMIN | CENTER_ADMIN | TEACHER           | STUDENT  | PARENT     |
| -------------------- | ---------- | ------------ | ----------------- | -------- | ---------- |
| Student list         | any center | own center   | own groups        | own only | child only |
| Student create/edit  | yes        | yes          | no                | no       | no         |
| Coin give            | yes        | yes          | own group student | no       | no         |
| Coin transactions    | yes        | yes          | no                | own      | child      |
| Attendance mark      | yes        | yes          | own group         | no       | no         |
| Task create/review   | yes        | yes          | own group student | no       | no         |
| Task submit          | no         | no           | no                | own task | no         |
| Store CRUD           | no         | yes          | no                | no       | no         |
| Store purchase       | no         | no           | no                | yes      | no         |
| Store orders manage  | no         | yes          | yes               | no       | no         |
| Badge/challenge CRUD | no         | yes          | no                | no       | no         |
| Center settings      | yes        | yes          | no                | no       | no         |
| Tenant management    | yes        | no           | no                | no       | no         |

Android permission checks faqat UX uchun. 403 kelganda app "Ruxsat yo'q" holatini chiroyli ko'rsatadi va cache'ni majburan to'g'ri deb hisoblamaydi.

---

## 17. Push Notification Rejasi

Repo schema'da `User.pushTokens String[]` mavjud, lekin alohida device token endpoint hali controllerlar orasida ko'rinmaydi. FCM uchun server qo'shimchasi:

```http
POST /api/v1/devices/fcm-token
Authorization: Bearer <token>

{ "token": "...", "platform": "android", "deviceId": "..." }
```

Android:

```kotlin
class EduPulseFcmService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        workManager.enqueue(RegisterFcmTokenWork.create(token))
    }

    override fun onMessageReceived(message: RemoteMessage) {
        val title = message.notification?.title ?: message.data["title"] ?: return
        val body = message.notification?.body ?: message.data["body"].orEmpty()
        notificationRenderer.show(title, body, message.data)
    }
}
```

Foregroundda Socket.IO asosiy kanal. Background/terminated holatda FCM kerak.

---

## 18. i18n

Tillar:

- `uz` default
- `ru`
- `en`

Android resource structure:

```text
res/values/strings.xml       -> uz fallback
res/values-ru/strings.xml
res/values-en/strings.xml
```

Runtime language:

- `AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(lang))`
- User tanlovi DataStore'da saqlanadi.
- Serverdan kelgan xato xabari boricha ko'rsatiladi, lekin umumiy network/auth xatolar client strings orqali tarjima qilinadi.

---

## 19. Security Va Privacy

Majburiy qoidalar:

- Refresh token encrypted storage.
- Screenshot blocking faqat kerakli ekranlarda: backup codes, QR secret, reset token.
- Release loglarda Authorization, phone, email, telegramChatId, token, password chiqmaydi.
- Certificate pinning release uchun ko'rib chiqiladi.
- Root/jailbreak detection MVP blocker emas, lekin enterprise build uchun feature flag.
- Biometric unlock optional: refresh token mavjud bo'lsa app lock ochish uchun.
- File uploadda MIME/size client-side ham tekshiriladi, lekin server validation asosiy.

---

## 20. Testing Strategy

Unit:

- `calculateLevel`
- badge progress helpers
- auth reducer/state machine
- token refresh mutex
- repository success/error mapping

Network:

- MockWebServer bilan login, 2FA, refresh, 401 retry.
- Envelope parse: `success=true`, validation error, unauthorized, malformed body.

UI:

- Login happy path.
- 2FA path.
- Student dashboard loading/data/error.
- Teacher attendance mark and retry.
- Task submit/review.

Offline/adversarial QA:

- Slow 3G.
- Airplane mode -> cached dashboard.
- Token expire mid-action.
- Process death on deep navigation.
- 403 teacher wrong group.
- Two devices coin balance update.
- Store stock changed before purchase.

Release gate:

```text
./gradlew testDebugUnitTest
./gradlew connectedDebugAndroidTest
./gradlew lintDebug
./gradlew assembleRelease
```

---

## 21. MVP Implementation Plan

### Sprint 0 - Foundation

- Create Android project.
- Add version catalog.
- Configure Hilt, Retrofit, OkHttp, kotlinx.serialization, Room, DataStore.
- Implement `ApiEnvelope`, error mapper, token store.
- Implement `AuthRepository`, `MeRepository`.
- Add design tokens and base theme.

Done:

- App opens splash -> login.
- Login with seed user works.
- `/auth/me` loads after token restore.

### Sprint 1 - Student MVP

- Student dashboard from `/gamification/my`.
- Tasks list from `/tasks/my`.
- Submit task.
- Achievements screen: levels, badges, progress.
- Leaderboard.
- Store product list and purchase.
- Socket events for coin/level/badge.

Done:

- Student can complete daily core journey without web.

### Sprint 2 - Teacher MVP

- Teacher groups/today.
- Attendance mark screen.
- Coin give screen.
- Task create/bulk and review.
- `task:submitted` event banner.

Done:

- Teacher can run one class session fully on Android.

### Sprint 3 - Quality

- Room cache.
- Attendance pending mutation via WorkManager.
- Test suite.
- Accessibility pass.
- Crashlytics.
- Internal app sharing build.

Done:

- Internal QA build production-like backend bilan ishlaydi.

---

## 22. V1.1 Va V2 Roadmap

V1.1:

- CENTER_ADMIN student/teacher/group CRUD.
- Store CRUD + order management.
- FCM token endpoint and Android push.
- Reports summary screens.
- Telegram link UX.

V1.2:

- Parent dashboard, history, attendance, tasks.
- Better offline sync for selected flows.
- File upload polish.

V2:

- Superadmin tenant management.
- Billing.
- Native PDF export viewer/share.
- Portfolio native preview or WebView.
- Material You dynamic color optional mode.

---

## 23. Android Developer Quick Start

1. Backendni ishga tushiring: `pnpm dev:api`.
2. Swaggerni tekshiring: `http://localhost:4000/api/v1/docs`.
3. Android debug base URL: `http://10.0.2.2:4000/api/v1/`.
4. Seed user: `+998901234567 / changeme123` (SUPERADMIN). Boshqa rollar uchun `apps/api/prisma/seed.ts`.
5. Birinchi ekranlar: splash, login, role router, student dashboard.
6. Keyin teacher attendance flow. Bu flow permission, offline, idempotency va business logicni eng yaxshi sinaydi.

---

## 24. Backendga Tavsiya Qilinadigan Kichik Qo'shimchalar

Android portni kuchaytiradigan non-breaking endpointlar:

| Endpoint                                        | Sabab                                     |
| ----------------------------------------------- | ----------------------------------------- |
| `POST /devices/fcm-token`                       | FCM push                                  |
| `DELETE /devices/fcm-token`                     | Logout/device cleanup                     |
| `GET /teachers/me/groups`                       | Teacher UI uchun aniq scope               |
| `POST /attendance/mark` idempotency key support | Offline replay xavfsizligi                |
| `GET /sync/bootstrap`                           | Me + center + groups + lightweight config |

Bu qo'shimchalar MVPni bloklamaydi, lekin mobil tajribani ancha silliq qiladi.

---

## 25. Har Sprint Boshida Tekshiriladiganlar

- `apps/api/prisma/schema.prisma` - model/enum o'zgarishlari.
- `apps/api/src/modules/**` - endpoint va role o'zgarishlari.
- `packages/shared/src/constants/index.ts` - level/badge/limit o'zgarishlari.
- `apps/web/src/messages/{uz,ru,en}.json` - yangi tarjimalar.
- `apps/web/DESIGN_SYSTEM.md` va lookbook - UI referens.
- Swagger - real request/response contract.

---

## 26. Definition Of Done

Android MVP professional tayyor deb hisoblanadi, agar:

- Auth + refresh race condition testdan o'tgan.
- Role-based navigation noto'g'ri route ochmaydi.
- Student va Teacher core journey backend bilan ishlaydi.
- Socket reconnect token refreshdan keyin tiklanadi.
- Offline cached ekranlar crash qilmaydi.
- 403/401/validation/network xatolari foydalanuvchiga tushunarli ko'rsatiladi.
- Unit, network va asosiy Compose testlar yashil.
- Release build minify bilan yig'iladi.
- Token va PII loglarda chiqmaydi.

---

## 27. Aloqa

Savollar uchun: [biznesjon.official@gmail.com](mailto:biznesjon.official@gmail.com)

Hujjat snapshot emas. Backend va web o'zgargani sari Android contract ham yangilanadi.
