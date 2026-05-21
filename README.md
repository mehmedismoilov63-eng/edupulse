# EduPulse — Enterprise SaaS Platform

> O'quv markazlari uchun zamonaviy, multi-tenant boshqaruv va motivatsiya platformasi.

**v3.0** · **Stack:** Next.js 15 + NestJS 10 + PostgreSQL 16 + Prisma 6 + Socket.io + BullMQ + Telegraf + Turborepo

---

## 🎯 Modul holati

| # | Modul | Backend | Frontend |
|---|---|---|---|
| 1 | Auth (JWT + Refresh + 2FA + brute-force + sessions) | ✅ | ✅ |
| 2 | Markaz boshqaruvi (multi-tenant + create flow) | ✅ | ✅ |
| 3 | O'quvchi (CRUD + CSV import) | ✅ | ✅ |
| 4 | Guruh (CRUD + biriktirish) | ✅ | ✅ |
| 5 | O'qituvchi (CRUD + ranking) | ✅ | ✅ |
| 6 | Coin (transactions + level/badge auto + WS) | ✅ | ✅ |
| 7 | Davomat (manual + QR + streak + bonus) | ✅ | ✅ |
| 8 | Vazifa (review + auto-coin) | ✅ | ✅ |
| 9 | Gamification 2.0 (level/badge/challenge/streak) | ✅ | ✅ |
| 10 | Leaderboard (week/month/all) | ✅ | ✅ |
| 11 | Portfolio (public + slug) | ✅ | ✅ |
| 12 | Do'kon (purchase + cancel refund) | ✅ | ✅ |
| 13 | Bildirishnomalar (DB + WS emit) | ✅ | ✅ |
| 14 | Ota-ona paneli (real-time) | ✅ | ✅ |
| 15 | Admin dashboard (real metrics + alerts) | ✅ | ✅ |
| 16 | Hisobotlar (ExcelJS + PDFKit) | ✅ | ✅ |
| 17 | To'lovlar (Payme/Click webhook scaffold) | ✅ | 🚧 UI scaffold |
| 18 | Smart Scheduling (conflict detection) | ✅ | ✅ |
| 19 | i18n (UZ/RU/EN — 100+ keys) | ✅ | ✅ |
| 20 | **Telegram bot** (Telegraf + 4 cmd) | ✅ | ✅ link UI |
| 21 | **Cron jobs** (weekly/monthly/streak/payments) | ✅ | — |
| 22 | **File uploads** (Sharp + WebP optimization) | ✅ | ✅ avatar |

**Backend:** 80+ endpoint · **Frontend:** 35+ sahifa · **DB:** 25 model · **WS events:** 8 ta

---

## 🚀 Ishga tushirish

### Talablar
- Node 20+ · pnpm 10+ · PostgreSQL 14+

### Quick start

```bash
git clone <repo>
cd Coin
pnpm install

# Postgres yaratish
psql -U postgres -c "CREATE USER edupulse WITH LOGIN PASSWORD 'edupulse_dev_password' CREATEDB;"
psql -U postgres -c "CREATE DATABASE edupulse OWNER edupulse;"

# Migrate + seed
cd apps/api
cp ../../.env.example .env
pnpm prisma generate
pnpm prisma migrate dev
pnpm tsx prisma/seed.ts

# Ishga tushirish (root'dan)
cd ../..
pnpm dev:api   # → http://localhost:4000/api/v1
pnpm dev:web   # → http://localhost:3000
```

API docs: `http://localhost:4000/api/v1/docs` (Swagger)

### Demo akkauntlar (parol: `password123`)

| Email | Rol | Home |
|---|---|---|
| `super@edupulse.uz` | Superadmin | `/super` |
| `admin@bilim-ziyo.uz` | Markaz admin | `/dashboard` |
| `aziza@bilim-ziyo.uz` | O'qituvchi | `/teacher` |
| `aziz@bilim-ziyo.uz` | O'quvchi (Gold, 315 coin) | `/me` |
| `parent@bilim-ziyo.uz` | Ota-ona | `/parent` |

---

## 🔒 Production xavfsizlik (P0 to'liq)

- ✅ **JWT** + Refresh token rotation
- ✅ **2FA TOTP** + 10 ta backup kod
- ✅ **Brute-force protection** — 5 urinish/15 min, progressiv blok (15→30→60 min)
- ✅ **Session management** — list/revoke/revoke-all
- ✅ **Parol tiklash** — forgot + reset + change
- ✅ **Audit log** — har CRUD avtomat yoziladi
- ✅ **RBAC** — Roles guard har endpoint
- ✅ **Multi-tenant** — har so'rovga `centerId` filter
- ✅ **Helmet** + CORS + ThrottlerGuard
- ✅ **Pino structured logs** + redact (password/token)
- ✅ **bcryptjs** (12 round) parol hash

## 🏗 Production infra

- ✅ **Multi-stage Dockerfile** (api + web)
- ✅ **docker-compose.prod.yml** (Postgres + Redis + MinIO + Nginx)
- ✅ **Nginx config** (rate limit, gzip, security headers, WS proxy)
- ✅ **GitHub Actions CI** (Postgres service + lint + test + build)
- ✅ **Pino JSON logs** + Sentry stub interceptor
- ✅ **Health check** endpoint

## 🧪 Tests

```
Test Suites: 2 passed
Tests:       12 passed
```

Yo'naltirilgan jest config + Postgres service GitHub Actions'da.

---

## 🎨 Dizayn tizim

### Information Architecture (qo'rqitmaslik tamoyili)

**Admin (5 ta yuqori darajadagi guruh):**
- Bosh sahifa
- 👥 Odamlar — O'quvchilar / O'qituvchilar / Ota-onalar / Guruhlar
- ⚡ Kunlik ish — Dars jadvali / Davomat / Vazifalar
- 🏆 Motivatsiya — Gamification / Do'kon
- 📊 Hisobot va to'lov — Hisobotlar / To'lovlar / Sozlamalar

### Dizayn tokenlari

- **Light/Dark mode** — HSL CSS variables
- **Tailwind 4 ready** — token-based design
- **Geist** font (sans + mono)
- **Coin gold** brand color + primary forest green
- **Custom hero gradient** + pulse rings + shimmer effects
- **Sparklines** in stat cards

---

## 🔄 Real-time

**WebSocket events** (Socket.io):
- `coin:received` — har coin berishda
- `level:up` — yangi levelga ko'tarilganda
- `badge:earned` — yangi badge olganda
- `attendance:marked` — davomat belgilanganda
- `notification:new` — har bildirishnoma
- `leaderboard:updated` — reyting yangilanishi

Frontend `useRealtime` hook avtomat WebSocket ulanadi va toast'larni ko'rsatadi.

---

## ⏰ Cron jobs (TZ §8)

| Cron | Vazifa |
|---|---|
| `0 9 * * 1` (Du 09:00) | Haftalik hisobot ota-onalarga Telegram |
| `0 0 1 * *` (1-sana 00:00) | Oylik tsikl (challenge yakuni + invoice) |
| `0 23 * * *` (har kecha 23:00) | Streak tekshirish |
| `0 8 * * *` (har kuni 08:00) | To'lov eslatma |
| `0 2 * * *` (har kuni 02:00) | Cleanup (expired sessions/QR) |

---

## 📦 Loyiha tuzilmasi

```
edupulse/
├── apps/
│   ├── web/     # Next.js 15 (35+ sahifa, 5 rol)
│   └── api/     # NestJS 10 (22 modul, 80+ endpoint)
├── packages/
│   ├── shared/  # Types, enums, Zod schemas
│   ├── utils/   # Date, format helpers
│   └── config/  # Env validation (Zod)
├── docker/      # Dockerfile.{api,web}, nginx, compose
├── .github/workflows/  # CI pipeline
└── legacy-prototype/   # Dastlabki UI prototip
```

### Backend modullari

```
src/modules/
├── auth/           (login, register, 2FA, parol tiklash, sessions, brute-force)
├── users/
├── centers/        (markaz + admin atomik yaratish)
├── students/       (CRUD + CSV bulk import + stats)
├── teachers/       (CRUD + ranking + stats)
├── parents/        (CRUD + farzandga bog'lash)
├── groups/         (CRUD + biriktirish)
├── coins/          (give + adjust + level/badge avto)
├── attendance/     (bulk + QR + streak + bonus)
├── tasks/          (CRUD + bulk + review + auto-coin)
├── gamification/   (levels + badges + challenges)
├── leaderboard/    (week/month/all)
├── portfolio/      (public slug)
├── schedule/       (conflict detection + holidays)
├── store/          (products + purchase + refund)
├── dashboard/      (today + charts + alerts)
├── notifications/  (DB + WS emit)
├── realtime/       (Socket.io gateway)
├── telegram/       (Telegraf + linking + commands)
├── reports/        (Excel + PDF)
├── uploads/        (Multer + Sharp + WebP)
├── payments/       (Payme/Click webhook scaffold)
├── jobs/           (cron processors)
└── health/
```

---

## 📋 Buyruqlar

```bash
# Root
pnpm dev:api          # API only
pnpm dev:web          # Web only
pnpm typecheck        # all packages
pnpm test             # all tests

# API (apps/api)
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:studio    # GUI DB browser
pnpm tsx prisma/seed.ts
pnpm test             # jest

# Docker production
cd docker
docker compose -f docker-compose.prod.yml up -d
```

---

## 🌍 Environment

`.env.example` to'liq misol — quyidagi major variable'lar:

```bash
DATABASE_URL=postgresql://edupulse:...@localhost:5432/edupulse
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
REDIS_URL=redis://localhost:6379    # ixtiyoriy (BullMQ uchun)
TELEGRAM_BOT_TOKEN=                  # @BotFather'dan oling
PAYME_MERCHANT_ID=                   # merchant kabineti'dan
CLICK_SERVICE_ID=
SENTRY_DSN=                          # sentry.io'dan
S3_ENDPOINT=                         # MinIO yoki AWS S3
```

---

## 🌱 Kelajakda

- **i18n** to'liq qoplama (server-side notification templates)
- **WebPush** Service Worker
- **PWA** offline support
- **GraphQL** alternativ API
- **Sentry** to'liq integratsiya
- **K8s** Helm charts
- **iCal** Google Calendar sync

---

## 📚 Hujjatlar

- `EduPulse_Nazariy_TZ_v3.md` — Biznes-talablar (31 bo'lim)
- `tz.md.md` — Texnik spetsifikatsiya
- `apps/api/prisma/schema.prisma` — DB schema (25 model)
- Swagger: `http://localhost:4000/api/v1/docs`

---

## 🏛 Litsenziya

Proprietary. © EduPulse Team, 2026.
