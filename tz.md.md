# EduPulse — Texnik Topshiriq (Technical Specification)

## O'quv Markazlari Uchun Zamonaviy Boshqaruv va Motivatsiya Platformasi

**Versiya:** 3.0  
**Sana:** 2025  
**Hujjat turi:** Texnik spetsifikatsiya (Technical Specification Document)  
**Platforma turi:** Multi-Tenant SaaS  
**Asosiy hujjat:** EduPulse Nazariy TZ v3.0  

---

## Mundarija

1. [Texnologik stek (Tech Stack)](#1-texnologik-stek-tech-stack)
2. [Tizim arxitekturasi](#2-tizim-arxitekturasi)
3. [Monorepo tuzilmasi](#3-monorepo-tuzilmasi)
4. [Ma'lumotlar bazasi — Database Schema](#4-malumotlar-bazasi--database-schema)
5. [Autentifikatsiya va avtorizatsiya](#5-autentifikatsiya-va-avtorizatsiya)
6. [API endpointlar — barcha modullar](#6-api-endpointlar--barcha-modullar)
7. [Real-time arxitektura (WebSocket)](#7-real-time-arxitektura-websocket)
8. [Background Jobs (navbat tizimi)](#8-background-jobs-navbat-tizimi)
9. [Fayl saqlash tizimi](#9-fayl-saqlash-tizimi)
10. [Keshlash strategiyasi (Redis)](#10-keshlash-strategiyasi-redis)
11. [Bildirishnoma tizimi texnik arxitekturasi](#11-bildirishnoma-tizimi-texnik-arxitekturasi)
12. [To'lov integratsiyasi](#12-tolov-integratsiyasi)
13. [Ko'p tillilik (i18n) texnik yechimi](#13-kop-tillilik-i18n-texnik-yechimi)
14. [Xatolar boshqaruvi](#14-xatolar-boshqaruvi)
15. [Logging va monitoring](#15-logging-va-monitoring)
16. [Testlash strategiyasi](#16-testlash-strategiyasi)
17. [CI/CD pipeline](#17-cicd-pipeline)
18. [Deploy arxitekturasi](#18-deploy-arxitekturasi)
19. [Environment variables](#19-environment-variables)
20. [Xavfsizlik implementatsiyasi](#20-xavfsizlik-implementatsiyasi)

---

# 1. Texnologik stek (Tech Stack)

## 1.1 Frontend

| Texnologiya | Versiya | Maqsad |
|-------------|---------|--------|
| Next.js | 15.x | React meta-framework, App Router, SSR/SSG |
| React | 19.x | UI kutubxona |
| TypeScript | 5.x | Statik tipizatsiya |
| Tailwind CSS | 4.x | Utility-first CSS framework |
| Shadcn/UI | latest | UI komponentlar kutubxonasi (Radix UI asosida) |
| Zustand | 5.x | Global state management (yengil, sodda) |
| TanStack Query | 5.x | Server state, caching, real-time sync |
| React Hook Form | 7.x | Forma boshqaruvi |
| Zod | 3.x | Schema validation (frontend + backend umumiy) |
| Socket.io Client | 4.x | Real-time WebSocket ulanish |
| Recharts | 2.x | Dashboard grafiklari |
| date-fns | 3.x | Sana formatlash va hisoblash |
| next-intl | 3.x | Ko'p tillilik (i18n) |
| next-themes | latest | Dark mode boshqaruvi |
| Lucide React | latest | Ikon kutubxonasi |

## 1.2 Backend

| Texnologiya | Versiya | Maqsad |
|-------------|---------|--------|
| NestJS | 10.x | Enterprise Node.js framework |
| TypeScript | 5.x | Statik tipizatsiya |
| Prisma | 6.x | ORM — type-safe database queries |
| PostgreSQL | 16.x | Asosiy ma'lumotlar bazasi |
| Redis | 7.x | Cache, session, real-time pub/sub |
| BullMQ | 5.x | Background job queue (Redis asosida) |
| Socket.io | 4.x | WebSocket server (NestJS Gateway) |
| Passport.js | 0.7.x | Autentifikatsiya strategiyalari |
| @nestjs/jwt | latest | JWT token boshqaruvi |
| @nestjs/swagger | latest | Avtomatik API dokumentatsiya |
| class-validator | latest | DTO validatsiya (decorator asosida) |
| class-transformer | latest | DTO transformatsiya |
| @nestjs/throttler | latest | Rate limiting |
| @nestjs/schedule | latest | Cron jobs (haftalik/oylik tsikllar) |
| nestjs-telegraf | latest | Telegram bot integratsiya |
| sharp | latest | Rasm optimizatsiya va resize |
| @aws-sdk/client-s3 | latest | Fayl yuklash (S3-compatible) |
| qrcode | latest | QR-code generatsiya |
| exceljs | latest | Excel hisobot generatsiya |
| pdfkit | latest | PDF hisobot generatsiya |
| bcrypt | 5.x | Parol hashing |
| otplib | latest | TOTP (2FA) generatsiya |
| helmet | latest | HTTP security headers |
| compression | latest | Response siqish |

## 1.3 DevOps va Infra

| Texnologiya | Maqsad |
|-------------|--------|
| Turborepo | Monorepo boshqaruvi |
| Docker + Docker Compose | Konteynerlashtirish |
| Nginx | Reverse proxy, SSL termination |
| GitHub Actions | CI/CD pipeline |
| MinIO yoki AWS S3 | Object storage (rasmlar, fayllar) |
| Sentry | Error tracking |
| Prometheus + Grafana | Monitoring va alerting |
| Let's Encrypt | SSL sertifikat |
| PM2 | Node.js process manager (production) |

## 1.4 Umumiy kutubxonalar (shared)

| Paket | Maqsad |
|-------|--------|
| @edupulse/shared | Umumiy tiplar, enumlar, konstantalar, Zod schemalar |
| @edupulse/config | Environment va konfiguratsiya |
| @edupulse/utils | Yordamchi funksiyalar (formatting, sana, valyuta) |

---

# 2. Tizim arxitekturasi

## 2.1 Umumiy arxitektura ko'rinishi

```
┌─────────────────────────────────────────────────────────────────────┐
│                          INTERNET                                   │
└─────────────────────┬──────────────────────┬────────────────────────┘
                      │                      │
                      ▼                      ▼
              ┌──────────────┐      ┌──────────────┐
              │   Nginx      │      │  Telegram     │
              │   Reverse    │      │  Webhook      │
              │   Proxy      │      │              │
              └──────┬───────┘      └──────┬───────┘
                     │                     │
         ┌───────────┴───────────┐         │
         ▼                       ▼         ▼
┌──────────────┐       ┌──────────────────────────┐
│  Next.js     │       │      NestJS Backend      │
│  Frontend    │       │                          │
│  :3000       │       │  ┌─────────┐ ┌────────┐  │
│              │◄─────►│  │ REST    │ │ WS     │  │
│  SSR/CSR     │  API  │  │ API    │ │ Gateway│  │
│  Pages       │       │  │ :4000  │ │ :4001  │  │
│  Components  │       │  └─────────┘ └────────┘  │
└──────────────┘       │                          │
                       │  ┌─────────┐ ┌────────┐  │
                       │  │ Cron    │ │ Queue  │  │
                       │  │ Jobs   │ │ Worker │  │
                       │  └─────────┘ └────────┘  │
                       └─────┬──────────┬─────────┘
                             │          │
                   ┌─────────┴──┐  ┌────┴─────┐
                   ▼            ▼  ▼          ▼
             ┌──────────┐  ┌──────────┐  ┌──────────┐
             │PostgreSQL │  │  Redis   │  │  MinIO   │
             │  :5432    │  │  :6379   │  │  S3      │
             │           │  │          │  │  :9000   │
             │ Primary   │  │ Cache    │  │          │
             │ Database  │  │ Session  │  │ Files    │
             │           │  │ Queue    │  │ Images   │
             │           │  │ Pub/Sub  │  │ Reports  │
             └──────────┘  └──────────┘  └──────────┘
```

## 2.2 Request hayot tsikli

```
Klient (brauzer) → Nginx → Next.js (SSR sahifa yoki API proxy)
                         → NestJS REST API → Middleware pipeline:
                              1. Helmet (security headers)
                              2. Compression (gzip)
                              3. Rate Limiter (throttle)
                              4. Auth Guard (JWT tekshirish)
                              5. Roles Guard (RBAC tekshirish)
                              6. Tenant Guard (markaz izolyatsiya)
                              7. Validation Pipe (DTO tekshirish)
                              8. Controller → Service → Repository
                              9. Prisma → PostgreSQL
                              10. Response → Interceptor (format, log)
                              11. ← Klientga javob
```

## 2.3 Multi-tenant izolyatsiya strategiyasi

**Yondashuv:** Shared Database, Shared Schema — har jadvalda `center_id` ustun.

Nega bu usul:
- Bitta database — oddiy boshqaruv, arzon hosting
- RLS (Row Level Security) orqali database darajasida himoya
- Prisma middleware orqali har so'rovga avtomatik `center_id` filtr

```
Har bir so'rov uchun:
1. JWT tokendan user_id olinadi
2. User jadvalidan center_id olinadi
3. Prisma middleware barcha queryga WHERE center_id = X qo'shadi
4. PostgreSQL RLS qo'shimcha himoya sifatida
5. Superadmin uchun center_id filtr o'chiriladi (audit log bilan)
```

---

# 3. Monorepo tuzilmasi

## 3.1 Turborepo konfiguratsiya

```
edupulse/
├── apps/
│   ├── web/                          # Next.js frontend
│   │   ├── app/                      # App Router sahifalar
│   │   │   ├── (auth)/               # Auth layout guruhi
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   └── forgot-password/
│   │   │   ├── (dashboard)/          # Dashboard layout guruhi
│   │   │   │   ├── layout.tsx        # Sidebar + Header
│   │   │   │   ├── page.tsx          # Dashboard bosh sahifa
│   │   │   │   ├── students/
│   │   │   │   │   ├── page.tsx      # Ro'yxat
│   │   │   │   │   ├── [id]/
│   │   │   │   │   │   └── page.tsx  # Profil
│   │   │   │   │   └── new/
│   │   │   │   │       └── page.tsx  # Yangi qo'shish
│   │   │   │   ├── teachers/
│   │   │   │   ├── groups/
│   │   │   │   ├── coins/
│   │   │   │   ├── attendance/
│   │   │   │   ├── tasks/
│   │   │   │   ├── gamification/
│   │   │   │   ├── leaderboard/
│   │   │   │   ├── portfolio/
│   │   │   │   ├── store/
│   │   │   │   ├── notifications/
│   │   │   │   ├── parents/
│   │   │   │   ├── reports/
│   │   │   │   ├── payments/
│   │   │   │   ├── schedule/
│   │   │   │   └── settings/
│   │   │   ├── (parent)/             # Ota-ona layout
│   │   │   │   ├── layout.tsx
│   │   │   │   └── children/
│   │   │   │       └── [id]/
│   │   │   ├── (student)/            # O'quvchi layout
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── my-coins/
│   │   │   │   ├── my-tasks/
│   │   │   │   ├── my-portfolio/
│   │   │   │   ├── store/
│   │   │   │   └── leaderboard/
│   │   │   ├── portfolio/[slug]/     # Public portfolio (login shart emas)
│   │   │   └── layout.tsx            # Root layout
│   │   ├── components/
│   │   │   ├── ui/                   # Shadcn/UI komponentlar
│   │   │   ├── layout/               # Header, Sidebar, Footer
│   │   │   ├── dashboard/            # Dashboard kartochkalar, grafiklar
│   │   │   ├── students/             # O'quvchi komponentlar
│   │   │   ├── coins/                # Coin berish forma, tarix
│   │   │   ├── attendance/           # Davomat grid, QR
│   │   │   ├── gamification/         # Level, badge, streak
│   │   │   └── shared/               # Umumiy komponentlar
│   │   ├── hooks/                    # Custom React hooks
│   │   ├── lib/                      # API client, utils
│   │   │   ├── api.ts                # Axios instance + interceptors
│   │   │   ├── socket.ts             # Socket.io client
│   │   │   └── auth.ts               # Token boshqaruvi
│   │   ├── providers/                # Context providers
│   │   ├── styles/                   # Global CSS
│   │   ├── messages/                 # i18n tarjima fayllari
│   │   │   ├── uz.json
│   │   │   ├── ru.json
│   │   │   └── en.json
│   │   ├── middleware.ts             # Auth + i18n middleware
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   └── package.json
│   │
│   └── api/                          # NestJS backend
│       ├── src/
│       │   ├── main.ts               # Bootstrap
│       │   ├── app.module.ts          # Root module
│       │   │
│       │   ├── common/               # Umumiy infra
│       │   │   ├── guards/
│       │   │   │   ├── jwt-auth.guard.ts
│       │   │   │   ├── roles.guard.ts
│       │   │   │   └── tenant.guard.ts
│       │   │   ├── decorators/
│       │   │   │   ├── roles.decorator.ts
│       │   │   │   ├── current-user.decorator.ts
│       │   │   │   └── public.decorator.ts
│       │   │   ├── interceptors/
│       │   │   │   ├── transform.interceptor.ts
│       │   │   │   ├── logging.interceptor.ts
│       │   │   │   └── timeout.interceptor.ts
│       │   │   ├── filters/
│       │   │   │   └── http-exception.filter.ts
│       │   │   ├── pipes/
│       │   │   │   └── validation.pipe.ts
│       │   │   ├── middleware/
│       │   │   │   └── tenant.middleware.ts
│       │   │   └── dto/
│       │   │       ├── pagination.dto.ts
│       │   │       └── api-response.dto.ts
│       │   │
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   │   ├── auth.module.ts
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── strategies/
│       │   │   │   │   ├── jwt.strategy.ts
│       │   │   │   │   ├── jwt-refresh.strategy.ts
│       │   │   │   │   └── local.strategy.ts
│       │   │   │   └── dto/
│       │   │   │       ├── login.dto.ts
│       │   │   │       ├── register.dto.ts
│       │   │   │       └── tokens.dto.ts
│       │   │   │
│       │   │   ├── centers/
│       │   │   │   ├── centers.module.ts
│       │   │   │   ├── centers.controller.ts
│       │   │   │   ├── centers.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── users/
│       │   │   │   ├── users.module.ts
│       │   │   │   ├── users.controller.ts
│       │   │   │   ├── users.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── students/
│       │   │   │   ├── students.module.ts
│       │   │   │   ├── students.controller.ts
│       │   │   │   ├── students.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── teachers/
│       │   │   │   ├── teachers.module.ts
│       │   │   │   ├── teachers.controller.ts
│       │   │   │   ├── teachers.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── groups/
│       │   │   │   ├── groups.module.ts
│       │   │   │   ├── groups.controller.ts
│       │   │   │   ├── groups.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── coins/
│       │   │   │   ├── coins.module.ts
│       │   │   │   ├── coins.controller.ts
│       │   │   │   ├── coins.service.ts
│       │   │   │   ├── coins.gateway.ts       # WebSocket
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── attendance/
│       │   │   │   ├── attendance.module.ts
│       │   │   │   ├── attendance.controller.ts
│       │   │   │   ├── attendance.service.ts
│       │   │   │   ├── qr.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── tasks/
│       │   │   │   ├── tasks.module.ts
│       │   │   │   ├── tasks.controller.ts
│       │   │   │   ├── tasks.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── gamification/
│       │   │   │   ├── gamification.module.ts
│       │   │   │   ├── gamification.controller.ts
│       │   │   │   ├── gamification.service.ts
│       │   │   │   ├── level.service.ts
│       │   │   │   ├── badge.service.ts
│       │   │   │   ├── streak.service.ts
│       │   │   │   ├── challenge.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── leaderboard/
│       │   │   │   ├── leaderboard.module.ts
│       │   │   │   ├── leaderboard.controller.ts
│       │   │   │   ├── leaderboard.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── portfolio/
│       │   │   │   ├── portfolio.module.ts
│       │   │   │   ├── portfolio.controller.ts
│       │   │   │   ├── portfolio.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── store/
│       │   │   │   ├── store.module.ts
│       │   │   │   ├── store.controller.ts
│       │   │   │   ├── store.service.ts
│       │   │   │   ├── orders.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── notifications/
│       │   │   │   ├── notifications.module.ts
│       │   │   │   ├── notifications.controller.ts
│       │   │   │   ├── notifications.service.ts
│       │   │   │   ├── telegram.service.ts
│       │   │   │   ├── push.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── parents/
│       │   │   │   ├── parents.module.ts
│       │   │   │   ├── parents.controller.ts
│       │   │   │   ├── parents.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── dashboard/
│       │   │   │   ├── dashboard.module.ts
│       │   │   │   ├── dashboard.controller.ts
│       │   │   │   ├── dashboard.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── reports/
│       │   │   │   ├── reports.module.ts
│       │   │   │   ├── reports.controller.ts
│       │   │   │   ├── reports.service.ts
│       │   │   │   ├── excel.service.ts
│       │   │   │   ├── pdf.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── payments/
│       │   │   │   ├── payments.module.ts
│       │   │   │   ├── payments.controller.ts
│       │   │   │   ├── payments.service.ts
│       │   │   │   ├── payme.service.ts
│       │   │   │   ├── click.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── schedule/
│       │   │   │   ├── schedule.module.ts
│       │   │   │   ├── schedule.controller.ts
│       │   │   │   ├── schedule.service.ts
│       │   │   │   ├── conflict.service.ts
│       │   │   │   └── dto/
│       │   │   │
│       │   │   ├── telegram-bot/
│       │   │   │   ├── telegram-bot.module.ts
│       │   │   │   ├── telegram-bot.update.ts
│       │   │   │   └── telegram-bot.service.ts
│       │   │   │
│       │   │   └── jobs/
│       │   │       ├── jobs.module.ts
│       │   │       ├── weekly-report.processor.ts
│       │   │       ├── monthly-cycle.processor.ts
│       │   │       ├── notification.processor.ts
│       │   │       └── streak-check.processor.ts
│       │   │
│       │   └── prisma/
│       │       ├── prisma.module.ts
│       │       ├── prisma.service.ts
│       │       └── prisma.middleware.ts    # Tenant filter
│       │
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       │
│       ├── test/
│       │   ├── e2e/
│       │   └── unit/
│       │
│       ├── nest-cli.json
│       └── package.json
│
├── packages/
│   ├── shared/                       # Umumiy tiplar va schemalar
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── user.types.ts
│   │   │   │   ├── coin.types.ts
│   │   │   │   ├── attendance.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── enums/
│   │   │   │   ├── role.enum.ts
│   │   │   │   ├── attendance-status.enum.ts
│   │   │   │   ├── transaction-type.enum.ts
│   │   │   │   ├── task-status.enum.ts
│   │   │   │   └── index.ts
│   │   │   ├── schemas/              # Zod schemalar (frontend + backend)
│   │   │   │   ├── auth.schema.ts
│   │   │   │   ├── student.schema.ts
│   │   │   │   └── coin.schema.ts
│   │   │   ├── constants/
│   │   │   │   ├── limits.ts
│   │   │   │   ├── levels.ts
│   │   │   │   └── badges.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── config/                       # Umumiy konfiguratsiya
│   │   └── src/
│   │       ├── env.ts
│   │       └── index.ts
│   │
│   └── utils/                        # Yordamchi funksiyalar
│       └── src/
│           ├── format.ts
│           ├── date.ts
│           ├── currency.ts
│           └── index.ts
│
├── docker/
│   ├── Dockerfile.api
│   ├── Dockerfile.web
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   └── nginx/
│       └── nginx.conf
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── deploy-staging.yml
│       └── deploy-production.yml
│
├── turbo.json
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

# 4. Ma'lumotlar bazasi — Database Schema

## 4.1 Prisma Schema — barcha modellar

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ═══════════════════════════════════════════
// ENUM TURLARI
// ═══════════════════════════════════════════

enum Role {
  SUPERADMIN
  CENTER_ADMIN
  TEACHER
  STUDENT
  PARENT
}

enum CenterStatus {
  ACTIVE
  TRIAL
  SUSPENDED
  BLOCKED
  ARCHIVED
}

enum PlanType {
  STARTER
  PROFESSIONAL
  ENTERPRISE
}

enum StudentStatus {
  ACTIVE
  PAUSED
  ARCHIVED
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  LATE
  EXCUSED
}

enum TransactionType {
  MANUAL_GIVE
  TASK_REWARD
  STREAK_BONUS
  CHALLENGE_REWARD
  STORE_PURCHASE
  ADMIN_ADJUSTMENT
}

enum TaskStatus {
  PENDING
  APPROVED
  REJECTED
  OVERDUE
}

enum OrderStatus {
  NEW
  CONFIRMED
  DELIVERED
  CANCELLED
}

enum InvoiceStatus {
  PENDING
  PAID
  OVERDUE
  CANCELLED
  EXEMPTED
}

enum PaymentMethod {
  PAYME
  CLICK
  BANK_TRANSFER
}

enum NotificationType {
  COIN_RECEIVED
  COIN_DEDUCTED
  TASK_ASSIGNED
  TASK_APPROVED
  TASK_REJECTED
  ATTENDANCE_ABSENT
  ATTENDANCE_STREAK_ALERT
  LEVEL_UP
  BADGE_EARNED
  STREAK_BONUS
  CHALLENGE_STARTED
  CHALLENGE_ENDED
  STORE_PURCHASE
  WEEKLY_REPORT
  PAYMENT_REMINDER
  PAYMENT_OVERDUE
  SCHEDULE_CHANGED
}

enum NotificationChannel {
  TELEGRAM
  PUSH
  SMS
  IN_APP
}

enum NotificationStatus {
  PENDING
  SENT
  FAILED
  READ
}

enum ChallengeType {
  WEEKLY
  MONTHLY
  CUSTOM
}

enum ChallengeStatus {
  UPCOMING
  ACTIVE
  COMPLETED
  CANCELLED
}

enum ScheduleRepeat {
  WEEKLY
  BIWEEKLY
  ONCE
}

enum ParentRelation {
  MOTHER
  FATHER
  GRANDMOTHER
  GRANDFATHER
  OTHER
}

// ═══════════════════════════════════════════
// ASOSIY JADVALLAR
// ═══════════════════════════════════════════

// ─── MARKAZ ───
model Center {
  id          String       @id @default(cuid())
  name        String
  slug        String       @unique
  logo        String?
  phone       String?
  email       String?
  address     String?
  
  status      CenterStatus @default(TRIAL)
  plan        PlanType     @default(STARTER)
  
  trialEndsAt   DateTime?
  licenseStart  DateTime?
  licenseEnd    DateTime?
  
  // Coin sozlamalari
  maxCoinPerGive    Int     @default(100)
  dailyCoinLimit    Int     @default(500)
  coinName          String  @default("EduCoin")
  
  // Ish vaqti
  workStartTime     String  @default("09:00")
  workEndTime       String  @default("21:00")
  restDays          Int[]   @default([])  // 0=Yak, 1=Du, ..., 6=Sha
  
  // Sozlamalar
  storeEnabled      Boolean @default(false)
  streakEnabled     Boolean @default(true)
  qrAttendance      Boolean @default(false)
  weeklyReportDay   Int     @default(1) // 1=Dushanba
  weeklyReportTime  String  @default("09:00")
  
  timezone          String  @default("Asia/Tashkent")
  language          String  @default("uz")
  
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  
  // Munosabatlar
  users       User[]
  groups      Group[]
  students    Student[]
  teachers    Teacher[]
  parents     Parent[]
  transactions    CoinTransaction[]
  attendances     Attendance[]
  tasks           Task[]
  badges          BadgeDefinition[]
  levelConfigs    LevelConfig[]
  challenges      Challenge[]
  products        Product[]
  invoices        Invoice[]
  schedules       Schedule[]
  holidays        Holiday[]
  notifications   Notification[]
  auditLogs       AuditLog[]
  
  @@map("centers")
}

// ─── FOYDALANUVCHI ───
model User {
  id          String   @id @default(cuid())
  email       String?  @unique
  phone       String?
  password    String?
  
  firstName   String
  lastName    String
  avatar      String?
  
  role        Role
  centerId    String?
  center      Center?  @relation(fields: [centerId], references: [id])
  
  isActive    Boolean  @default(true)
  emailVerified Boolean @default(false)
  
  // 2FA
  twoFactorEnabled  Boolean @default(false)
  twoFactorSecret   String?
  backupCodes       String[]
  
  // Telegram
  telegramChatId    String?  @unique
  telegramLinked    Boolean  @default(false)
  
  // Sozlamalar
  language    String   @default("uz")
  darkMode    Boolean  @default(false)
  
  // Push notification
  pushTokens  String[]
  
  lastLoginAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Munosabatlar
  student     Student?
  teacher     Teacher?
  parent      Parent?
  sessions    Session[]
  auditLogs   AuditLog[]
  
  @@index([centerId])
  @@index([email])
  @@index([phone])
  @@index([telegramChatId])
  @@map("users")
}

// ─── SESSIYA ───
model Session {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  refreshToken  String   @unique
  device        String?  // "Chrome on Windows", "Safari on iPhone"
  ip            String?
  
  expiresAt     DateTime
  createdAt     DateTime @default(now())
  
  @@index([userId])
  @@index([refreshToken])
  @@map("sessions")
}

// ─── O'QUVCHI ───
model Student {
  id          String        @id @default(cuid())
  userId      String        @unique
  user        User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  centerId    String
  center      Center        @relation(fields: [centerId], references: [id])
  
  birthDate   DateTime?
  status      StudentStatus @default(ACTIVE)
  note        String?
  
  // Coin
  coinBalance     Int       @default(0)
  totalCoinsEarned Int      @default(0)
  
  // Gamification
  currentLevel    Int       @default(1)
  currentStreak   Int       @default(0)
  longestStreak   Int       @default(0)
  lastAttendanceDate DateTime?
  
  // Portfolio
  portfolioSlug   String?   @unique
  portfolioPublic Boolean   @default(false)
  portfolioSections String[] @default(["badges", "level", "stats", "coins"])
  
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  
  // Munosabatlar
  groups          StudentGroup[]
  transactions    CoinTransaction[]
  attendances     Attendance[]
  tasks           Task[]
  earnedBadges    EarnedBadge[]
  orders          Order[]
  parentLinks     ParentStudent[]
  challengeParticipants ChallengeParticipant[]
  teacherComments TeacherComment[]
  
  @@index([centerId])
  @@index([status])
  @@index([portfolioSlug])
  @@map("students")
}

// ─── O'QITUVCHI ───
model Teacher {
  id          String   @id @default(cuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  specialization String?
  isActive    Boolean  @default(true)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Munosabatlar
  groups          TeacherGroup[]
  givenTransactions CoinTransaction[] @relation("GivenBy")
  markedAttendances Attendance[]      @relation("MarkedBy")
  createdTasks    Task[]             @relation("CreatedBy")
  teacherComments TeacherComment[]
  
  @@index([centerId])
  @@map("teachers")
}

// ─── OTA-ONA ───
model Parent {
  id          String   @id @default(cuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Munosabatlar
  children    ParentStudent[]
  
  @@index([centerId])
  @@map("parents")
}

// ─── OTA-ONA ↔ O'QUVCHI BOG'LANISHI ───
model ParentStudent {
  id          String         @id @default(cuid())
  parentId    String
  parent      Parent         @relation(fields: [parentId], references: [id], onDelete: Cascade)
  studentId   String
  student     Student        @relation(fields: [studentId], references: [id], onDelete: Cascade)
  relation    ParentRelation @default(OTHER)
  
  createdAt   DateTime       @default(now())
  
  @@unique([parentId, studentId])
  @@map("parent_students")
}

// ─── GURUH ───
model Group {
  id          String   @id @default(cuid())
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  name        String
  description String?
  color       String?  // HEX rang kodi (#FF5733)
  isActive    Boolean  @default(true)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Munosabatlar
  students    StudentGroup[]
  teachers    TeacherGroup[]
  attendances Attendance[]
  tasks       Task[]
  schedules   Schedule[]
  
  @@index([centerId])
  @@map("groups")
}

// ─── O'QUVCHI ↔ GURUH ───
model StudentGroup {
  id          String   @id @default(cuid())
  studentId   String
  student     Student  @relation(fields: [studentId], references: [id], onDelete: Cascade)
  groupId     String
  group       Group    @relation(fields: [groupId], references: [id], onDelete: Cascade)
  
  joinedAt    DateTime @default(now())
  leftAt      DateTime?
  
  @@unique([studentId, groupId])
  @@index([groupId])
  @@map("student_groups")
}

// ─── O'QITUVCHI ↔ GURUH ───
model TeacherGroup {
  id          String   @id @default(cuid())
  teacherId   String
  teacher     Teacher  @relation(fields: [teacherId], references: [id], onDelete: Cascade)
  groupId     String
  group       Group    @relation(fields: [groupId], references: [id], onDelete: Cascade)
  isPrimary   Boolean  @default(false)
  
  assignedAt  DateTime @default(now())
  
  @@unique([teacherId, groupId])
  @@index([groupId])
  @@map("teacher_groups")
}

// ═══════════════════════════════════════════
// COIN TIZIMI
// ═══════════════════════════════════════════

model CoinTransaction {
  id          String          @id @default(cuid())
  centerId    String
  center      Center          @relation(fields: [centerId], references: [id])
  
  studentId   String
  student     Student         @relation(fields: [studentId], references: [id])
  
  actorId     String?         // Kim amalga oshirdi
  teacher     Teacher?        @relation("GivenBy", fields: [actorId], references: [id])
  
  type        TransactionType
  amount      Int             // + yoki -
  balanceAfter Int            // Tranzaksiyadan keyingi balans
  
  note        String?
  referenceId String?         // Bog'langan obyekt ID (taskId, orderId, ...)
  referenceType String?       // "task", "order", "challenge", "streak"
  
  createdAt   DateTime        @default(now())
  
  @@index([centerId])
  @@index([studentId])
  @@index([actorId])
  @@index([type])
  @@index([createdAt])
  @@map("coin_transactions")
}

// ═══════════════════════════════════════════
// DAVOMAT TIZIMI
// ═══════════════════════════════════════════

model Attendance {
  id          String           @id @default(cuid())
  centerId    String
  center      Center           @relation(fields: [centerId], references: [id])
  
  studentId   String
  student     Student          @relation(fields: [studentId], references: [id])
  
  groupId     String
  group       Group            @relation(fields: [groupId], references: [id])
  
  markedById  String?
  markedBy    Teacher?         @relation("MarkedBy", fields: [markedById], references: [id])
  
  date        DateTime         @db.Date
  status      AttendanceStatus
  
  isQrScanned Boolean          @default(false)
  scannedAt   DateTime?
  
  note        String?
  
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
  
  @@unique([studentId, groupId, date])
  @@index([centerId])
  @@index([groupId, date])
  @@index([studentId, date])
  @@map("attendances")
}

// ─── QR Sessiya (har dars uchun noyob) ───
model QrSession {
  id          String   @id @default(cuid())
  groupId     String
  token       String   @unique  // QR ichidagi noyob kod
  
  expiresAt   DateTime
  latitude    Float?   // Markaz joylashuvi (geofence)
  longitude   Float?
  radiusMeters Int     @default(200)
  
  createdAt   DateTime @default(now())
  
  @@index([token])
  @@index([groupId])
  @@map("qr_sessions")
}

// ═══════════════════════════════════════════
// VAZIFA TIZIMI
// ═══════════════════════════════════════════

model Task {
  id          String     @id @default(cuid())
  centerId    String
  center      Center     @relation(fields: [centerId], references: [id])
  
  studentId   String
  student     Student    @relation(fields: [studentId], references: [id])
  
  groupId     String?
  group       Group?     @relation(fields: [groupId], references: [id])
  
  createdById String
  createdBy   Teacher    @relation("CreatedBy", fields: [createdById], references: [id])
  
  title       String
  description String?
  coinReward  Int
  
  status      TaskStatus @default(PENDING)
  deadline    DateTime?
  
  reviewedAt  DateTime?
  reviewNote  String?
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  
  @@index([centerId])
  @@index([studentId])
  @@index([status])
  @@index([createdById])
  @@map("tasks")
}

// ═══════════════════════════════════════════
// GAMIFICATION 2.0
// ═══════════════════════════════════════════

// ─── Level konfiguratsiya ───
model LevelConfig {
  id          String   @id @default(cuid())
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  level       Int      // 1, 2, 3, ...
  name        String   // "Bronze", "Silver", ...
  minCoins    Int      // Bu levelga o'tish uchun kerak bo'lgan jami coin
  color       String   // HEX rang
  icon        String   // Emoji yoki ikon nomi
  
  @@unique([centerId, level])
  @@map("level_configs")
}

// ─── Badge ta'rifi ───
model BadgeDefinition {
  id          String   @id @default(cuid())
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  name        String
  description String
  icon        String
  category    String   // "attendance", "coin", "task", "special"
  
  // Shart (JSON formatda)
  // Misol: {"type": "streak", "value": 10}
  // Misol: {"type": "total_coins", "value": 500}
  // Misol: {"type": "tasks_completed", "value": 50}
  conditionType  String
  conditionValue Int
  
  isActive    Boolean  @default(true)
  
  createdAt   DateTime @default(now())
  
  earnedBadges EarnedBadge[]
  
  @@index([centerId])
  @@map("badge_definitions")
}

// ─── O'quvchiga berilgan badge ───
model EarnedBadge {
  id          String          @id @default(cuid())
  studentId   String
  student     Student         @relation(fields: [studentId], references: [id], onDelete: Cascade)
  badgeId     String
  badge       BadgeDefinition @relation(fields: [badgeId], references: [id])
  
  earnedAt    DateTime        @default(now())
  
  @@unique([studentId, badgeId])
  @@map("earned_badges")
}

// ─── Challenge (musobaqa) ───
model Challenge {
  id          String          @id @default(cuid())
  centerId    String
  center      Center          @relation(fields: [centerId], references: [id])
  
  type        ChallengeType
  name        String
  description String?
  
  status      ChallengeStatus @default(UPCOMING)
  
  startDate   DateTime
  endDate     DateTime
  
  // Mukofot
  coinReward  Int             @default(0)
  badgeReward String?         // BadgeDefinition ID
  
  // Shart (nima bo'yicha musobaqa)
  // "most_coins", "perfect_attendance", "most_tasks"
  metric      String
  
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
  
  participants ChallengeParticipant[]
  
  @@index([centerId])
  @@index([status])
  @@map("challenges")
}

model ChallengeParticipant {
  id          String    @id @default(cuid())
  challengeId String
  challenge   Challenge @relation(fields: [challengeId], references: [id], onDelete: Cascade)
  studentId   String
  student     Student   @relation(fields: [studentId], references: [id])
  
  score       Int       @default(0)
  rank        Int?
  
  @@unique([challengeId, studentId])
  @@map("challenge_participants")
}

// ─── O'qituvchi izohi (portfolio uchun) ───
model TeacherComment {
  id          String   @id @default(cuid())
  teacherId   String
  teacher     Teacher  @relation(fields: [teacherId], references: [id])
  studentId   String
  student     Student  @relation(fields: [studentId], references: [id])
  
  month       Int      // 1-12
  year        Int
  comment     String
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([teacherId, studentId, month, year])
  @@map("teacher_comments")
}

// ═══════════════════════════════════════════
// DO'KON TIZIMI
// ═══════════════════════════════════════════

model Product {
  id          String   @id @default(cuid())
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  name        String
  description String?
  images      String[] // URL lar
  price       Int      // Coin narxi
  stock       Int      @default(0)
  category    String?
  
  isActive    Boolean  @default(true)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  orders      Order[]
  
  @@index([centerId])
  @@map("products")
}

model Order {
  id          String      @id @default(cuid())
  studentId   String
  student     Student     @relation(fields: [studentId], references: [id])
  productId   String
  product     Product     @relation(fields: [productId], references: [id])
  
  quantity    Int         @default(1)
  totalCoins  Int
  
  status      OrderStatus @default(NEW)
  
  deliveredAt DateTime?
  cancelledAt DateTime?
  cancelNote  String?
  
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  
  @@index([studentId])
  @@index([status])
  @@map("orders")
}

// ═══════════════════════════════════════════
// BILDIRISHNOMA TIZIMI
// ═══════════════════════════════════════════

model Notification {
  id          String             @id @default(cuid())
  centerId    String?
  center      Center?            @relation(fields: [centerId], references: [id])
  
  recipientId String             // User ID
  
  type        NotificationType
  channel     NotificationChannel
  status      NotificationStatus @default(PENDING)
  
  title       String
  body        String
  data        Json?              // Qo'shimcha ma'lumot (link, id, ...)
  
  sentAt      DateTime?
  readAt      DateTime?
  retryCount  Int                @default(0)
  errorMessage String?
  
  createdAt   DateTime           @default(now())
  
  @@index([recipientId, status])
  @@index([centerId])
  @@index([type])
  @@index([createdAt])
  @@map("notifications")
}

// ═══════════════════════════════════════════
// TO'LOV TIZIMI
// ═══════════════════════════════════════════

model Invoice {
  id          String        @id @default(cuid())
  centerId    String
  center      Center        @relation(fields: [centerId], references: [id])
  
  studentId   String
  parentId    String?
  
  month       Int           // 1-12
  year        Int
  amount      Int           // So'mda
  
  status      InvoiceStatus @default(PENDING)
  dueDate     DateTime
  
  paidAt      DateTime?
  paidMethod  PaymentMethod?
  
  // To'lov tizimi tranzaksiya ID
  externalId  String?
  
  note        String?
  
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  
  @@unique([centerId, studentId, month, year])
  @@index([centerId])
  @@index([status])
  @@map("invoices")
}

// ═══════════════════════════════════════════
// DARS JADVALI
// ═══════════════════════════════════════════

model Schedule {
  id          String         @id @default(cuid())
  centerId    String
  center      Center         @relation(fields: [centerId], references: [id])
  
  groupId     String
  group       Group          @relation(fields: [groupId], references: [id])
  
  dayOfWeek   Int            // 0=Yakshanba, 1=Dushanba, ..., 6=Shanba
  startTime   String         // "14:00"
  endTime     String         // "15:30"
  room        String?
  
  repeat      ScheduleRepeat @default(WEEKLY)
  
  isActive    Boolean        @default(true)
  
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
  
  @@index([centerId])
  @@index([groupId])
  @@index([dayOfWeek])
  @@map("schedules")
}

model Holiday {
  id          String   @id @default(cuid())
  centerId    String
  center      Center   @relation(fields: [centerId], references: [id])
  
  name        String
  date        DateTime @db.Date
  
  createdAt   DateTime @default(now())
  
  @@unique([centerId, date])
  @@map("holidays")
}

// ═══════════════════════════════════════════
// AUDIT LOG
// ═══════════════════════════════════════════

model AuditLog {
  id          String   @id @default(cuid())
  centerId    String?
  center      Center?  @relation(fields: [centerId], references: [id])
  
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  
  action      String   // "CREATE_STUDENT", "GIVE_COIN", "DELETE_GROUP", ...
  entity      String   // "student", "coin_transaction", "group", ...
  entityId    String?  // Obyekt ID
  
  oldValue    Json?    // O'zgarishdan oldingi qiymat
  newValue    Json?    // O'zgarishdan keyingi qiymat
  
  ip          String?
  userAgent   String?
  
  createdAt   DateTime @default(now())
  
  @@index([centerId])
  @@index([userId])
  @@index([action])
  @@index([entity, entityId])
  @@index([createdAt])
  @@map("audit_logs")
}
```

## 4.2 Database indekslari va optimallashtirish

**Qo'shimcha partial indekslar (Prisma migratsiyadan keyin SQL bilan):**

```sql
-- Faqat faol o'quvchilar uchun tez qidiruv
CREATE INDEX idx_students_active ON students (center_id) 
  WHERE status = 'ACTIVE';

-- Faqat kutilayotgan vazifalar
CREATE INDEX idx_tasks_pending ON tasks (student_id, created_at) 
  WHERE status = 'PENDING';

-- Faqat to'lanmagan invoice'lar
CREATE INDEX idx_invoices_unpaid ON invoices (center_id, due_date) 
  WHERE status IN ('PENDING', 'OVERDUE');

-- Coin tranzaksiya — haftalik/oylik leaderboard uchun
CREATE INDEX idx_transactions_period ON coin_transactions (center_id, created_at, student_id, amount);

-- Bugungi davomat
CREATE INDEX idx_attendance_today ON attendances (group_id, date) 
  WHERE date = CURRENT_DATE;
```

**Row Level Security (PostgreSQL):**

```sql
-- RLS yoqish
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Faqat o'z markazining ma'lumotlarini ko'rish
CREATE POLICY tenant_isolation ON students
  USING (center_id = current_setting('app.current_center_id')::text);

-- Superadmin uchun cheklovsiz
CREATE POLICY superadmin_access ON students
  USING (current_setting('app.is_superadmin')::boolean = true);
```

---

# 5. Autentifikatsiya va avtorizatsiya

## 5.1 JWT strategiya

```
Login so'rovi
    │
    ▼
[Passport LocalStrategy]
    │ Email + Parol tekshirish (bcrypt.compare)
    │
    ▼
Muvaffaqiyatli → 2 ta token generatsiya:
    │
    ├── Access Token (JWT)
    │     Payload: { sub: userId, role, centerId }
    │     Muddat: 15 daqiqa
    │     Secret: JWT_ACCESS_SECRET
    │
    └── Refresh Token (JWT)
          Payload: { sub: userId, tokenId: sessionId }
          Muddat: 30 kun
          Secret: JWT_REFRESH_SECRET
          → Session jadvaliga yoziladi (rotation uchun)
```

## 5.2 NestJS Guard implementatsiyasi

```typescript
// roles.guard.ts — pseudokod
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<Role[]>('roles', context.getHandler());
    if (!requiredRoles) return true;
    
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    return requiredRoles.includes(user.role);
  }
}

// Ishlatish:
@Roles(Role.CENTER_ADMIN, Role.TEACHER)
@Get('students')
findAll() { ... }
```

## 5.3 Tenant Guard

```typescript
// tenant.guard.ts — pseudokod
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    // Superadmin cheklovsiz
    if (user.role === Role.SUPERADMIN) return true;
    
    // Foydalanuvchining centerId'si bor ekanligini tekshirish
    if (!user.centerId) return false;
    
    // Prisma middleware ga centerId uzatish
    request.centerId = user.centerId;
    return true;
  }
}
```

## 5.4 Brute-force himoya

```
Har login urinishida:
    Redis key: `login_attempts:${email}` → counter++
    
    Agar counter >= 5:
        Redis key: `login_blocked:${email}` → TTL: 15 daqiqa
        Keyingi urinish: "Hisob vaqtincha bloklangan" xatosi
    
    Muvaffaqiyatli login:
        Redis key o'chiriladi
    
    Progressiv blok:
        1-blok: 15 daqiqa
        2-blok: 30 daqiqa
        3-blok: 1 soat
        Redis key: `login_block_count:${email}` → TTL: 24 soat
```

## 5.5 2FA jarayoni

```
2FA yoqish:
    1. Server TOTP secret generatsiya qiladi (otplib)
    2. QR-code URL qaytaradi (Google Authenticator uchun)
    3. Foydalanuvchi kodni tekshiradi (tasdiqlash)
    4. 10 ta backup kod generatsiya qilinadi
    5. Secret va backup kodlar DB ga saqlanadi

2FA bilan login:
    1. Email + Parol → Muvaffaqiyatli
    2. Agar twoFactorEnabled = true:
         → Faqat vaqtinchalik token qaytariladi (2fa_required: true)
         → Klient 6 raqamli kodni so'raydi
         → Server TOTP tekshiradi (otplib.authenticator.verify)
         → Muvaffaqiyatli → Access + Refresh token beriladi
```

---

# 6. API endpointlar — barcha modullar

## 6.1 API konventsiyalar

- **Base URL:** `/api/v1`
- **Format:** JSON
- **Autentifikatsiya:** Bearer JWT token (Authorization header)
- **Paginatsiya:** `?page=1&limit=20` → `{ data: [], meta: { total, page, limit, totalPages } }`
- **Saralash:** `?sort=createdAt&order=desc`
- **Filtrlash:** `?status=ACTIVE&groupId=xxx`
- **Qidiruv:** `?search=Ali`
- **HTTP kodlar:** 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable, 429 Too Many Requests, 500 Internal Error

**Umumiy response formati:**

```json
{
  "success": true,
  "data": { ... },
  "meta": { "total": 100, "page": 1, "limit": 20, "totalPages": 5 },
  "message": "Muvaffaqiyatli"
}
```

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email noto'g'ri formatda",
    "details": [{ "field": "email", "message": "Email noto'g'ri" }]
  }
}
```

## 6.2 Auth moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| POST | `/auth/login` | Email + parol bilan kirish | Public |
| POST | `/auth/login/phone` | Telefon + OTP bilan kirish | Public |
| POST | `/auth/verify-2fa` | 2FA kodini tekshirish | Public |
| POST | `/auth/refresh` | Tokenni yangilash | Public |
| POST | `/auth/logout` | Chiqish (session o'chirish) | Auth |
| POST | `/auth/forgot-password` | Parol tiklash so'rovi | Public |
| POST | `/auth/reset-password` | Yangi parol belgilash | Public |
| GET | `/auth/me` | Joriy foydalanuvchi ma'lumoti | Auth |
| PATCH | `/auth/change-password` | Parolni o'zgartirish | Auth |
| POST | `/auth/2fa/enable` | 2FA yoqish (QR generatsiya) | Auth |
| POST | `/auth/2fa/verify` | 2FA tasdiqlash | Auth |
| DELETE | `/auth/2fa/disable` | 2FA o'chirish | Auth |
| GET | `/auth/sessions` | Faol sessiyalar ro'yxati | Auth |
| DELETE | `/auth/sessions/:id` | Sessiyani tugatish | Auth |

## 6.3 Centers (Markazlar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/centers` | Barcha markazlar ro'yxati | Superadmin |
| POST | `/centers` | Yangi markaz yaratish | Superadmin |
| GET | `/centers/:id` | Markaz ma'lumoti | Superadmin |
| PATCH | `/centers/:id` | Markaz tahrirlash | Superadmin |
| PATCH | `/centers/:id/status` | Markaz holatini o'zgartirish | Superadmin |
| PATCH | `/centers/:id/plan` | Tarif rejasini o'zgartirish | Superadmin |
| GET | `/centers/my` | O'z markazi ma'lumoti | Admin |
| PATCH | `/centers/my/settings` | Markaz sozlamalari | Admin |
| PATCH | `/centers/my/coin-settings` | Coin sozlamalari | Admin |
| PATCH | `/centers/my/notification-settings` | Bildirishnoma sozlamalari | Admin |
| PATCH | `/centers/my/gamification-settings` | Gamification sozlamalari | Admin |
| POST | `/centers/my/logo` | Logo yuklash | Admin |

## 6.4 Students (O'quvchilar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/students` | O'quvchilar ro'yxati | Admin, Teacher |
| POST | `/students` | Yangi o'quvchi qo'shish | Admin |
| POST | `/students/import` | CSV import | Admin |
| GET | `/students/import/template` | CSV shablon yuklab olish | Admin |
| GET | `/students/:id` | O'quvchi profili | Admin, Teacher |
| PATCH | `/students/:id` | O'quvchi tahrirlash | Admin |
| PATCH | `/students/:id/status` | O'quvchi holatini o'zgartirish | Admin |
| POST | `/students/:id/groups` | Guruhga biriktirish | Admin |
| DELETE | `/students/:id/groups/:groupId` | Guruhdan chiqarish | Admin |
| GET | `/students/:id/coins` | Coin tarixi | Admin, Teacher, Student, Parent |
| GET | `/students/:id/attendance` | Davomat tarixi | Admin, Teacher, Student, Parent |
| GET | `/students/:id/tasks` | Vazifalar | Admin, Teacher, Student, Parent |
| GET | `/students/:id/badges` | Badge'lar | All |
| GET | `/students/:id/stats` | Statistika | Admin, Teacher, Student, Parent |

## 6.5 Teachers (O'qituvchilar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/teachers` | O'qituvchilar ro'yxati | Admin |
| POST | `/teachers` | Yangi o'qituvchi qo'shish | Admin |
| GET | `/teachers/:id` | O'qituvchi profili | Admin |
| PATCH | `/teachers/:id` | O'qituvchi tahrirlash | Admin |
| DELETE | `/teachers/:id` | O'qituvchi o'chirish (soft) | Admin |
| GET | `/teachers/:id/stats` | Faollik statistikasi | Admin |
| GET | `/teachers/:id/groups` | Biriktirilgan guruhlar | Admin, Teacher |
| GET | `/teachers/ranking` | O'qituvchilar reytingi | Admin |

## 6.6 Groups (Guruhlar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/groups` | Guruhlar ro'yxati | Admin, Teacher |
| POST | `/groups` | Yangi guruh yaratish | Admin |
| GET | `/groups/:id` | Guruh ma'lumoti | Admin, Teacher |
| PATCH | `/groups/:id` | Guruh tahrirlash | Admin |
| DELETE | `/groups/:id` | Guruh arxivlash | Admin |
| GET | `/groups/:id/students` | Guruh o'quvchilari | Admin, Teacher |
| POST | `/groups/:id/students` | O'quvchi qo'shish | Admin |
| DELETE | `/groups/:id/students/:studentId` | O'quvchi chiqarish | Admin |
| POST | `/groups/:id/teachers` | O'qituvchi biriktirish | Admin |
| GET | `/groups/:id/stats` | Guruh statistikasi | Admin, Teacher |

## 6.7 Coins (EduCoin Engine) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| POST | `/coins/give` | Coin berish (bir yoki ko'p o'quvchiga) | Teacher, Admin |
| POST | `/coins/adjust` | Admin adjustment (+/-) | Admin |
| GET | `/coins/transactions` | Tranzaksiyalar ro'yxati (filter bilan) | Admin |
| GET | `/coins/transactions/:id` | Tranzaksiya detali | Admin |
| GET | `/coins/stats` | Coin statistikasi (markaz bo'yicha) | Admin |
| GET | `/coins/my` | O'z coin balansim | Student |
| GET | `/coins/my/transactions` | O'z tranzaksiyalarim | Student |

## 6.8 Attendance (Davomat) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| POST | `/attendance/mark` | Qo'lda davomat belgilash (bulk) | Teacher |
| GET | `/attendance/group/:groupId/today` | Bugungi davomat | Teacher |
| GET | `/attendance/group/:groupId/date/:date` | Belgilangan sana | Teacher, Admin |
| GET | `/attendance/group/:groupId/stats` | Guruh davomat statistikasi | Teacher, Admin |
| POST | `/attendance/qr/generate` | QR sessiya yaratish | Teacher |
| POST | `/attendance/qr/scan` | QR skanerlash (o'quvchi) | Student |
| GET | `/attendance/qr/:sessionId/status` | QR sessiya holati (realtime) | Teacher |
| PATCH | `/attendance/:id` | Davomat tuzatish | Teacher, Admin |
| GET | `/attendance/my` | O'z davomat tarixim | Student |

## 6.9 Tasks (Vazifalar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/tasks` | Vazifalar ro'yxati | Teacher, Admin |
| POST | `/tasks` | Yangi vazifa yaratish | Teacher |
| POST | `/tasks/bulk` | Guruhga vazifa berish (bulk) | Teacher |
| GET | `/tasks/:id` | Vazifa detali | Teacher, Admin, Student |
| PATCH | `/tasks/:id/review` | Vazifani tekshirish (approve/reject) | Teacher |
| DELETE | `/tasks/:id` | Vazifani o'chirish | Teacher |
| GET | `/tasks/my` | O'z vazifalarim | Student |
| GET | `/tasks/stats` | Vazifa statistikasi | Teacher, Admin |

## 6.10 Gamification moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/gamification/levels` | Level konfiguratsiyasi | All |
| PUT | `/gamification/levels` | Level konfiguratsiyasini o'zgartirish | Admin |
| GET | `/gamification/badges` | Badge ta'riflari | All |
| POST | `/gamification/badges` | Yangi badge yaratish | Admin |
| PATCH | `/gamification/badges/:id` | Badge tahrirlash | Admin |
| DELETE | `/gamification/badges/:id` | Badge o'chirish | Admin |
| GET | `/gamification/challenges` | Challengelar ro'yxati | All |
| POST | `/gamification/challenges` | Yangi challenge yaratish | Admin |
| PATCH | `/gamification/challenges/:id` | Challenge tahrirlash | Admin |
| DELETE | `/gamification/challenges/:id` | Challenge o'chirish | Admin |
| GET | `/gamification/challenges/:id/results` | Challenge natijalari | All |
| GET | `/gamification/my` | O'z gamification holati | Student |

## 6.11 Leaderboard moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/leaderboard/weekly` | Haftalik reyting | All |
| GET | `/leaderboard/monthly` | Oylik reyting | All |
| GET | `/leaderboard/all-time` | Umumiy reyting | All |
| GET | `/leaderboard/group/:groupId` | Guruh ichida reyting | All |
| GET | `/leaderboard/my-rank` | O'z o'rnim | Student |

## 6.12 Portfolio moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/portfolio/:studentId` | O'quvchi portfoliosi (auth) | Admin, Teacher, Student, Parent |
| GET | `/portfolio/public/:slug` | Ochiq portfolio (auth shart emas) | Public |
| PATCH | `/portfolio/:studentId/settings` | Portfolio sozlamalari | Admin, Parent |
| GET | `/portfolio/:studentId/pdf` | PDF eksport | Admin, Parent, Student |
| GET | `/portfolio/:studentId/qrcode` | QR-code generatsiya | Admin, Parent |
| POST | `/portfolio/:studentId/comments` | O'qituvchi izoh qo'shish | Teacher |

## 6.13 Store (Do'kon) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/store/products` | Mahsulotlar ro'yxati | All |
| POST | `/store/products` | Yangi mahsulot | Admin |
| PATCH | `/store/products/:id` | Mahsulot tahrirlash | Admin |
| DELETE | `/store/products/:id` | Mahsulot o'chirish | Admin |
| POST | `/store/products/:id/images` | Rasm yuklash | Admin |
| POST | `/store/purchase` | Sotib olish | Student |
| GET | `/store/orders` | Buyurtmalar ro'yxati | Admin |
| PATCH | `/store/orders/:id/status` | Buyurtma holatini o'zgartirish | Admin |
| GET | `/store/my-orders` | O'z buyurtmalarim | Student |
| GET | `/store/stats` | Do'kon statistikasi | Admin |

## 6.14 Notifications (Bildirishnomalar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/notifications` | O'z bildirishnomalarim | Auth |
| GET | `/notifications/unread-count` | O'qilmagan soni | Auth |
| PATCH | `/notifications/:id/read` | O'qildi belgilash | Auth |
| PATCH | `/notifications/read-all` | Hammasini o'qildi | Auth |
| DELETE | `/notifications/:id` | Bildirishnomani o'chirish | Auth |
| POST | `/notifications/telegram/link` | Telegram ulash kodi | Auth |
| POST | `/notifications/telegram/verify` | Telegram tasdiqlash | Auth |
| PATCH | `/notifications/settings` | Bildirishnoma sozlamalari | Auth |

## 6.15 Parents (Ota-onalar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/parents` | Ota-onalar ro'yxati | Admin |
| POST | `/parents` | Yangi ota-ona qo'shish | Admin |
| PATCH | `/parents/:id` | Ota-ona tahrirlash | Admin |
| POST | `/parents/:id/link-child` | Farzandga bog'lash | Admin |
| DELETE | `/parents/:id/unlink-child/:studentId` | Bog'lanishni uzish | Admin |
| GET | `/parents/my-children` | Farzandlarim ro'yxati | Parent |
| GET | `/parents/my-children/:studentId/dashboard` | Farzand dashboard | Parent |

## 6.16 Dashboard moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/dashboard/today` | Bugungi ko'rsatkichlar | Admin |
| GET | `/dashboard/monthly` | Oylik ko'rsatkichlar | Admin |
| GET | `/dashboard/charts/coins` | Coin grafik ma'lumoti | Admin |
| GET | `/dashboard/charts/attendance` | Davomat grafik ma'lumoti | Admin |
| GET | `/dashboard/charts/groups` | Guruhlar taqqoslash | Admin |
| GET | `/dashboard/top-students` | Top o'quvchilar | Admin |
| GET | `/dashboard/top-teachers` | Top o'qituvchilar | Admin |
| GET | `/dashboard/alerts` | Ogohlantirishlar | Admin |
| GET | `/dashboard/superadmin` | Platforma statistikasi | Superadmin |

## 6.17 Reports (Hisobotlar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/reports/attendance` | Davomat hisoboti (Excel/PDF) | Admin |
| GET | `/reports/coins` | Coin hisoboti (Excel) | Admin |
| GET | `/reports/student/:id` | O'quvchi profil hisoboti (PDF) | Admin |
| GET | `/reports/teachers` | O'qituvchi faollik hisoboti (Excel) | Admin |
| GET | `/reports/groups` | Guruh statistikasi (Excel) | Admin |
| GET | `/reports/weekly` | Haftalik yig'ma (PDF) | Admin |
| GET | `/reports/monthly` | Oylik yig'ma (PDF) | Admin |
| GET | `/reports/payments` | To'lov hisoboti (Excel) | Admin |

## 6.18 Payments (To'lovlar) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/payments/invoices` | Invoice'lar ro'yxati | Admin |
| POST | `/payments/invoices` | Yangi invoice yaratish | Admin |
| POST | `/payments/invoices/bulk` | Ko'plab invoice (oy uchun) | Admin |
| PATCH | `/payments/invoices/:id` | Invoice tahrirlash | Admin |
| PATCH | `/payments/invoices/:id/status` | Invoice holatini o'zgartirish | Admin |
| GET | `/payments/invoices/:id/pay-link` | To'lov linki generatsiya | Admin |
| POST | `/payments/payme/webhook` | Payme callback | Public (IP check) |
| POST | `/payments/click/webhook` | Click callback | Public (IP check) |
| GET | `/payments/my-invoices` | O'z invoice'larim | Parent |
| GET | `/payments/stats` | To'lov statistikasi | Admin |

## 6.19 Schedule (Jadval) moduli

| Metod | Endpoint | Tavsif | Rol |
|-------|----------|--------|-----|
| GET | `/schedule` | Haftalik jadval | Admin, Teacher |
| POST | `/schedule` | Yangi dars qo'shish | Admin |
| PATCH | `/schedule/:id` | Darsni tahrirlash | Admin |
| DELETE | `/schedule/:id` | Darsni o'chirish | Admin |
| GET | `/schedule/teacher/:teacherId` | O'qituvchi jadvali | Admin, Teacher |
| GET | `/schedule/group/:groupId` | Guruh jadvali | Admin, Teacher |
| GET | `/schedule/conflicts` | To'qnashuvlarni tekshirish | Admin |
| GET | `/schedule/holidays` | Dam olish kunlari | Admin |
| POST | `/schedule/holidays` | Dam olish kuni qo'shish | Admin |
| DELETE | `/schedule/holidays/:id` | Dam olish kuni o'chirish | Admin |
| GET | `/schedule/ical` | iCal eksport (Google Calendar uchun) | Teacher, Parent |

---

# 7. Real-time arxitektura (WebSocket)

## 7.1 Socket.io Gateway (NestJS)

```
Ulanish jarayoni:
    Klient → Socket.io handshake → JWT token tekshiriladi
        → Muvaffaqiyatli: foydalanuvchi "room" larga qo'shiladi
        → Muvaffaqiyatsiz: ulanish rad etiladi

Room turlari:
    - center:{centerId}          → markaz ichidagi barcha hodisalar
    - group:{groupId}            → guruh ichidagi hodisalar
    - student:{studentId}        → individual o'quvchi hodisalari
    - parent:{parentId}          → ota-ona hodisalari
    - user:{userId}              → individual bildirishnomalar
```

## 7.2 WebSocket hodisalari

| Hodisa (Event) | Room | Payload | Tavsif |
|----------------|------|---------|--------|
| `coin:received` | student:{id}, parent:{id} | `{ studentId, amount, balance, actorName, note }` | Coin berildi |
| `coin:deducted` | student:{id}, parent:{id} | `{ studentId, amount, balance, reason }` | Coin yechildi |
| `attendance:marked` | group:{id} | `{ studentId, status, groupId }` | Davomat belgilandi |
| `attendance:qr-scanned` | group:{id} | `{ studentId, groupId }` | QR skanerlandi |
| `task:assigned` | student:{id} | `{ taskId, title, coinReward }` | Vazifa berildi |
| `task:reviewed` | student:{id}, parent:{id} | `{ taskId, status, coinReward }` | Vazifa tekshirildi |
| `level:up` | student:{id}, parent:{id} | `{ studentId, newLevel, levelName }` | Level oshdi |
| `badge:earned` | student:{id}, parent:{id} | `{ studentId, badgeName, badgeIcon }` | Badge olindi |
| `leaderboard:updated` | center:{id} | `{ type, top10 }` | Leaderboard yangilandi |
| `notification:new` | user:{id} | `{ id, type, title, body }` | Yangi bildirishnoma |
| `store:purchased` | student:{id}, center:{id} | `{ studentId, productName }` | Sotib olindi |

---

# 8. Background Jobs (navbat tizimi)

## 8.1 BullMQ queuelar

| Queue nomi | Maqsad | Prioritet |
|-----------|--------|-----------|
| `notifications` | Barcha bildirishnomalar (Telegram, Push, SMS) | Yuqori |
| `weekly-reports` | Haftalik hisobot generatsiya va yuborish | O'rta |
| `monthly-cycle` | Oylik tsikl (leaderboard, challenge, invoice) | O'rta |
| `streak-check` | Streak hisoblash va bonus berish | Yuqori |
| `badge-check` | Badge shartlarini tekshirish | O'rta |
| `reports` | Excel/PDF hisobot generatsiya | Past |
| `emails` | Email yuborish (parol tiklash, invoice) | Yuqori |
| `cleanup` | Eskirgan sessiyalar, tokenlar tozalash | Past |

## 8.2 Cron joblar

| Cron ifoda | Ish | Tavsif |
|-----------|-----|--------|
| `0 9 * * 1` | Haftalik hisobot | Har dushanba 09:00 da (sozlanadi) |
| `0 0 1 * *` | Oylik tsikl | Har oyning 1-sanasi 00:00 |
| `0 23 * * *` | Streak tekshirish | Har kecha 23:00 da |
| `0 8 * * *` | To'lov eslatma | Har kuni 08:00 da (muddat yaqinlashgan) |
| `0 2 * * *` | Cleanup | Har kuni 02:00 da |
| `*/5 * * * *` | Challenge yangilash | Har 5 daqiqada (faol challenge bo'lsa) |

## 8.3 Retry strategiya

```
Bildirishnoma yuborish:
    Urinish 1: darhol
    Urinish 2: 5 soniyadan keyin
    Urinish 3: 30 soniyadan keyin
    Urinish 4: 5 daqiqadan keyin
    → Barcha urinish muvaffaqiyatsiz → status: FAILED, logga yoziladi

Hisobot generatsiya:
    Urinish 1: darhol
    Urinish 2: 1 daqiqadan keyin
    Urinish 3: 5 daqiqadan keyin
    → Muvaffaqiyatsiz → adminni ogohlantirish
```

---

# 9. Fayl saqlash tizimi

## 9.1 S3-compatible storage (MinIO)

```
Bucket struktura:
    edupulse/
    ├── centers/{centerId}/
    │   ├── logo/              # Markaz logotipi
    │   ├── products/          # Do'kon mahsulot rasmlari
    │   └── reports/           # Generatsiya qilingan hisobotlar
    ├── users/{userId}/
    │   └── avatar/            # Profil rasmi
    └── temp/                  # Vaqtinchalik fayllar (24 soatdan keyin o'chiriladi)
```

## 9.2 Rasm yuklash pipeline

```
Foydalanuvchi rasm yuklaydi
    → Multer middleware (hajm cheki: 5MB, faqat jpg/png/webp)
        → Sharp bilan resize va optimizatsiya:
            - Avatar: 200x200 (crop), WebP, sifat 80%
            - Logo: max 400x400 (fit), WebP, sifat 85%
            - Mahsulot: max 800x800 (fit), WebP, sifat 85%
            - Thumbnail: 100x100 (crop), WebP, sifat 70%
        → S3 ga yuklash (noyob filename: uuid + original extension)
        → URL ni DB ga saqlash
```

---

# 10. Keshlash strategiyasi (Redis)

## 10.1 Cache pattern'lari

| Key pattern | TTL | Tavsif |
|------------|-----|--------|
| `center:{id}` | 1 soat | Markaz ma'lumoti va sozlamalari |
| `user:{id}` | 30 daqiqa | Foydalanuvchi profili |
| `student:{id}:balance` | — | Coin balansi (har tranzaksiyada yangilanadi) |
| `student:{id}:level` | — | Joriy level |
| `student:{id}:streak` | 24 soat | Joriy streak |
| `leaderboard:center:{id}:weekly` | 5 daqiqa | Haftalik leaderboard |
| `leaderboard:center:{id}:monthly` | 5 daqiqa | Oylik leaderboard |
| `leaderboard:center:{id}:alltime` | 10 daqiqa | Umumiy leaderboard |
| `leaderboard:group:{id}` | 5 daqiqa | Guruh ichida leaderboard |
| `dashboard:center:{id}:today` | 1 daqiqa | Bugungi dashboard |
| `schedule:center:{id}` | 1 soat | Dars jadvali |
| `qr:{token}` | 30 daqiqa | QR sessiya ma'lumoti |
| `telegram:link:{code}` | 10 daqiqa | Telegram linking kodi |
| `login_attempts:{email}` | 15 daqiqa | Login urinishlar soni |
| `login_blocked:{email}` | 15-60 daqiqa | Bloklangan email |
| `rate_limit:{ip}:{endpoint}` | 1 daqiqa | Rate limiting |

## 10.2 Cache invalidation

```
Coin berilganda:
    1. student:{id}:balance → yangilanadi
    2. student:{id}:level → tekshiriladi, kerak bo'lsa yangilanadi
    3. leaderboard:center:{centerId}:* → o'chiriladi (lazy rebuild)
    4. dashboard:center:{centerId}:today → o'chiriladi

O'quvchi qo'shilganda/o'chirilganda:
    1. center:{centerId} → o'chiriladi
    
Jadval o'zgarganda:
    1. schedule:center:{centerId} → o'chiriladi
```

---

# 11. Bildirishnoma tizimi texnik arxitekturasi

## 11.1 Telegram bot arxitekturasi

```
NestJS Telegraf moduli
    │
    ├── Webhook rejimi (production)
    │     Nginx → /api/v1/telegram/webhook → NestJS → Telegraf
    │
    └── Long polling rejimi (development)
          NestJS → Telegraf → Telegram API

Bot buyruqlari:
    /start              → Linking jarayonini boshlash
    /start {linkCode}   → Avtomatik ulash (deep link)
    /balance            → Coin balansi
    /attendance         → Oxirgi hafta davomat
    /help               → Yordam

Xabar yuborish (Notification Worker):
    BullMQ notification queue → Worker:
        1. Notification DB dan olinadi
        2. Foydalanuvchining telegramChatId tekshiriladi
        3. Telegraf orqali shaxsiy chatga xabar yuboriladi
        4. Muvaffaqiyatli → status: SENT
        5. Xato → retry (3 marta)
```

## 11.2 Push notification (Web Push)

```
1. Frontend: Service Worker ro'yxatga olinadi
2. Subscription endpoint va keys backend'ga yuboriladi
3. User.pushTokens ga saqlanadi
4. Bildirishnoma kerak bo'lganda: web-push kutubxonasi orqali yuboriladi
```

---

# 12. To'lov integratsiyasi

## 12.1 Payme integratsiya

```
1. Admin invoice yaratadi (summa, o'quvchi, oy)
2. To'lov linki generatsiya qilinadi:
     https://checkout.paycom.uz/{merchant_id}?amount={amount_tiyin}&account[invoice_id]={id}
3. Ota-onaga Telegram/SMS orqali yuboriladi
4. Ota-ona to'laydi
5. Payme webhook (POST /payments/payme/webhook):
     - CreateTransaction → tranzaksiya yaratish
     - PerformTransaction → to'lovni tasdiqlash
     - CancelTransaction → bekor qilish
     - CheckPerformTransaction → to'lov mumkinligini tekshirish
     - CheckTransaction → tranzaksiya holatini tekshirish
     - GetStatement → tranzaksiyalar ro'yxati
6. Invoice holati yangilanadi → PAID
7. Ota-onaga tasdiqlash xabari
```

## 12.2 Click integratsiya

```
1. Xuddi Payme ga o'xshash jarayon
2. Click webhook endpointlari:
     - Prepare → to'lovga tayyorlik
     - Complete → to'lovni tasdiqlash
3. Xavfsizlik: sign_time + sign_string + secret orqali tekshirish
```

---

# 13. Ko'p tillilik (i18n) texnik yechimi

## 13.1 Frontend (next-intl)

```
messages/
├── uz.json   → { "dashboard.title": "Boshqaruv paneli", ... }
├── ru.json   → { "dashboard.title": "Панель управления", ... }
└── en.json   → { "dashboard.title": "Dashboard", ... }

Ishlatish:
    const t = useTranslations('dashboard');
    <h1>{t('title')}</h1>

URL pattern:
    /uz/dashboard   → O'zbekcha
    /ru/dashboard   → Ruscha
    /en/dashboard   → Inglizcha
```

## 13.2 Backend bildirishnoma tarjimalari

```
Har bir notification turi uchun 3 tilda shablon:
    COIN_RECEIVED:
        uz: "{{studentName}} {{amount}} ta {{coinName}} oldi! Balans: {{balance}}"
        ru: "{{studentName}} получил(а) {{amount}} {{coinName}}! Баланс: {{balance}}"
        en: "{{studentName}} received {{amount}} {{coinName}}! Balance: {{balance}}"

Yuborish vaqtida foydalanuvchining tilida render qilinadi.
```

---

# 14. Xatolar boshqaruvi

## 14.1 Xato kodlari

| Kod | HTTP | Tavsif |
|-----|------|--------|
| AUTH_INVALID_CREDENTIALS | 401 | Email yoki parol noto'g'ri |
| AUTH_TOKEN_EXPIRED | 401 | Token muddati tugagan |
| AUTH_2FA_REQUIRED | 403 | 2FA kod kerak |
| AUTH_ACCOUNT_BLOCKED | 403 | Hisob bloklangan |
| TENANT_NOT_FOUND | 404 | Markaz topilmadi |
| TENANT_SUSPENDED | 403 | Markaz to'xtatilgan |
| STUDENT_NOT_FOUND | 404 | O'quvchi topilmadi |
| COIN_LIMIT_EXCEEDED | 422 | Coin limiti oshdi |
| COIN_INSUFFICIENT_BALANCE | 422 | Balans yetarli emas |
| TASK_ALREADY_REVIEWED | 409 | Vazifa allaqachon tekshirilgan |
| SCHEDULE_CONFLICT | 409 | Jadval to'qnashuvi |
| STORE_OUT_OF_STOCK | 422 | Mahsulot tugagan |
| PAYMENT_FAILED | 422 | To'lov muvaffaqiyatsiz |
| RATE_LIMIT_EXCEEDED | 429 | So'rovlar soni limiti oshdi |
| VALIDATION_ERROR | 400 | Ma'lumot validatsiya xatosi |
| INTERNAL_ERROR | 500 | Ichki server xatosi |

## 14.2 Global exception filter

```typescript
// Barcha xatolar bir formatda qaytariladi:
{
  "success": false,
  "error": {
    "code": "COIN_INSUFFICIENT_BALANCE",
    "message": "Balans yetarli emas. Joriy balans: 45 coin, kerak: 100 coin.",
    "statusCode": 422,
    "timestamp": "2025-01-15T10:30:00.000Z"
  }
}

// Production da stack trace ko'rsatilmaydi
// Development da stack trace qo'shiladi
```

---

# 15. Logging va monitoring

## 15.1 Logging darajalari

| Daraja | Qo'llanishi |
|--------|-------------|
| ERROR | Kutilmagan xatolar, DB ulanish uzilishi, xizmat ishlamayapti |
| WARN | Token muddati tugashi yaqin, disk hajmi kamaymoqda, rate limit |
| INFO | API so'rovlar, login/logout, muhim amallar |
| DEBUG | SQL querylar, Redis operatsiyalar (faqat development) |

## 15.2 Structured logging formati

```json
{
  "level": "info",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "requestId": "req_abc123",
  "userId": "user_xyz",
  "centerId": "center_123",
  "method": "POST",
  "path": "/api/v1/coins/give",
  "statusCode": 201,
  "responseTime": 45,
  "message": "Coin berildi: studentId=stu_456, amount=10"
}
```

## 15.3 Monitoring

```
Prometheus metrikalari:
    - http_requests_total (metod, path, status bo'yicha)
    - http_request_duration_seconds (histogram)
    - active_websocket_connections
    - bullmq_jobs_completed_total
    - bullmq_jobs_failed_total
    - database_query_duration_seconds
    - cache_hit_rate

Grafana dashboardlar:
    - API latency va throughput
    - Error rate
    - WebSocket ulanishlar soni
    - Queue hajmi va tezligi
    - Database query performance
    - Redis cache hit/miss

Sentry:
    - Barcha unhandled exception'lar
    - Performance monitoring
    - User context (userId, centerId, role)
```

---

# 16. Testlash strategiyasi

## 16.1 Test turlari

| Tur | Asbob | Qamrov | Maqsad |
|-----|-------|--------|--------|
| Unit test | Jest | Service, utils | Har bir funksiyani alohida tekshirish |
| Integration test | Jest + Supertest | Controller + Service + DB | API endpointlarni to'liq tekshirish |
| E2E test | Playwright | Frontend sahifalar | Foydalanuvchi stsenariylarini tekshirish |

## 16.2 Muhim test stsenariylari

```
Auth:
    ✓ Muvaffaqiyatli login (email + parol)
    ✓ Noto'g'ri parol bilan login (401)
    ✓ Bloklangan hisob bilan login (403)
    ✓ Token yangilash (refresh)
    ✓ 2FA bilan login jarayoni
    ✓ Brute-force himoya (5 urinishdan keyin blok)

Coin:
    ✓ O'qituvchi coin beradi → balans yangilanadi
    ✓ Limitdan oshiq coin berish → xato
    ✓ Boshqa guruh o'quvchisiga coin berish → 403
    ✓ Coin berilganda level tekshiriladi
    ✓ Coin berilganda leaderboard yangilanadi
    ✓ Admin adjustment (+ va -)
    ✓ Balans 0 dan pastga tushmaydi

Multi-tenant:
    ✓ Markaz A foydalanuvchisi markaz B ma'lumotini ko'ra olmaydi
    ✓ Superadmin barcha markazlarni ko'ra oladi
    ✓ Audit log yoziladi
```

---

# 17. CI/CD pipeline

## 17.1 GitHub Actions workflow

```
Push to main / PR:
    1. Install dependencies (npm ci)
    2. Lint (eslint)
    3. Type check (tsc --noEmit)
    4. Unit tests (jest)
    5. Integration tests (jest + test DB)
    6. Build (turbo build)
    
Push to main (merge):
    7. Docker image build
    8. Docker push to registry
    9. Deploy to staging
    10. E2E tests (Playwright on staging)
    11. Manual approval → Deploy to production
```

---

# 18. Deploy arxitekturasi

## 18.1 Docker Compose (production)

```yaml
services:
  nginx:
    image: nginx:alpine
    ports: ["80:80", "443:443"]
    volumes: [./nginx/nginx.conf:/etc/nginx/nginx.conf, ssl-certs:/etc/ssl]
    
  web:
    build: { context: ., dockerfile: docker/Dockerfile.web }
    environment: [NODE_ENV=production]
    ports: ["3000:3000"]
    
  api:
    build: { context: ., dockerfile: docker/Dockerfile.api }
    environment: [NODE_ENV=production]
    ports: ["4000:4000", "4001:4001"]
    depends_on: [postgres, redis, minio]
    
  postgres:
    image: postgres:16-alpine
    volumes: [postgres-data:/var/lib/postgresql/data]
    environment: [POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD]
    
  redis:
    image: redis:7-alpine
    volumes: [redis-data:/data]
    command: redis-server --requirepass ${REDIS_PASSWORD}
    
  minio:
    image: minio/minio
    volumes: [minio-data:/data]
    command: server /data --console-address ":9001"
```

## 18.2 Nginx konfiguratsiya

```nginx
server {
    listen 443 ssl http2;
    server_name edupulse.uz;

    ssl_certificate /etc/ssl/fullchain.pem;
    ssl_certificate_key /etc/ssl/privkey.pem;

    # Frontend
    location / {
        proxy_pass http://web:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # API
    location /api/ {
        proxy_pass http://api:4000;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # WebSocket
    location /socket.io/ {
        proxy_pass http://api:4001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Static files (MinIO)
    location /files/ {
        proxy_pass http://minio:9000/edupulse/;
    }
}
```

---

# 19. Environment variables

```bash
# ═══════ UMUMIY ═══════
NODE_ENV=production
APP_NAME=EduPulse
APP_URL=https://edupulse.uz
API_URL=https://edupulse.uz/api/v1

# ═══════ DATABASE ═══════
DATABASE_URL=postgresql://edupulse:***@postgres:5432/edupulse
DATABASE_POOL_MIN=5
DATABASE_POOL_MAX=20

# ═══════ REDIS ═══════
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=***

# ═══════ JWT ═══════
JWT_ACCESS_SECRET=***
JWT_REFRESH_SECRET=***
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d

# ═══════ 2FA ═══════
TOTP_ISSUER=EduPulse

# ═══════ S3 / MINIO ═══════
S3_ENDPOINT=http://minio:9000
S3_ACCESS_KEY=***
S3_SECRET_KEY=***
S3_BUCKET=edupulse
S3_PUBLIC_URL=https://edupulse.uz/files

# ═══════ TELEGRAM ═══════
TELEGRAM_BOT_TOKEN=***
TELEGRAM_WEBHOOK_URL=https://edupulse.uz/api/v1/telegram/webhook

# ═══════ PAYME ═══════
PAYME_MERCHANT_ID=***
PAYME_SECRET_KEY=***
PAYME_TEST_MODE=false

# ═══════ CLICK ═══════
CLICK_MERCHANT_ID=***
CLICK_SERVICE_ID=***
CLICK_SECRET_KEY=***
CLICK_TEST_MODE=false

# ═══════ EMAIL (SMTP) ═══════
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=***
SMTP_PASS=***
SMTP_FROM=noreply@edupulse.uz

# ═══════ SENTRY ═══════
SENTRY_DSN=https://***@sentry.io/***

# ═══════ RATE LIMITING ═══════
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

---

# 20. Xavfsizlik implementatsiyasi

## 20.1 Xavfsizlik cheklistasi

| Himoya | Implementatsiya | Qo'llanish joyi |
|--------|----------------|-----------------|
| HTTPS | TLS 1.3, Let's Encrypt | Nginx |
| Parol hashing | bcrypt, 12 rounds | Auth service |
| JWT signing | HS256, qisqa muddatli access | Auth guard |
| CSRF himoya | SameSite cookie, CSRF token | Frontend |
| XSS himoya | CSP header, input sanitize | Helmet, validation |
| SQL injection | Prisma parameterized queries | ORM |
| Rate limiting | @nestjs/throttler (100 req/min) | Global |
| Brute-force | Redis counter + progressive block | Auth |
| File upload | Tur va hajm cheki (5MB, jpg/png/webp) | Multer |
| CORS | Faqat ruxsat berilgan domenlar | NestJS CORS |
| Helmet | Security HTTP headers | NestJS middleware |
| RLS | PostgreSQL Row Level Security | Database |
| Input validation | class-validator + Zod | DTO, pipes |
| Audit logging | Har bir muhim amal qayd qilinadi | AuditLog jadval |
| Dependency scanning | npm audit, Dependabot | CI/CD |
| Secret management | Environment variables, .env.vault | Deployment |

## 20.2 CORS sozlamalari

```typescript
app.enableCors({
  origin: [
    'https://edupulse.uz',
    'https://www.edupulse.uz',
    process.env.NODE_ENV === 'development' && 'http://localhost:3000',
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
  maxAge: 86400, // 24 soat
});
```

## 20.3 Rate limiting qoidalari

| Endpoint guruhi | Limit | Vaqt oynasi |
|----------------|-------|-------------|
| `/auth/login` | 5 ta so'rov | 15 daqiqa |
| `/auth/forgot-password` | 3 ta so'rov | 1 soat |
| `/coins/give` | 60 ta so'rov | 1 daqiqa |
| `/attendance/qr/scan` | 10 ta so'rov | 1 daqiqa |
| Boshqa GET endpointlar | 100 ta so'rov | 1 daqiqa |
| Boshqa POST/PATCH/DELETE | 60 ta so'rov | 1 daqiqa |

---

## Hujjat versiyalari

| Versiya | Sana | O'zgarishlar |
|---------|------|-------------|
| 1.0 | 2025 | Dastlabki texnik TZ |
| 2.0 | 2025 | Database schema, API endpointlar kengaytirildi |
| 3.0 | 2025 | NestJS + Next.js stack, to'liq 19 modul, WebSocket, BullMQ, Docker, CI/CD, monitoring, xavfsizlik qo'shildi |

---

**EduPulse** — Texnik spetsifikatsiya v3.0  
*Hujjat oxiri.*
