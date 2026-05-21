# EduPulse — Nazariy Texnik Topshiriq (TZ)

## O'quv Markazlari Uchun Zamonaviy Boshqaruv va Motivatsiya Platformasi

**Versiya:** 3.0  
**Sana:** 2025  
**Hujjat turi:** Nazariy texnik topshiriq (Business Requirements Document)  
**Platforma turi:** Multi-Tenant SaaS  

---

## Mundarija

1. [Loyiha haqida](#1-loyiha-haqida)
2. [Vizion, missiya va qadriyatlar](#2-vizion-missiya-va-qadriyatlar)
3. [Maqsadli auditoriya](#3-maqsadli-auditoriya)
4. [Foydalanuvchi rollari va vakolatlari](#4-foydalanuvchi-rollari-va-vakolatlari)
5. [Platformaning asosiy modullari](#5-platformaning-asosiy-modullari)
6. [Modul 1 — Autentifikatsiya va xavfsizlik](#6-modul-1--autentifikatsiya-va-xavfsizlik)
7. [Modul 2 — Markaz boshqaruvi](#7-modul-2--markaz-boshqaruvi)
8. [Modul 3 — O'quvchi boshqaruvi](#8-modul-3--oquvchi-boshqaruvi)
9. [Modul 4 — Guruh boshqaruvi](#9-modul-4--guruh-boshqaruvi)
10. [Modul 5 — O'qituvchi boshqaruvi](#10-modul-5--oqituvchi-boshqaruvi)
11. [Modul 6 — Coin tizimi (EduCoin Engine)](#11-modul-6--coin-tizimi-educoin-engine)
12. [Modul 7 — Davomat tizimi](#12-modul-7--davomat-tizimi)
13. [Modul 8 — Vazifa tizimi](#13-modul-8--vazifa-tizimi)
14. [Modul 9 — Gamification 2.0](#14-modul-9--gamification-20)
15. [Modul 10 — Leaderboard va reyting](#15-modul-10--leaderboard-va-reyting)
16. [Modul 11 — Raqamli portfolio (Digital Portfolio)](#16-modul-11--raqamli-portfolio-digital-portfolio)
17. [Modul 12 — Do'kon tizimi (Coin Store)](#17-modul-12--dokon-tizimi-coin-store)
18. [Modul 13 — Bildirishnoma tizimi](#18-modul-13--bildirishnoma-tizimi)
19. [Modul 14 — Ota-ona paneli](#19-modul-14--ota-ona-paneli)
20. [Modul 15 — Admin dashboard va analitika](#20-modul-15--admin-dashboard-va-analitika)
21. [Modul 16 — Hisobotlar va eksport](#21-modul-16--hisobotlar-va-eksport)
22. [Modul 17 — To'lov tizimi](#22-modul-17--tolov-tizimi)
23. [Modul 18 — Smart Scheduling (Aqlli jadval)](#23-modul-18--smart-scheduling-aqlli-jadval)
24. [Modul 19 — Ko'p tillilik (i18n)](#24-modul-19--kop-tillilik-i18n)
25. [Asosiy biznes jarayonlari](#25-asosiy-biznes-jarayonlari)
26. [Biznes modeli va tarif rejalari](#26-biznes-modeli-va-tarif-rejalari)
27. [UI/UX talablari va dizayn tizimi](#27-uiux-talablari-va-dizayn-tizimi)
28. [Nofunksional talablar](#28-nofunksional-talablar)
29. [Raqobat tahlili va farqli tomonlar](#29-raqobat-tahlili-va-farqli-tomonlar)
30. [Loyiha bosqichlari va roadmap](#30-loyiha-bosqichlari-va-roadmap)
31. [Ilovalar](#31-ilovalar)

---

# 1. Loyiha haqida

## 1.1 Umumiy tavsif

EduPulse — o'quv markazlari uchun yaratilgan zamonaviy, enterprise darajadagi boshqaruv va motivatsiya platformasi. Platforma o'qituvchilarga o'quvchilarni samarali boshqarish, ularni coin tizimi va gamification orqali rag'batlantirish, ota-onalarga real-time progress kuzatish, markaz adminlariga esa to'liq analitika va operatsion boshqaruv imkonini beradi.

Platforma bitta tizim doirasida bir nechta o'quv markazlariga xizmat ko'rsatadi (multi-tenant SaaS). Har bir markaz o'z ma'lumotlari, sozlamalari va foydalanuvchilari ustidan to'liq nazoratga ega bo'lib, boshqa markazlarning ma'lumotlaridan to'liq izolyatsiyalangan holda ishlaydi.

## 1.2 Asosiy g'oya va ish zanjiri

Platformaning butun mantig'i quyidagi uzluksiz zanjirga asoslangan:

```
O'qituvchi dars o'tadi
    → O'quvchi faolligiga qarab coin beradi
        → O'quvchi coin yig'adi, level oshadi, badge oladi
            → Coinlarini do'konda sarflaydi yoki reyting uchun saqlaydi
                → Ota-ona farzand progressini real-time kuzatadi
                    → Markaz admini umumiy statistika va analitikani ko'radi
                        → Platforma egasi barcha markazlar holatini nazorat qiladi
```

## 1.3 Platforma hal qiladigan muammolar

| Muammo | EduPulse yechimi |
|--------|------------------|
| O'quvchi motivatsiyasi past | Coin, level, badge, streak va do'kon tizimi orqali o'yin mexanikasi bilan rag'batlantirish |
| Ota-ona farzand progressidan bexabar | Real-time bildirishnomalar, haftalik hisobotlar, raqamli portfolio |
| Davomat qo'lda yoziladi | QR-code tezkor davomat yoki bir tugma bilan raqamli belgilash |
| Hisobotlar qog'ozda | Avtomatik hisobotlar — Excel, PDF formatida yuklab olish |
| Guruh va jadval chalkashligi | Smart scheduling — avtomatik jadval, conflict detection |
| O'qituvchi samaradorligi noma'lum | O'qituvchi faollik reytingi, coin berish statistikasi, guruh natijalari |
| Bir nechta markaz boshqaruvi | Multi-tenant arxitektura — bitta platformada cheksiz markazlar |
| Ma'lumot xavfsizligi | Har markaz to'liq izolyatsiyada, audit log, RBAC, 2FA |

## 1.4 Tizim chegaralari (Scope — V3.0)

**Qamrab olinadi:**
- O'quvchi, o'qituvchi, guruh boshqaruvi
- Coin tizimi va tranzaksiyalar
- Gamification 2.0 (level, badge, streak, challenge)
- Davomat tizimi (qo'lda va QR-code)
- Vazifa berish va tekshirish
- Leaderboard va reyting
- Raqamli portfolio (Digital Portfolio)
- Do'kon tizimi (Coin Store)
- Bildirishnomalar (Telegram, Push)
- Ota-ona paneli
- Admin dashboard va analitika
- Hisobotlar va eksport
- To'lov tizimi (Payme, Click)
- Smart Scheduling
- Ko'p tillilik (O'zbekcha, Ruscha, English)

**Qamrab olinmaydi (keyingi versiyalarda):**
- Video darslar va onlayn striming
- Onlayn test va kviz tizimi
- AI chatbot (sun'iy intellekt yordamchi)
- AI bashoratli analitika
- Maktab axborot tizimlari bilan integratsiya
- Diplom va sertifikat avtomatik generatsiyasi
- Video progress reports
- Markazlararo turnirlar

---

# 2. Vizion, missiya va qadriyatlar

## 2.1 Vizion

O'zbekistondagi har bir o'quv markazini zamonaviy, raqamli va samarali boshqaruv platformasi bilan ta'minlash. EduPulse — o'quv markazlari uchun standart bo'lishi kerak.

## 2.2 Missiya

O'quvchilarni rag'batlantirish, o'qituvchilarning ishini yengillashtirish va ota-onalarni farzandlari ta'lim jarayoniga real-time qo'shish orqali ta'lim sifatini tubdan oshirish.

## 2.3 Asosiy qadriyatlar

- **Shaffoflik** — ota-ona farzandining har bir qadamini ko'radi, markaz admin har bir raqamni ko'radi
- **Motivatsiya** — o'yin mexanikasi orqali o'qishni qiziqarli qilish
- **Ishonchlilik** — har bir harakat qayd qilinadi, ma'lumot yo'qolmaydi
- **Soddalik** — murakkab tizim, lekin oddiy va tushunarli interfeys
- **Xavfsizlik** — ma'lumotlar himoyalangan, rollar ajratilgan

---

# 3. Maqsadli auditoriya

## 3.1 Birlamchi foydalanuvchilar

**O'quv markazlari** — chet tili, matematika, fan olimpiadalari, dasturlash, kreativ ta'lim va boshqa yo'nalishlardagi xususiy o'quv markazlari. O'quvchilar yoshi 5 dan 25 gacha bo'lishi mumkin.

**O'qituvchilar** — markaz ichida dars o'tadigan mutaxassislar. Ular tizimning asosiy kundalik foydalanuvchilari — davomat, coin, vazifa bilan ishlaydi.

**Ota-onalar** — farzandlari o'quv markazida o'qiyotgan ota-onalar. Ular tizimga faqat ko'rish rejimida kirib, progressni kuzatadi.

## 3.2 Ikkilamchi foydalanuvchilar

**Markaz egalari / direktorlar** — markazni butunlay boshqaradigan shaxslar. Ular admin sifatida statistika, hisobot va boshqaruvni amalga oshiradi.

**Platforma operatorlari** — EduPulse platformasining o'zi. Superadmin sifatida barcha markazlarni nazorat qiladi, tarif rejalarini boshqaradi.

## 3.3 Geografik bozor

Birlamchi bozor — O'zbekiston (Toshkent, Samarqand, Buxoro, Namangan va boshqa shaharlar). Kelajakda — Markaziy Osiyo mintaqasi (Qozog'iston, Qirg'iziston, Tojikiston).

---

# 4. Foydalanuvchi rollari va vakolatlari

## 4.1 Rollar ierarxiyasi

Tizimda 5 ta asosiy rol mavjud. Har bir rol aniq belgilangan vakolatlar doirasida ishlaydi:

```
SUPERADMIN  ──  Platforma egasi (EduPulse jamoasi)
    │
    └── MARKAZ ADMIN  ──  O'quv markaz egasi / direktori
            │
            ├── O'QITUVCHI  ──  Dars o'tuvchi xodim
            │
            ├── O'QUVCHI  ──  Ta'lim oluvchi
            │
            └── OTA-ONA  ──  Farzand progressini kuzatuvchi
```

## 4.2 SUPERADMIN — Platforma egasi

Superadmin EduPulse platformasining o'zi uchun ishlaydi. Bu rol platformaning sog'lig'ini nazorat qiladi va markazlarga xizmat ko'rsatadi.

**Vakolatlari:**
- Barcha markazlarni ko'rish, qo'shish, tahrirlash, bloklash
- Markaz uchun tarif rejasini belgilash va o'zgartirish (Starter, Professional, Enterprise)
- Markaz litsenziya muddatini uzaytirish yoki to'xtatish
- Global platforma statistikasi — jami markazlar, jami foydalanuvchilar, jami tranzaksiyalar
- Istalgan markazga kirish (support maqsadida) — har bir kirish audit logga yoziladi
- Platforma sozlamalari — umumiy limitlar, xavfsizlik parametrlari
- Tarif narxlarini o'zgartirish
- To'lov holatlarini nazorat qilish

**Cheklovlar:**
- Superadmin o'quvchiga bevosita coin bera olmaydi
- Superadmin markaz ichidagi ma'lumotlarni o'zgartira olmaydi — faqat ko'radi

## 4.3 MARKAZ ADMIN — O'quv markaz egasi

Markaz admin o'z markazining to'liq boshqaruvchisi. U markaz ichidagi barcha jarayonlarni nazorat qiladi.

**Vakolatlari:**
- O'qituvchilarni qo'shish, tahrirlash, bloklash, arxivlash
- O'quvchilarni qo'shish (qo'lda yoki CSV import), tahrirlash, arxivlash
- Ota-onalarni qo'shish va farzandlarga bog'lash
- Guruhlarni yaratish, tahrirlash, arxivlash
- O'qituvchini guruhga biriktirish
- O'quvchini guruhga biriktirish yoki chiqarish
- Coin tizimini kuzatish — kim, kimga, qachon, qancha berganini ko'rish
- Maxsus hollarda coin berish yoki yechish (admin adjustment)
- Davomat statistikasini ko'rish
- Hisobotlarni ko'rish va yuklab olish (Excel, PDF)
- Markaz sozlamalarini boshqarish (nom, logo, kontaktlar, bildirishnoma sozlamalari)
- To'lov holatlarini kuzatish (kim to'lagan, kim to'lamagan)
- Do'kon mahsulotlarini boshqarish (qo'shish, tahrirlash, o'chirish)
- Jadval tuzish va boshqarish (Smart Scheduling)
- Gamification sozlamalari (level chegaralari, badge turlari)

**Cheklovlar:**
- Boshqa markazning ma'lumotlarini ko'ra olmaydi
- Superadmin vakolatlarini bajara olmaydi
- Audit logni o'chira yoki o'zgartira olmaydi

## 4.4 O'QITUVCHI

O'qituvchi kundalik dars jarayonining asosiy boshqaruvchisi. U o'z guruhlari bilan ishlaydi.

**Vakolatlari:**
- O'ziga biriktirilgan guruhlarni ko'rish
- Guruh ichidagi o'quvchilar ro'yxatini ko'rish
- Davomat belgilash (keldi / kelmadi / kech keldi) — qo'lda yoki QR-code orqali
- O'quvchilarga coin berish (bir yoki bir nechta o'quvchiga bir vaqtda)
- Har bir o'quvchi uchun vazifa yaratish (matn, deadline, coin mukofoti)
- Vazifani tekshirish — qildi (coin beriladi) yoki qilmadi
- O'z guruhidagi statistikani ko'rish (davomat foizi, coin dinamikasi)
- O'quvchi profil ma'lumotlarini ko'rish (faqat o'z guruhidagi)

**Cheklovlar:**
- Boshqa o'qituvchining guruhini ko'ra olmaydi
- O'quvchi profil ma'lumotlarini o'zgartira olmaydi
- Coin yecha olmaydi (faqat admin)
- Markaz sozlamalariga kira olmaydi
- Hisobotlarni yuklab ola olmaydi (faqat ko'rish)

## 4.5 O'QUVCHI

O'quvchi o'z hisobini ko'radi va coin tizimida ishtirok etadi.

**Vakolatlari:**
- O'z profilini ko'rish
- Coin balansi va to'liq tranzaksiya tarixini ko'rish (kim berdi, qachon, qancha, nima uchun)
- O'z davomat tarixini ko'rish
- Berilgan vazifalarni ko'rish va holatini bilish
- Leaderboard'da o'z o'rnini ko'rish
- O'z level, badge va streak ma'lumotlarini ko'rish
- Raqamli portfoliosini ko'rish
- Do'kondan mahsulot sotib olish (coin sarflash)
- Bildirishnomalarni o'qish
- Til sozlamasini o'zgartirish

**Cheklovlar:**
- Boshqa o'quvchining shaxsiy ma'lumotlarini ko'ra olmaydi
- Hech qanday ma'lumotni o'zgartira olmaydi (faqat ko'rish)
- Coin bera olmaydi
- O'ziga o'zi vazifa bera olmaydi

## 4.6 OTA-ONA

Ota-ona faqat ko'rish rejimida ishlaydi. Uning asosiy maqsadi — farzandining progressini real-time kuzatish.

**Vakolatlari:**
- Farzand(lar) profilini ko'rish (bir nechta farzandi bo'lishi mumkin)
- Real-time coin balansi — har coin olganda darhol ko'radi
- To'liq coin tarixi — kim berdi, qachon, qancha, nima uchun
- Davomat jadvali — vizual kalendar ko'rinishida
- Vazifalar holati — berilgan, bajarilgan, rad etilgan
- Leaderboard'da farzandning o'rni
- Farzandning level, badge, streak ma'lumotlari
- Raqamli portfolio
- Haftalik yig'ma hisobot (Telegram orqali)
- To'lov tarixi va joriy holat

**Cheklovlar:**
- Hech qanday ma'lumotni o'zgartira olmaydi — to'liq read-only
- Faqat o'z farzandining ma'lumotlarini ko'radi
- Boshqa o'quvchilarning shaxsiy ma'lumotlariga kira olmaydi

---

# 5. Platformaning asosiy modullari

EduPulse 19 ta mustaqil, lekin bir-biri bilan chambarchas bog'langan moduldan iborat:

| # | Modul | Tavsif | Prioritet |
|---|-------|--------|-----------|
| 1 | Autentifikatsiya va xavfsizlik | Login, token, 2FA, RBAC | Eng yuqori |
| 2 | Markaz boshqaruvi | Tenant yaratish, sozlash, litsenziya | Eng yuqori |
| 3 | O'quvchi boshqaruvi | CRUD, CSV import, profil | Eng yuqori |
| 4 | Guruh boshqaruvi | Guruh yaratish, biriktirish | Eng yuqori |
| 5 | O'qituvchi boshqaruvi | O'qituvchi CRUD, guruhga biriktirish | Eng yuqori |
| 6 | Coin tizimi (EduCoin Engine) | Coin berish, tranzaksiyalar, balans | Eng yuqori |
| 7 | Davomat tizimi | Qo'lda va QR-code davomat | Eng yuqori |
| 8 | Vazifa tizimi | Vazifa berish, tekshirish, coin mukofot | Yuqori |
| 9 | Gamification 2.0 | Level, badge, streak, challenge | Yuqori |
| 10 | Leaderboard va reyting | Haftalik, oylik, umumiy reyting | Yuqori |
| 11 | Raqamli portfolio | O'quvchi yutuqlari sahifasi | O'rta |
| 12 | Do'kon tizimi | Coin bilan mahsulot sotib olish | O'rta |
| 13 | Bildirishnoma tizimi | Telegram, Push, SMS | Yuqori |
| 14 | Ota-ona paneli | Read-only farzand kuzatuvi | Yuqori |
| 15 | Admin dashboard | Statistika, grafik, ko'rsatkichlar | Yuqori |
| 16 | Hisobotlar va eksport | Excel, PDF hisobotlar | O'rta |
| 17 | To'lov tizimi | Payme, Click integratsiya | O'rta |
| 18 | Smart Scheduling | Dars jadvali boshqaruvi | O'rta |
| 19 | Ko'p tillilik (i18n) | UZ, RU, EN | Yuqori |

---

# 6. Modul 1 — Autentifikatsiya va xavfsizlik

## 6.1 Maqsad

Foydalanuvchilarning xavfsiz kirishini ta'minlash, rollarini aniqlash va platformaga ruxsatsiz kirishning oldini olish.

## 6.2 Kirish usullari

| Usul | Kimlar uchun | Tavsif |
|------|-------------|--------|
| Email + parol | Barcha rollar | Klassik kirish usuli |
| Telefon + SMS OTP | Ota-ona, O'quvchi | Parol eslab qolish shart emas |
| Telegram bot orqali | Ota-ona, O'quvchi | /start → linking kodi → avtomatik kirish |

## 6.3 Sessiya boshqaruvi

- Kirganidan keyin foydalanuvchiga 2 ta token beriladi: access token (qisqa muddatli — 15 daqiqa) va refresh token (uzoq muddatli — 30 kun)
- Access token har so'rovda yuboriladi va server tomonida tekshiriladi
- Access token muddati tugaganda, refresh token orqali yangilanadi (foydalanuvchi qayta login qilmasligi uchun)
- Refresh token ishlatilganda eski token bekor qilinadi va yangi juft token beriladi (rotation strategiyasi)
- Foydalanuvchi bir vaqtda bir nechta qurilmadan kira oladi (multi-device)
- Istalgan qurilmadagi sessiyani alohida tugatish mumkin

## 6.4 Ikki bosqichli tekshiruv (2FA)

- Markaz admin uchun 2FA majburiy
- Superadmin uchun 2FA majburiy
- O'qituvchi uchun ixtiyoriy (markaz admini yoqishi mumkin)
- TOTP (Time-based One-Time Password) usuli — Google Authenticator yoki shunga o'xshash ilova
- Dastlabki sozlashda QR-code ko'rsatiladi
- Zaxira kodlari beriladi (bir martalik, 10 ta)

## 6.5 Parolni tiklash

- "Parolni unutdim" tugmasi → emailga tiklash linkini yuborish
- Link 1 soat amal qiladi, bir martalik
- Yangi parol kamida 8 belgi, katta harf, kichik harf va raqam talab qilinadi
- Parol o'zgartirilganda barcha mavjud sessiyalar tugatiladi

## 6.6 Brute-force himoya

- Bir email uchun 15 daqiqada 5 ta muvaffaqiyatsiz urinishdan keyin vaqtincha blok
- Blok vaqti progressiv — har keyingi blok uzunroq (15 min → 30 min → 1 soat)
- Admin panelda bloklangan IP va email ro'yxatini ko'rish mumkin
- Muvaffaqiyatli kirish urinishlar hisoblagichni tiklaydi

## 6.7 Rol asosidagi kirish nazorati (RBAC)

- Har bir endpoint (sahifa yoki API) aniq belgilangan rollarga ruxsat beradi
- Foydalanuvchi o'z rolidan yuqori vakolatlarni bajara olmaydi
- Rol tekshiruvi server tomonida amalga oshiriladi (frontend tekshiruv yetarli emas)
- Ruxsat yo'q bo'lsa — 403 Forbidden xatosi qaytariladi

## 6.8 Ma'lumot izolyatsiyasi (Multi-tenant)

- Har bir markaz o'z "ijarasida" ishlaydi — boshqa markaz ma'lumotlarini ko'ra olmaydi
- Har bir so'rov avtomatik ravishda foydalanuvchining markazi bilan cheklanadi
- Database darajasida himoya qo'llaniladi — ilova darajasidagi xato bo'lsa ham boshqa markaz ma'lumoti chiqmaydi
- Superadmin bundan mustasno — u barcha markazlarni ko'ra oladi (audit log bilan)

---

# 7. Modul 2 — Markaz boshqaruvi

## 7.1 Maqsad

Platformadagi o'quv markazlarni yaratish, sozlash va ularning hayot tsiklini boshqarish.

## 7.2 Markaz yaratish

Yangi markaz superadmin tomonidan yaratiladi. Kerakli ma'lumotlar:

- Markaz nomi (masalan, "Golden Education")
- Slug — URL uchun qisqa identifikator (masalan, golden-edu)
- Markaz logotipi (rasm yuklash)
- Bog'lanish ma'lumotlari — telefon, email, manzil
- Admin hisobi — markaz adminining email va vaqtinchalik paroli
- Tarif rejasi — Starter, Professional yoki Enterprise
- Litsenziya muddati — boshlanish va tugash sanasi

## 7.3 Markaz sozlamalari

Markaz admin quyidagilarni sozlay oladi:

**Umumiy sozlamalar:**
- Markaz nomi va logotipi
- Bog'lanish ma'lumotlari
- Ish vaqti (masalan, 09:00–21:00)
- Dam olish kunlari

**Coin sozlamalari:**
- Bir marta beriladigan maksimal coin miqdori (masalan, 100)
- Kunlik coin berish limiti (bir o'qituvchi uchun)
- Coin nomi (default: "EduCoin", lekin markaz o'zgartirishi mumkin, masalan "Yulduz", "Ball")

**Bildirishnoma sozlamalari:**
- Qaysi bildirishnomalar yuborilsin (coin, davomat, vazifa, haftalik hisobot)
- Haftalik hisobot kuni va soati (default: dushanba 09:00)
- Davomat eslatmasi — kelmagan o'quvchining ota-onasiga avtomatik xabar yuborish

**Gamification sozlamalari:**
- Level chegaralari (nechta coinda qaysi levelga o'tadi)
- Badge turlari va shartlari
- Streak bonusini yoqish/o'chirish

**Do'kon sozlamalari:**
- Do'konni yoqish yoki o'chirish
- Mahsulotlar boshqaruvi

## 7.4 Markaz holatlari

| Holat | Tavsif |
|-------|--------|
| Faol (Active) | To'liq ishlayapti |
| Sinov (Trial) | 14 kunlik bepul sinov davrida |
| To'xtatilgan (Suspended) | To'lov qilinmagan — faqat ko'rish rejimi |
| Bloklangan (Blocked) | Superadmin tomonidan to'liq bloklangan |
| Arxivlangan (Archived) | Faoliyat to'xtatilgan, lekin ma'lumotlar saqlanadi |

## 7.5 Tarif rejalari

| Xususiyat | Starter | Professional | Enterprise |
|-----------|---------|-------------|------------|
| Maksimal o'quvchilar | 100 | 500 | Cheksiz |
| Maksimal o'qituvchilar | 5 | 20 | Cheksiz |
| Maksimal guruhlar | 10 | 50 | Cheksiz |
| Gamification 2.0 | Asosiy | To'liq | To'liq |
| Do'kon tizimi | Yo'q | Ha | Ha |
| Raqamli portfolio | Yo'q | Ha | Ha |
| Smart Scheduling | Yo'q | Ha | Ha |
| Hisobot eksport | Cheklangan | To'liq | To'liq |
| Telegram bot | Ha | Ha | Ha |
| 2FA | Yo'q | Ha | Ha |
| Maxsus branding | Yo'q | Yo'q | Ha |
| API kirish | Yo'q | Yo'q | Ha |
| Prioritet qo'llab-quvvatlash | Yo'q | Ha | Ha |

---

# 8. Modul 3 — O'quvchi boshqaruvi

## 8.1 Maqsad

O'quv markazdagi barcha o'quvchilarni ro'yxatga olish, boshqarish va ularning to'liq profilini yuritish.

## 8.2 O'quvchi qo'shish usullari

**Qo'lda qo'shish:**
- Ism, familiya (majburiy)
- Tug'ilgan sana yoki yosh (ixtiyoriy)
- Telefon raqami (ixtiyoriy)
- Email (ixtiyoriy)
- Ota-ona kontaktlari — ism, telefon
- Guruhga biriktirish (bir yoki bir nechta)
- Izoh (ixtiyoriy)

**CSV orqali ko'plab qo'shish (bulk import):**
- Admin CSV faylni yuklaydi
- Tizim faylni tekshiradi — noto'g'ri qatorlar haqida xabar beradi
- Preview ko'rsatiladi — admin tasdiqlaydi
- Import boshlanadi — muvaffaqiyatli va xato qatorlar alohida ko'rsatiladi
- Takroriy o'quvchilar (ism + ota-ona telefoni bo'yicha) avtomatik aniqlanadi

## 8.3 O'quvchi profili

Har bir o'quvchining profil sahifasida quyidagi ma'lumotlar ko'rinadi:

- Shaxsiy ma'lumotlar — ism, familiya, yosh, kontaktlar
- Guruh(lar) — qaysi guruhlarda o'qiyapti
- Coin balansi — joriy balans va umumiy yig'ilgan coin
- Level va badge'lar — gamification holati
- Davomat statistikasi — foiz va kalendar ko'rinishi
- Vazifalar — berilgan, bajarilgan, kutilayotgan
- Leaderboard o'rni — guruhda va markazda
- Ota-ona ma'lumotlari — kim bog'langan
- Ro'yxatga olingan sana
- Oxirgi faollik vaqti

## 8.4 O'quvchi holatlari

| Holat | Tavsif |
|-------|--------|
| Faol (Active) | Hozirda o'qiyapti |
| Pauza (Paused) | Vaqtincha to'xtatilgan (masalan, kasallik) |
| Arxivlangan (Archived) | O'qishni tugatgan yoki chiqib ketgan |

Arxivlangan o'quvchining barcha tarixi saqlanadi — coinlar, davomat, vazifalar. Lekin u faol ro'yxatda ko'rinmaydi va guruhdan chiqariladi.

## 8.5 Ota-ona bog'lash

- Bir o'quvchiga bir nechta ota-ona bog'lanishi mumkin (ona, ota, boshqa)
- Bir ota-onaga bir nechta farzand bog'lanishi mumkin
- Bog'lash admin tomonidan amalga oshiriladi
- Bog'lanishda munosabat turi ko'rsatiladi (ona, ota, buvi, boshqa)

---

# 9. Modul 4 — Guruh boshqaruvi

## 9.1 Maqsad

O'quvchilarni guruhlarga ajratish va o'qituvchilarga biriktirish. Guruh — dars berish va davomat belgilashning asosiy birligi.

## 9.2 Guruh ma'lumotlari

- Guruh nomi (masalan, "English A2 — Dushanba/Chorshanba")
- Tavsif (ixtiyoriy)
- Guruhga biriktirilgan o'qituvchi(lar)
- Bitta guruhda bitta asosiy (primary) o'qituvchi bo'ladi
- Qo'shimcha o'qituvchilar ham biriktirilishi mumkin
- O'quvchilar ro'yxati
- Dars jadvali (Smart Scheduling bilan integratsiya)
- Guruh holati — faol, arxivlangan

## 9.3 O'quvchini guruhga biriktirish

- Admin yoki o'qituvchi o'quvchini guruhga qo'shadi
- Bir o'quvchi bir nechta guruhda bo'lishi mumkin (masalan, ingliz tili + matematika)
- O'quvchi guruhdan chiqarilganda — sana qayd qilinadi, lekin tarix saqlanadi
- Guruhga qo'shilgan sana avtomatik belgilanadi

## 9.4 Guruh statistikasi

Har bir guruh uchun quyidagi ko'rsatkichlar mavjud:
- O'quvchilar soni (faol)
- O'rtacha davomat foizi (oylik)
- Jami berilgan coinlar (oylik)
- O'rtacha coin per o'quvchi
- Bajarilgan vazifalar foizi
- Guruh reytingi (markaz ichida)

---

# 10. Modul 5 — O'qituvchi boshqaruvi

## 10.1 Maqsad

O'qituvchilarni ro'yxatga olish, guruhlarga biriktirish va ularning faolligini kuzatish.

## 10.2 O'qituvchi profili

- Shaxsiy ma'lumotlar — ism, familiya, telefon, email
- Biriktirilgan guruhlar ro'yxati
- Faollik statistikasi:
  - Jami berilgan coinlar (oylik, umumiy)
  - Belgilangan davomatlar soni
  - Yaratilgan va tekshirilgan vazifalar
  - O'rtacha coin per dars
  - Oxirgi faollik vaqti

## 10.3 O'qituvchi reytingi

Admin dashboardda o'qituvchilar faollik bo'yicha reytingga qo'yiladi. Ko'rsatkichlar:
- Coin berish faolligi (qanchalik tez-tez va izchil)
- Davomat belgilash izchilligi
- Vazifa yaratish va tekshirish tezligi
- Guruh natijalari (o'quvchilarning o'rtacha ko'rsatkichlari)

Bu reyting raqamli bo'lib, admin o'qituvchilarni solishtirish va baholash uchun ishlatadi.

---

# 11. Modul 6 — Coin tizimi (EduCoin Engine)

## 11.1 Maqsad

Coin tizimi platformaning yuragi — o'quvchilarni rag'batlantirish uchun asosiy mexanizm. O'qituvchi o'quvchining faolligiga qarab coin beradi, o'quvchi esa ularni do'konda sarflashi yoki leaderboard'da reyting uchun saqlashi mumkin.

## 11.2 Coin berish qoidalari

**Kim bera oladi:**
- O'qituvchi — o'z guruhidagi o'quvchilarga
- Admin — istalgan o'quvchiga (maxsus holatlar uchun)

**Qanday beriladi:**
- O'qituvchi bir yoki bir nechta o'quvchini tanlaydi
- Coin miqdorini kiritadi (musbat butun son)
- Izoh yozadi — nima uchun berayapti (ixtiyoriy, lekin tavsiya etiladi)
- "Berish" tugmasini bosadi
- Tizim darhol tranzaksiyani qayd qiladi

**Cheklovlar:**
- Coin faqat musbat butun son bo'lishi mumkin (1, 2, 3, ...)
- Bir marta beriladigan maksimal miqdor markaz sozlamasida belgilanadi (default: 100)
- O'qituvchining kunlik coin berish limiti bo'lishi mumkin (admin sozlaydi)
- Coin manfiy bo'la olmaydi — agar yechish kerak bo'lsa, admin buni amalga oshiradi

## 11.3 Coin yechish (faqat admin)

Admin maxsus hollarda o'quvchining coinini kamaytirishi mumkin:
- Sabab majburiy ko'rsatiladi
- Tranzaksiya alohida tur bilan yoziladi ("admin_adjustment")
- Balans 0 dan pastga tusha olmaydi
- O'quvchi va ota-onaga bildirishnoma yuboriladi

## 11.4 Tranzaksiya turlari

| Tur | Tavsif | Kim amalga oshiradi |
|-----|--------|---------------------|
| manual_give | O'qituvchi qo'lda bergan | O'qituvchi |
| task_reward | Vazifa bajarilgani uchun avtomatik | Tizim |
| streak_bonus | Ketma-ket kelish bonusi | Tizim |
| challenge_reward | Challenge mukofoti | Tizim |
| store_purchase | Do'kondan sotib olish (manfiy) | O'quvchi |
| admin_adjustment | Admin tomonidan tuzatish (+/-) | Admin |

## 11.5 Tranzaksiya ma'lumotlari

Har bir tranzaksiyada quyidagi ma'lumotlar saqlanadi:
- Tranzaksiya ID (noyob)
- O'quvchi ID
- Kim amalga oshirdi (actor)
- Miqdor (+ yoki -)
- Tur (yuqoridagi jadvaldan)
- Izoh
- Bog'langan obyekt (masalan, vazifa ID)
- Tranzaksiyadan keyingi balans
- Sana va vaqt

**Muhim qoida:** Tranzaksiya hech qachon o'chirilmaydi yoki o'zgartirilmaydi. Bu append-only (faqat qo'shish) prinsipi. Agar xato bo'lsa — teskari tranzaksiya yaratiladi (masalan, +10 xato berilgan bo'lsa, -10 admin_adjustment qilinadi).

## 11.6 Balans hisoblash

O'quvchining balansini ikkita usulda bilish mumkin:
1. Oxirgi tranzaksiyaning "balance_after" qiymati — tezkor usul
2. Barcha tranzaksiyalarning amount yig'indisi — tekshirish usuli

Ikkala usul har doim bir xil natija berishi shart. Agar farq bo'lsa — tizim xatosi sifatida qayd qilinadi.

## 11.7 Real-time yangilanish

Coin berilishi bilanoq:
- O'quvchining ekranida balans yangilanadi (WebSocket orqali)
- Ota-onaning ekranida balans yangilanadi
- Leaderboard yangilanadi
- Telegram shaxsiy chatga bildirishnoma yuboriladi

---

# 12. Modul 7 — Davomat tizimi

## 12.1 Maqsad

Har bir darsda o'quvchilarning kelishini qayd qilish, statistika yuritish va kelmagan o'quvchilarning ota-onalarini xabardor qilish.

## 12.2 Davomat belgilash usullari

### Usul 1: Qo'lda belgilash (klassik)

- O'qituvchi guruhni ochadi
- Bugungi sana uchun davomat ekrani avtomatik tayyor
- Har bir o'quvchi yonida 3 ta tugma: Keldi / Kelmadi / Kech keldi
- Default holat — "Belgilanmagan" (o'qituvchi har birini tanlashi shart)
- "Saqlash" tugmasi bosilganda barcha ma'lumot bir vaqtda saqlanadi

### Usul 2: QR-code tezkor davomat

- O'qituvchi "QR davomat" tugmasini bosadi
- Ekranda katta QR-code paydo bo'ladi (har dars uchun noyob)
- O'quvchilar telefondan QR-codni skanerlaydi
- Tizim avtomatik tekshiradi:
  - O'quvchi shu guruhga tegishlimi?
  - O'quvchi markaz hududidami? (geolocation tekshiruvi)
  - Vaqt oynasi ichidami? (dars boshlanishidan 10 daqiqa oldin va 15 daqiqa keyin)
- Skanerlagan o'quvchi avtomatik "Keldi" bo'ladi
- 15 daqiqadan keyin skanerlagan — "Kech keldi"
- Skanerlamagan — "Kelmadi" (dars tugaganda avtomatik)
- O'qituvchi natijani ko'radi va kerak bo'lsa qo'lda tuzatishi mumkin

## 12.3 Davomat holatlari

| Holat | Belgi | Tavsif |
|-------|-------|--------|
| Keldi (Present) | ✅ | O'quvchi darsda qatnashdi |
| Kelmadi (Absent) | ❌ | O'quvchi kelmadi |
| Kech keldi (Late) | ⏰ | O'quvchi kechikib keldi |
| Sababli (Excused) | 📋 | Sababli kelmadi (admin belgilaydi) |

## 12.4 Davomat statistikasi

Har bir o'quvchi uchun:
- Umumiy davomat foizi (%)
- Oylik davomat foizi
- Ketma-ket kelgan kunlar soni (streak uchun)
- Vizual kalendar — har kun rangli belgi bilan (yashil = keldi, qizil = kelmadi, sariq = kech)
- Guruh bo'yicha taqqoslash

Har bir guruh uchun:
- Bugungi davomat foizi
- Oylik o'rtacha
- Eng ko'p kelgan va eng kam kelgan o'quvchilar

## 12.5 Avtomatik bildirishnomalar

- O'quvchi "Kelmadi" belgilanganda — ota-onasiga darhol Telegram xabar
- Xabarda: o'quvchi ismi, guruh nomi, sana, dars vaqti
- Ketma-ket 3 kun kelmasa — adminga ham bildirishnoma

---

# 13. Modul 8 — Vazifa tizimi

## 13.1 Maqsad

O'qituvchiga o'quvchilarga individual yoki guruhli vazifa berish va natijasini tekshirish imkonini berish. Bajarilgan vazifa uchun coin avtomatik mukofotlanadi.

## 13.2 Vazifa yaratish

O'qituvchi vazifa yaratayotganda quyidagilarni kiritadi:
- Vazifa matni (majburiy) — nimani bajarishi kerak
- Coin mukofoti (majburiy) — bajarilganda nechta coin beriladi
- Deadline (ixtiyoriy) — qachongacha bajarishi kerak
- Qabul qiluvchi — bitta o'quvchi yoki butun guruh (bulk)

## 13.3 Vazifa holatlari

```
Yaratildi (Pending)
    │
    ├──→ O'qituvchi tekshirdi: QILDI (Approved)
    │       → Coin avtomatik beriladi
    │       → O'quvchi va ota-onaga xabar
    │
    ├──→ O'qituvchi tekshirdi: QILMADI (Rejected)
    │       → Coin berilmaydi
    │       → O'quvchiga xabar
    │
    └──→ Deadline o'tdi (Overdue)
            → O'qituvchiga eslatma
            → Ota-onaga xabar
```

## 13.4 Vazifa statistikasi

- O'quvchi uchun: jami berilgan, bajarilgan, rad etilgan, kutilayotgan
- Guruh uchun: o'rtacha bajarilish foizi
- O'qituvchi uchun: jami yaratilgan, tekshirilgan, o'rtacha tekshirish vaqti

---

# 14. Modul 9 — Gamification 2.0

## 14.1 Maqsad

Oddiy coin berishdan tashqari, o'yinga o'xshash tizim yaratish — o'quvchida odatni shakllantirish, uzoq muddatli motivatsiyani ta'minlash va raqobat muhitini oshirish.

## 14.2 Level tizimi

O'quvchi coin yig'gan sari leveli oshib boradi. Levellar vizual ko'rinishda — rang va ikon bilan farqlanadi.

| Level | Nom | Talab (jami coin) | Rang | Ikon |
|-------|-----|-------------------|------|------|
| 1 | Bronze | 0 | #CD7F32 | 🥉 |
| 2 | Silver | 100 | #C0C0C0 | 🥈 |
| 3 | Gold | 300 | #FFD700 | 🥇 |
| 4 | Platinum | 600 | #E5E4E2 | 💎 |
| 5 | Diamond | 1000 | #B9F2FF | 👑 |
| 6 | Legend | 2000 | #FF4500 | 🏆 |

**Muhim:** Level chegaralari markaz admin tomonidan sozlanishi mumkin. Yuqoridagi qiymatlar default.

**Level hisoblash qoidasi:** Level jami yig'ilgan coinlar (lifetime total) asosida hisoblanadi — sarflangan coinlar levelga ta'sir qilmaydi. Ya'ni, o'quvchi do'kondan 50 coin sarflasa ham, uning leveli pasaymaydi.

**Level oshganda:**
- O'quvchiga maxsus animatsiyali bildirishnoma
- Ota-onaga xabar: "Farzandingiz Gold levelga ko'tarildi!"
- Leaderboard'da yangi rang bilan ko'rinadi

## 14.3 Badge (nishon) tizimi

Badge'lar — maxsus shartlarni bajarilganda avtomatik beriladigan vizual nishonlar. Ular profilda va raqamli portfolioda ko'rinadi.

### Davomat badge'lari

| Badge nomi | Shart | Ikon |
|-----------|-------|------|
| Ishchan | 10 kun ketma-ket keldi | 🔥 |
| Barqaror | 30 kun ketma-ket keldi | ⭐ |
| Temir iroda | 60 kun ketma-ket keldi | 💪 |
| Ideal o'quvchi | Oyda 100% davomat | 🎯 |

### Coin badge'lari

| Badge nomi | Shart | Ikon |
|-----------|-------|------|
| Birinchi coin | 1 ta coin oldi | 🪙 |
| Yig'uvchi | 50 ta coin yig'di | 💰 |
| Boyvachchha | 500 ta coin yig'di | 🤑 |
| Mingboshi | 1000 ta coin yig'di | 👑 |

### Vazifa badge'lari

| Badge nomi | Shart | Ikon |
|-----------|-------|------|
| Harakat boshlagich | Birinchi vazifani bajardi | 📝 |
| Vijdonli | 10 ta vazifani ketma-ket bajardi | ✅ |
| Vazifa ustasi | 50 ta vazifani bajardi | 🏅 |

### Maxsus badge'lar

| Badge nomi | Shart | Ikon |
|-----------|-------|------|
| Yangi yulduz | Birinchi hafta top-3 ga kirdi | 🌟 |
| Oy yulduzi | Oylik leaderboard 1-o'rin | 🌙 |
| Markaz faxri | Umumiy leaderboard 1-o'rin | 🏆 |

**Badge boshqaruvi:**
- Markaz admin yangi badge turlarini qo'shishi mumkin
- Har bir badge uchun shart va ikon belgilanadi
- Badge bir marta beriladi — olib bo'linmaydi
- Badge berilganda o'quvchi va ota-onaga bildirishnoma

## 14.4 Streak (ketma-ketlik) tizimi

Streak — o'quvchining ketma-ket darsga kelish seriyasi. Bu kundalik odatni shakllantirish uchun eng kuchli mexanizm.

**Ishlash tartibi:**
- O'quvchi darsga keldi → streak +1
- O'quvchi kelmadi → streak 0 ga tushadi (qaytadan boshlaydi)
- "Kech keldi" streak'ni buzmaydi, lekin bonus bermaydi
- Dam olish kunlari va bayramlar streak'ga ta'sir qilmaydi (avtomatik o'tkazib yuboriladi)

**Streak bonuslari:**

| Streak | Bonus | Tavsif |
|--------|-------|--------|
| 5 kun ketma-ket | +2 coin | Kichik rag'bat |
| 10 kun ketma-ket | +5 coin | O'rta rag'bat |
| 20 kun ketma-ket | +10 coin | Katta rag'bat |
| 30 kun ketma-ket | +20 coin + badge | Oy davomida har kuni keldi |

**Streak ko'rinishi:**
- O'quvchi profilida katta raqam bilan ko'rsatiladi: "🔥 12 kun ketma-ket"
- Leaderboard'da ham streak ko'rsatiladi
- Ota-ona panelida ham ko'rinadi

## 14.5 Challenge (musobaqa) tizimi

Challenge — markaz admin yoki tizim tomonidan e'lon qilinadigan vaqtinchalik musobaqalar.

**Challenge turlari:**

| Tur | Tavsif | Misol |
|-----|--------|-------|
| Haftalik challenge | Har hafta avtomatik yangilanadi | "Shu hafta eng ko'p coin yig'gan o'quvchi" |
| Oylik challenge | Har oy boshida e'lon qilinadi | "Bu oy 100% davomat qilgan o'quvchilarga maxsus badge" |
| Maxsus challenge | Admin qo'lda yaratadi | "Mustaqillik kuni munosabati bilan — eng ko'p vazifa bajarganga maxsus sovg'a" |

**Challenge hayot tsikli:**
1. Admin challenge yaratadi: nom, tavsif, boshlanish va tugash sanasi, mukofot (coin va/yoki badge)
2. Barcha o'quvchilarga bildirishnoma
3. Challenge davomida progress real-time ko'rsatiladi
4. Tugash sanasida g'oliblar avtomatik aniqlanadi
5. Mukofotlar avtomatik beriladi
6. G'oliblar e'lon qilinadi (leaderboard va bildirishnoma)

---

# 15. Modul 10 — Leaderboard va reyting

## 15.1 Maqsad

O'quvchilar o'rtasida sog'lom raqobat muhitini yaratish — kim ko'proq coin yig'gan, kim eng faol ekanini ko'rsatish.

## 15.2 Leaderboard turlari

| Tur | Qamrov | Yangilanish |
|-----|--------|-------------|
| Haftalik | Shu haftadagi coinlar | Har dushanba 00:00 da yangilanadi |
| Oylik | Shu oydagi coinlar | Har oy 1-sanasida yangilanadi |
| Barcha vaqt (All-time) | Jami yig'ilgan coinlar | Doimiy |
| Guruh ichida | Faqat guruh a'zolari | Doimiy |
| Markaz bo'yicha | Barcha o'quvchilar | Doimiy |

## 15.3 Leaderboard ko'rinishi

Har bir leaderboard'da o'quvchi quyidagicha ko'rinadi:
- O'rin raqami (#1, #2, #3, ...)
- Avatar (profil rasmi yoki default)
- Ism va familiya
- Level badge (Bronze, Silver, Gold, ...)
- Coin miqdori (shu davrdagi)
- Streak (🔥 12)
- O'zgarish ko'rsatkichi (o'tgan haftaga nisbatan ↑3 yoki ↓2)

**Top-3 maxsus ko'rinish:**
- 1-o'rin: Oltin ramka + "🏆" ikon
- 2-o'rin: Kumush ramka + "🥈" ikon
- 3-o'rin: Bronza ramka + "🥉" ikon

## 15.4 O'quvchi o'z o'rnini ko'radi

Agar o'quvchi top-10 da bo'lmasa ham, sahifaning pastki qismida o'zining o'rni ko'rsatiladi: "Siz hozirda **#47** o'rindaisiz. Top-10 ga kirish uchun yana **15 coin** kerak."

## 15.5 Real-time yangilanish

Leaderboard coin berilishi bilanoq yangilanadi (WebSocket orqali). Agar o'quvchi yangi coin olib o'rnini o'zgartirsa — barcha foydalanuvchilar buni darhol ko'radi.

---

# 16. Modul 11 — Raqamli portfolio (Digital Portfolio)

## 16.1 Maqsad

Har bir o'quvchining barcha yutuqlari, natijalari va progressi bitta chiroyli, ulashiladigan sahifada jamlangan — xuddi LinkedIn profili kabi, lekin o'quvchi uchun.

## 16.2 Portfolio tarkibi

### Shaxsiy ma'lumotlar bo'limi
- Ism va familiya
- Avatar (profil rasmi)
- Markaz nomi
- Guruh(lar) nomi
- O'qish boshlagan sana
- Joriy level va level progress bar

### Statistika bo'limi
- Jami yig'ilgan coinlar (lifetime)
- Joriy balans
- Umumiy davomat foizi
- Bajarilgan vazifalar soni
- Eng uzun streak
- Leaderboard'dagi eng yuqori o'rin

### Badge kolleksiyasi
- Barcha olingan badge'lar (ikon + nom + olingan sana)
- Olinmagan badge'lar kulrang ko'rinadi (motivatsiya uchun)
- Badge ustiga bossang — qanday sharoitda olganini ko'rsatadi

### Coin tarixi grafigi
- Vaqt o'tishi bilan coin yig'ilish dinamikasi (line chart)
- Oylik yig'ilgan coinlar (bar chart)

### Vazifa yutuqlari
- Bajarilgan vazifalar soni (jami va foiz)
- Eng ko'p coin olingan vazifalar

### O'qituvchi izohlari
- O'qituvchi har oyda qisqa izoh yozishi mumkin (ixtiyoriy)
- Masalan: "Aziz bu oy juda faol bo'ldi, ingliz tilida sezilarli o'sish bor"
- Bu izohlar portfolioda ko'rinadi

### Challenge yutuqlari
- Ishtirok etgan va g'olib bo'lgan challenge'lar ro'yxati

## 16.3 Portfolio ulashish

**PDF eksport:**
- O'quvchi yoki ota-ona bitta tugma bilan portfolioni PDF formatida yuklab oladi
- PDF chiroyli dizaynda, markaz logotipi bilan, rangli

**Maxsus link bilan ulashish:**
- Har bir o'quvchining portfoliosi uchun noyob link generatsiya qilinadi
- Masalan: `edupulse.uz/portfolio/abc123xyz`
- Bu linkni istalgan kishiga yuborish mumkin — ro'yxatdan o'tmagan ham ko'ra oladi
- Link admin yoki ota-ona tomonidan yoqiladi yoki o'chiriladi (privacy nazorati)
- Linkda qancha odam ko'rganini kuzatish mumkin

**QR-code:**
- Portfolio linki uchun QR-code generatsiya qilinadi
- Ota-ona telefonda ko'rsatishi mumkin

## 16.4 Privacy nazorati

- Default holat: portfolio yopiq (faqat o'quvchi, ota-ona va admin ko'radi)
- Ota-ona yoki admin portfolioni "ochiq" qilishi mumkin (link bilan ulashish)
- Ota-ona tanlashi mumkin — qaysi bo'limlar ko'rinadigan (masalan, faqat badge va level, coin tarixi emas)
- Ochiq portfolio'da o'quvchining familiyasi qisqartirilishi mumkin (privacy uchun)

---

# 17. Modul 12 — Do'kon tizimi (Coin Store)

## 17.1 Maqsad

O'quvchilarga yig'ilgan coinlarini jismoniy mahsulotlar yoki imtiyozlarga almashtirish imkonini berish. Bu coin tizimining yakuniy motivatsiya halqasi — "nima uchun coin yig'ishim kerak?" savoliga javob.

## 17.2 Modul holati

Do'kon — ixtiyoriy modul. Markaz admin sozlamalardan uni yoqishi yoki o'chirishi mumkin. Professional va Enterprise tarif rejalarida mavjud.

## 17.3 Mahsulot turlari

| Tur | Tavsif | Misollar |
|-----|--------|----------|
| Jismoniy mahsulot | Markaz tomonidan taqdim etiladigan narsalar | Daftar, ruchka, futbolka, kubik, o'yinchoq |
| Raqamli mukofot | Virtual imtiyozlar | "Birinchi bo'lib javob berish huquqi", "O'qituvchi bilan selfie" |
| Chegirma | Keyingi oylik to'lovdan chegirma | 5% chegirma, 10% chegirma |
| Tajriba | Maxsus tajriba | "Bir kunga guruh rahbari", "Maxsus excursion" |

## 17.4 Mahsulot ma'lumotlari

Har bir mahsulot uchun:
- Nomi
- Tavsif
- Rasm (bir yoki bir nechta)
- Narx (coin bilan)
- Mavjud miqdor (stokda qanchasi bor)
- Kategoriya
- Holat: faol / yashirin / tugagan

## 17.5 Sotib olish jarayoni

```
O'quvchi do'konni ochadi
    → Mahsulotlar ro'yxatini ko'radi (rasmi, nomi, narxi)
        → Kerakli mahsulotni tanlaydi
            → "Sotib olish" tugmasini bosadi
                → Tizim tekshiradi: balans yetarlimi? stokda bormi?
                    → HA: coin yechiladi, buyurtma yaratiladi
                        → O'qituvchi/admin buyurtmani ko'radi
                            → Mahsulotni topshiradi → holat: "topshirildi"
                    → YO'Q: xabar ko'rsatiladi — balans yetarli emas
```

## 17.6 Buyurtma holatlari

| Holat | Tavsif |
|-------|--------|
| Yangi (New) | O'quvchi sotib oldi, coin yechildi |
| Tasdiqlangan (Confirmed) | Admin yoki o'qituvchi tasdiqladi |
| Topshirilgan (Delivered) | Mahsulot o'quvchiga berildi |
| Bekor qilingan (Cancelled) | Bekor qilindi — coin qaytariladi |

## 17.7 Admin boshqaruvi

- Mahsulot qo'shish, tahrirlash, o'chirish
- Stok miqdorini yangilash
- Buyurtmalar ro'yxatini ko'rish va boshqarish
- Eng ko'p sotiladigan mahsulotlar statistikasi

---

# 18. Modul 13 — Bildirishnoma tizimi

## 18.1 Maqsad

Foydalanuvchilarni muhim hodisalar haqida real-time xabardor qilish. Bildirishnomalar qulaylik va shaffoflikni ta'minlaydi.

## 18.2 Bildirishnoma kanallari

| Kanal | Kimlar uchun | Ustuvorlik |
|-------|-------------|------------|
| Telegram shaxsiy chat | Ota-ona, O'quvchi | Asosiy (default) |
| Push notification | Barcha (mobil) | Qo'shimcha |
| SMS | Ota-ona | Faqat muhim (to'lov, favqulodda) |
| Ichki bildirishnoma | Barcha | Platforma ichida |

## 18.3 Telegram bot integratsiyasi

Telegram — asosiy bildirishnoma kanali.

**Bot ulash jarayoni:**
1. Foydalanuvchi profilida "Telegram ulash" tugmasini bosadi
2. Tizim 6 raqamli linking kodni ko'rsatadi (masalan: 847293)
3. Foydalanuvchi Telegram'da botga `/start` buyrug'ini yuboradi
4. Bot linking kodni so'raydi
5. Foydalanuvchi kodni kiritadi
6. Bot foydalanuvchini aniqlaydi va ulanishni tasdiqlaydi
7. Shu paytdan boshlab barcha bildirishnomalar shaxsiy chatga keladi

**Bot buyruqlari:**
- `/start` — botni boshlash va ulash
- `/balance` — joriy coin balansini ko'rish
- `/attendance` — oxirgi hafta davomat
- `/help` — yordam

## 18.4 Bildirishnoma turlari va qabul qiluvchilar

| Hodisa | O'quvchi | Ota-ona | O'qituvchi | Admin |
|--------|----------|---------|------------|-------|
| Coin olindi | ✅ | ✅ | | |
| Coin yechildi | ✅ | ✅ | | |
| Vazifa berildi | ✅ | | | |
| Vazifa qabul qilindi + coin | ✅ | ✅ | | |
| Vazifa rad etildi | ✅ | | | |
| Davomat: kelmadi | | ✅ | | |
| Davomat: ketma-ket 3 kun kelmadi | | ✅ | | ✅ |
| Level oshdi | ✅ | ✅ | | |
| Badge olindi | ✅ | ✅ | | |
| Streak bonusi olindi | ✅ | ✅ | | |
| Challenge boshlandi | ✅ | | ✅ | |
| Challenge tugadi (natija) | ✅ | ✅ | ✅ | |
| Do'kondan sotib oldi | ✅ | ✅ | ✅ | |
| Haftalik hisobot | | ✅ | | |
| To'lov eslatmasi | | ✅ | | |
| To'lov muddati o'tdi | | ✅ | | ✅ |

## 18.5 Bildirishnoma sozlamalari

Markaz admin tanlaydi — qaysi bildirishnomalar yuborilsin, qaysilari o'chirilsin. Foydalanuvchi ham o'z profilida ba'zi bildirishnomalarni o'chirishi mumkin (masalan, push notification'larni o'chirish).

## 18.6 Haftalik yig'ma hisobot

Har dushanba ertalab (vaqt sozlanadi) har bir o'quvchining ota-onasiga Telegram orqali haftalik hisobot yuboriladi.

**Hisobot tarkibi:**
- Shu hafta olgan coinlar va umumiy balans
- Davomat: necha kundan necha kun keldi (foiz)
- Bajarilgan va kutilayotgan vazifalar
- Leaderboard'dagi o'rni va o'zgarishi
- Streak holati
- O'qituvchi izohi (agar bo'lsa)

## 18.7 Xatoga chidamlilik

- Bildirishnoma yuborilmasa — 3 marta qayta urinadi (5 sek, 30 sek, 5 daqiqa)
- Barcha urinishlar log'ga yoziladi
- 3 marta bo'lmasa — status: failed
- Admin failed bildirishnomalar ro'yxatini ko'radi

---

# 19. Modul 14 — Ota-ona paneli

## 19.1 Maqsad

Ota-onaga farzandining ta'lim jarayonini real-time kuzatish imkonini berish. To'liq read-only — hech narsani o'zgartira olmaydi.

## 19.2 Kirish usullari

| Usul | Tavsif |
|------|--------|
| Email + parol | Klassik kirish |
| Telefon + SMS OTP | Parol eslab qolish shart emas |
| Telegram bot orqali | /start → linking kod → avtomatik kirish |

## 19.3 Asosiy ekran (Dashboard)

Ota-ona kirganda birinchi ko'radigan ekran:

**Agar bitta farzandi bo'lsa:**
- To'g'ridan-to'g'ri farzandning dashboard'i ochiladi

**Agar bir nechta farzandi bo'lsa:**
- Yuqori qismida farzand tanlash menyusi
- Har bir farzand uchun qisqa xulosa kartasi (coin, davomat, level)

## 19.4 Farzand dashboard'i

| Bo'lim | Ko'rsatiladigan ma'lumot |
|--------|--------------------------|
| Coin balansi | Joriy balans, bugungi o'zgarish, haftalik o'zgarish |
| Level | Joriy level, keyingi levelgacha qolgan coin, progress bar |
| Streak | Joriy streak (🔥 raqam), eng uzun streak |
| Davomat | Shu hafta va oylik foiz, vizual kalendar |
| Oxirgi tranzaksiyalar | So'nggi 10 ta coin harakati (kim berdi, qancha, nima uchun) |
| Vazifalar | Faol vazifalar ro'yxati va holati |
| Leaderboard o'rni | Guruhda va markazda nechanchi o'rinda |
| Badge'lar | Olingan badge'lar vizual ko'rinishda |

## 19.5 Batafsil sahifalar

- **Coin tarixi** — to'liq tranzaksiya ro'yxati, filter va qidiruv bilan
- **Davomat tarixi** — kalendar ko'rinishi, oylik statistika
- **Vazifalar** — barcha vazifalar, holat bo'yicha filtrlash
- **Portfolio** — raqamli portfolio (ulashish imkoniyati bilan)

---

# 20. Modul 15 — Admin dashboard va analitika

## 20.1 Maqsad

Markaz adminiga o'quv markazining to'liq rasmini ko'rsatish — bir qarashda nima bo'layotganini tushunish.

## 20.2 Bugungi ko'rsatkichlar (Today's Snapshot)

Dashboard'ning yuqori qismida 4 ta asosiy kartochka:

| Kartochka | Ko'rsatkich |
|-----------|-------------|
| Bugungi davomat | XX% (o'rtacha, barcha guruhlar) |
| Bugungi coinlar | XXX ta coin berildi |
| Faol o'quvchilar | XXX ta o'quvchi (jami) |
| Bugungi vazifalar | XX ta vazifa tekshirildi |

## 20.3 Oylik ko'rsatkichlar

- Jami faol o'quvchilar soni va o'tgan oyga nisbatan o'zgarish
- O'rtacha davomat foizi va trend
- Jami berilgan coinlar va coin aylanmasi
- Bajarilgan vazifalar foizi
- Do'kon aylanmasi (nechta mahsulot sotildi, nechta coin sarflandi)

## 20.4 Top ro'yxatlar

- **Top-10 eng faol o'quvchilar** — eng ko'p coin yig'ganlar
- **Top-5 eng faol o'qituvchilar** — eng ko'p coin berganlar
- **Top guruhlar** — eng yuqori davomat va coin ko'rsatkichlari
- **Eng uzun streak'lar** — ketma-ket kelish rekordlari

## 20.5 Grafiklar va vizualizatsiya

| Grafik | Tur | Tavsif |
|--------|-----|--------|
| Kunlik coin harakati | Line chart | Oxirgi 30 kun, kunlik berilgan coinlar |
| Davomat dinamikasi | Line chart | Oxirgi 3 oy, haftalik o'rtacha |
| Guruhlar taqqoslash | Bar chart | Guruhlar bo'yicha davomat va coin |
| O'qituvchilar faollik | Bar chart | O'qituvchilar bo'yicha coin berish |
| Coin taqsimoti | Pie chart | Coin turlar bo'yicha (manual, task, streak) |
| O'quvchi o'sish | Line chart | Yangi o'quvchilar soni (oylik) |

## 20.6 Ogohlantirish tizimi

Dashboard'da maxsus ogohlantirish paneli — diqqat talab qiladigan holatlar:
- Ketma-ket 3+ kun kelmagan o'quvchilar
- 7+ kunda coin olmagan o'quvchilar (faollik pasaygan)
- To'lov muddati o'tgan ota-onalar
- Vazifasi tekshirilmagan (3+ kun) o'qituvchilar

---

# 21. Modul 16 — Hisobotlar va eksport

## 21.1 Maqsad

Admin uchun batafsil hisobotlar tayyorlash va ularni Excel yoki PDF formatida yuklab olish imkonini berish.

## 21.2 Hisobot turlari

| Hisobot | Format | Tarkib |
|---------|--------|--------|
| Davomat hisoboti | Excel / PDF | Tanlangan davr uchun barcha o'quvchilarning davomati |
| Coin hisoboti | Excel | Barcha tranzaksiyalar, filter bilan |
| O'quvchi profil hisoboti | PDF | Bitta o'quvchining to'liq profili (ota-onaga yuborish uchun) |
| O'qituvchi faollik hisoboti | Excel | O'qituvchilarning coin berish, davomat, vazifa statistikasi |
| Guruh statistikasi | Excel | Guruhlar bo'yicha taqqoslamali ko'rsatkichlar |
| Haftalik yig'ma hisobot | PDF | Oxirgi haftaning umumiy xulosasi |
| Oylik yig'ma hisobot | PDF | Oxirgi oyning umumiy xulosasi |
| To'lov hisoboti | Excel | Kim to'lagan, kim to'lamagan, qarz holati |

## 21.3 Hisobot filtrlari

Har bir hisobot quyidagi filtrlar bilan tuziladi:
- Davr (dan — gacha)
- Guruh (barcha yoki tanlangan)
- O'qituvchi (barcha yoki tanlangan)
- O'quvchi holati (faol, arxivlangan, barcha)

## 21.4 Avtomatik hisobotlar

- Haftalik hisobot — har dushanba ertalab adminning emailiga
- Oylik hisobot — har oyning 1-sanasida adminning emailiga
- Admin sozlamalardan yoqishi/o'chirishi mumkin

---

# 22. Modul 17 — To'lov tizimi

## 22.1 Maqsad

O'quv markaz ota-onalardan oylik to'lovni yig'ish uchun raqamli to'lov integratsiyasi.

## 22.2 To'lov tizimlari

Platforma O'zbekistondagi ikki yetakchi to'lov tizimi bilan integratsiyalangan:
- **Payme** — eng keng tarqalgan
- **Click** — ikkinchi mashhur

## 22.3 To'lov jarayoni

```
Admin o'quvchi uchun invoice yaratadi (summa, oy, muddat)
    → Ota-onaga Telegram/SMS orqali to'lov linki yuboriladi
        → Ota-ona linkni ochadi va Payme/Click orqali to'laydi
            → To'lov tizimi tasdiqlaydi (callback)
                → EduPulse'da holat yangilanadi: PAID
                    → Ota-onaga tasdiqlash xabari yuboriladi
```

## 22.4 Invoice (hisob-faktura) ma'lumotlari

- O'quvchi ismi
- Oy nomi
- Summa (so'mda)
- Yaratilgan sana
- To'lov muddati
- Holat (pending, paid, overdue, cancelled, exempted)
- To'langan sana (agar to'langan bo'lsa)
- To'lov usuli (Payme yoki Click)

## 22.5 To'lov holatlari

| Holat | Tavsif |
|-------|--------|
| Kutilmoqda (Pending) | Invoice yaratildi, to'lov kutilmoqda |
| To'langan (Paid) | Muvaffaqiyatli to'landi |
| Muddati o'tgan (Overdue) | Belgilangan muddatda to'lanmadi |
| Bekor qilingan (Cancelled) | Admin bekor qildi |
| Ozod qilingan (Exempted) | Stipendiya, chegirma va h.k. — admin belgilaydi |

## 22.6 Avtomatik eslatmalar

- To'lov muddatidan 3 kun oldin — ota-onaga birinchi eslatma
- Muddati o'tgan kundan boshlab — kunlik eslatma 7 kun davomida
- 14 kundan keyin — admin'ga ogohlantirish
- 30 kundan keyin — ikkinchi darajali ogohlantirish

## 22.7 To'lov hisoboti

Admin quyidagilarni ko'radi:
- Kim to'lagan, kim to'lamagan (shu oy uchun)
- Umumiy yig'ilgan summa
- Qarz holati — qancha pul kutilmoqda
- To'lov dinamikasi (oyma-oy grafik)

---

# 23. Modul 18 — Smart Scheduling (Aqlli jadval)

## 23.1 Maqsad

Dars jadvalini raqamli boshqarish — xonalar, o'qituvchilar va guruhlar orasidagi to'qnashuvlarni aniqlash va bartaraf etish.

## 23.2 Jadval ma'lumotlari

Har bir dars yozuvi uchun:
- Guruh nomi
- O'qituvchi
- Hafta kuni (Dushanba, Seshanba, ...)
- Boshlanish vaqti
- Tugash vaqti
- Xona (agar mavjud bo'lsa)
- Takrorlanish turi: har hafta, har ikki haftada, bir martalik

## 23.3 Conflict detection (to'qnashuv aniqlash)

Jadval yaratilayotganda yoki o'zgartirilayotganda tizim avtomatik tekshiradi:

| To'qnashuv turi | Tavsif | Misol |
|-----------------|--------|-------|
| O'qituvchi to'qnashuvi | Bitta o'qituvchi bir vaqtda ikki guruhga tayinlangan | Sardor 14:00 da A va B guruhda |
| Xona to'qnashuvi | Bitta xona bir vaqtda ikki guruhga belgilangan | 3-xona 14:00 da ikki dars |
| O'quvchi to'qnashuvi | Bitta o'quvchi bir vaqtda ikki guruhda | Aziz 14:00 da ingliz va matematikada |

Agar to'qnashuv topilsa — jadval saqlanmaydi va xato ko'rsatiladi: qayerda to'qnashuv borligini aniq aytadi.

## 23.4 Jadval ko'rinishlari

**Haftalik ko'rinish (grid):**
- Gorizontal: hafta kunlari
- Vertikal: soatlar
- Har bir yacheykada: guruh nomi, o'qituvchi, xona
- Rangli kodlash — har guruh o'z rangida

**Ro'yxat ko'rinishi:**
- Barcha darslar ro'yxat shaklida, filter bilan (o'qituvchi, guruh, kun)

**O'qituvchi jadvali:**
- Har bir o'qituvchining haftalik jadvali alohida

## 23.5 Jadval o'zgarishi bildirishnomasi

Agar jadval o'zgarsa (vaqt, kun, xona):
- O'qituvchiga bildirishnoma
- Guruh o'quvchilarining ota-onalariga bildirishnoma
- Bildirishnomada: eski vaqt va yangi vaqt aniq ko'rsatiladi

## 23.6 Dam olish kunlari va bayramlar

- Admin dam olish kunlarini belgilaydi (masalan, 1-sentabr, Navro'z)
- Dam olish kunidagi darslar avtomatik bekor qilinadi
- Davomat shu kunlarda belgilanmaydi va streak'ga ta'sir qilmaydi

## 23.7 Google Calendar integratsiyasi

- O'qituvchi va ota-ona o'z Google Calendar'iga jadvalini sinxronlashi mumkin
- Bir tugma bilan — barcha darslar kalendariga qo'shiladi
- Jadval o'zgarganda — Google Calendar'da ham yangilanadi

---

# 24. Modul 19 — Ko'p tillilik (i18n)

## 24.1 Maqsad

Platformaning barcha interfeysi (tugmalar, menyu, xabarlar, bildirishnomalar) bir nechta tilda ishlashi.

## 24.2 Qo'llab-quvvatlanadigan tillar

| Til | Kod | Holat |
|-----|-----|-------|
| O'zbek tili (lotin) | uz | Asosiy (default) |
| Rus tili | ru | To'liq qo'llab-quvvatlash |
| Ingliz tili | en | To'liq qo'llab-quvvatlash |

## 24.3 Til tanlash

- Foydalanuvchi birinchi marta kirganda — brauzer tili aniqlanadi
- Foydalanuvchi istalgan vaqtda tilni o'zgartirishi mumkin (profil sozlamalari yoki til tugmasi)
- Tanlangan til saqlanadi va keyingi kirishlarda avtomatik qo'llaniladi
- Bildirishnomalar ham foydalanuvchining tanlangan tilida yuboriladi

## 24.4 Qamrov

Tarjima qilinadigan elementlar:
- Interfeys elementlari (menyu, tugma, sarlavha, placeholder)
- Xato xabarlari
- Bildirishnoma matnlari (Telegram, Push, SMS)
- Haftalik hisobot matni
- Email shablonlari
- Help/yordam sahifalari

Tarjima qilinmaydigan elementlar (foydalanuvchi kiritadi):
- O'quvchi ismi/familiyasi
- Guruh nomi
- Vazifa matni
- O'qituvchi izohlari
- Markaz nomi
- Do'kon mahsulot nomlari

---

# 25. Asosiy biznes jarayonlari

## 25.1 Yangi markaz ulash jarayoni

```
Markaz egasi EduPulse bilan bog'lanadi
    → Superadmin markaz hisobini yaratadi
        → Tarif rejasi tanlanadi
            → Admin login ma'lumotlari yuboriladi
                → Admin birinchi marta kiradi va sozlashni boshlaydi:
                    1. Markaz ma'lumotlarini kiritadi (nom, logo, kontakt)
                    2. O'qituvchilarni qo'shadi
                    3. Guruhlarni yaratadi
                    4. O'qituvchilarni guruhlarga biriktiradi
                    5. O'quvchilarni qo'shadi (qo'lda yoki CSV)
                    6. O'quvchilarni guruhlarga biriktiradi
                    7. Ota-onalarni qo'shadi va farzandlarga bog'laydi
                    8. Bildirishnoma sozlamalarini tanlaydi
                    9. Gamification sozlamalarini belgilaydi
                    10. (Ixtiyoriy) Do'konni yoqadi va mahsulotlar qo'shadi
```

## 25.2 Kundalik ish jarayoni (o'qituvchi)

```
O'qituvchi tizimga kiradi
    → O'z guruhlarini ko'radi
        → Dars boshlanishida:
            1. Davomat belgilaydi (qo'lda yoki QR-code)
            2. Dars davomida faol o'quvchilarga coin beradi
            3. Oldingi darsdan berilgan vazifalarni tekshiradi
            4. Yangi vazifa beradi (kerak bo'lsa)
        → Dars oxirida:
            5. Guruh statistikasini ko'radi
```

## 25.3 Coin berish jarayoni (batafsil)

```
O'qituvchi "Coin berish" sahifasini ochadi
    → Guruhni tanlaydi
        → O'quvchi(lar)ni tanlaydi (checkbox)
            → Coin miqdorini kiritadi
                → Izoh yozadi (ixtiyoriy)
                    → "Berish" tugmasini bosadi
                        → Tizim:
                            1. Miqdorni tekshiradi (>0, limit ichida)
                            2. Tranzaksiya yaratadi (har bir o'quvchi uchun)
                            3. Balansni yangilaydi
                            4. Level o'zgarishini tekshiradi
                            5. Badge shartlarini tekshiradi
                            6. Streak bonusini tekshiradi
                            7. Leaderboard'ni yangilaydi
                            8. WebSocket orqali real-time bildirishnoma
                            9. Telegram shaxsiy chatga xabar
                            10. Audit logga yozadi
```

## 25.4 Vazifa hayot tsikli

```
O'qituvchi vazifa yaratadi (matn + coin mukofoti + deadline)
    → O'quvchiga bildirishnoma
        → (O'quvchi bajaradi)
            → O'qituvchi keyingi darsda tekshiradi:
                │
                ├── QILDI:
                │     → Holat: approved
                │     → Coin avtomatik beriladi (task_reward tranzaksiya)
                │     → Level/badge tekshiriladi
                │     → O'quvchi va ota-onaga xabar
                │
                └── QILMADI:
                      → Holat: rejected
                      → Coin berilmaydi
                      → O'quvchiga xabar

Deadline o'tgan bo'lsa:
    → Holat: overdue
    → O'qituvchiga eslatma
    → Ota-onaga xabar
```

## 25.5 Haftalik tsikl (avtomatik)

```
Har dushanba ertalab (vaqt sozlanadi):
    → Tizim har bir markaz uchun:
        1. Har bir o'quvchining haftalik hisobotini tayyorlaydi
        2. Ota-onalarga Telegram orqali yuboradi
        3. Haftalik leaderboard'ni yangilaydi
        4. Haftalik challenge natijalarini hisoblaydi
        5. Streak bonuslarini tekshiradi va beradi
```

## 25.6 Oylik tsikl (avtomatik)

```
Har oyning 1-sanasida:
    → Tizim har bir markaz uchun:
        1. Oylik leaderboard'ni yakunlaydi
        2. Oylik challenge g'oliblarini aniqlaydi
        3. To'lov invoice'larini yaratadi
        4. Ota-onalarga to'lov eslatmasini yuboradi
        5. Admin uchun oylik hisobotni tayyorlaydi
        6. Oylik statistikani arxivlaydi
```

---

# 26. Biznes modeli va tarif rejalari

## 26.1 Daromad modeli

EduPulse **obuna asosidagi SaaS** modeli bilan ishlaydi. Har bir o'quv markaz oylik obuna to'lovini to'laydi. Obuna narxi tanlangan tarif rejasi va faol o'quvchilar soniga bog'liq.

## 26.2 Tarif rejalari (batafsil)

### Starter — Kichik markazlar uchun

**Narx:** 199,000 so'm/oy

**Kimlar uchun:** 100 tagacha o'quvchisi bor kichik o'quv markazlar.

**Nima kiradi:**
- 100 tagacha o'quvchi
- 5 tagacha o'qituvchi
- 10 tagacha guruh
- Coin tizimi (to'liq)
- Davomat tizimi (qo'lda)
- Vazifa tizimi
- Leaderboard
- Gamification (asosiy — level va streak)
- Telegram bildirishnomalar
- Ota-ona paneli
- Asosiy hisobotlar

### Professional — O'rta va yirik markazlar uchun

**Narx:** 499,000 so'm/oy

**Kimlar uchun:** 500 tagacha o'quvchisi bor o'rta va yirik markazlar.

**Starter dagi hamma narsa, qo'shimcha:**
- 500 tagacha o'quvchi
- 20 tagacha o'qituvchi
- 50 tagacha guruh
- QR-code davomat
- Gamification 2.0 (level, badge, streak, challenge — to'liq)
- Raqamli portfolio
- Do'kon tizimi
- Smart Scheduling
- To'liq hisobot eksport (Excel, PDF)
- 2FA xavfsizlik
- Push notification
- Google Calendar integratsiya
- Prioritet qo'llab-quvvatlash

### Enterprise — Tarmoq va katta tashkilotlar uchun

**Narx:** Kelishiladi (1,500,000+ so'm/oy)

**Professional dagi hamma narsa, qo'shimcha:**
- Cheksiz o'quvchi, o'qituvchi, guruh
- Maxsus branding (logotip, ranglar, subdomen)
- API kirish (tashqi tizimlar bilan integratsiya)
- Bir nechta filial boshqaruvi
- Maxsus hisobot shablonlari
- Shaxsiy menejer
- SLA kafolati (99.9% uptime)
- Ma'lumot eksport va migratsiya yordami

## 26.3 Bepul sinov (Trial)

Har bir markaz 14 kunlik bepul sinov davriga ega — Professional tarif imkoniyatlari bilan. Sinov muddati tugaganda Starter yoki Professional'ga o'tishi kerak, aks holda faqat ko'rish rejimi qoladi.

## 26.4 To'lov usullari

- Payme orqali oylik to'lov
- Click orqali oylik to'lov
- Bank o'tkazmasi (Enterprise uchun)
- 6 oylik yoki yillik to'lovda chegirma (10% va 20%)

---

# 27. UI/UX talablari va dizayn tizimi

## 27.1 Dizayn falsafasi

EduPulse dizayni **professional, zamonaviy va foydalanuvchi uchun qulay** bo'lishi kerak. Asosiy printsiplar:
- **Clarity** — har bir element aniq maqsadga ega
- **Consistency** — bir xil elementlar har joyda bir xil ko'rinadi
- **Efficiency** — eng ko'p ishlatiladigan amallar eng kam bosish talab qiladi
- **Delight** — gamification elementlari quvonch va qiziqish uyg'otadi

## 27.2 Rang palitasi

### Asosiy ranglar

| Rang | Hex kod | Qo'llanishi |
|------|---------|------------|
| Primary (Emerald) | #10B981 | Asosiy tugmalar, ikonlar, faol elementlar |
| Primary Light | #D1FAE5 | Background, hover holatlar |
| Primary Dark | #065F46 | Matn ustidagi accent |
| Secondary (Navy) | #1E293B | Sarlavhalar, sidebar, footer |
| Secondary Light | #334155 | Asosiy matn rangi |

### Holat ranglari

| Rang | Hex kod | Qo'llanishi |
|------|---------|------------|
| Success | #22C55E | Muvaffaqiyat, "Keldi", tasdiqlangan |
| Warning | #F59E0B | Ogohlantirish, "Kech keldi", kutilmoqda |
| Error | #EF4444 | Xato, "Kelmadi", rad etilgan |
| Info | #3B82F6 | Ma'lumot, bildirishnoma |

### Neytral ranglar

| Rang | Hex kod | Qo'llanishi |
|------|---------|------------|
| Background | #F8FAFC | Sahifa fon |
| Card | #FFFFFF | Kartochka fon |
| Border | #E2E8F0 | Chegara |
| Text Primary | #1E293B | Asosiy matn |
| Text Secondary | #64748B | Ikkinchi darajali matn |
| Muted | #94A3B8 | O'chirilgan element |

## 27.3 Tipografiya

| Element | Shrift | O'lcham | Vazn |
|---------|--------|---------|------|
| H1 (sarlavha) | Inter | 30px | Bold (700) |
| H2 (bo'lim sarlavhasi) | Inter | 24px | Semibold (600) |
| H3 (kichik sarlavha) | Inter | 20px | Semibold (600) |
| Body (asosiy matn) | Inter | 16px | Regular (400) |
| Small (kichik matn) | Inter | 14px | Regular (400) |
| Caption (izoh) | Inter | 12px | Regular (400) |
| Button (tugma) | Inter | 14px | Medium (500) |
| Badge | Inter | 12px | Semibold (600) |

## 27.4 Komponentlar kutubxonasi

Barcha asosiy UI komponentlar platformada izchil qo'llaniladi:

**Tugmalar:**
- Primary — yashil fon, oq matn (asosiy amallar)
- Secondary — oq fon, yashil chegara (ikkinchi darajali)
- Ghost — fonsiz, yashil matn (kam ahamiyatli)
- Danger — qizil fon (o'chirish, bekor qilish)
- Disabled — kulrang, bosilmaydi

**Kartochkalar:**
- Oq fon, engil soya, dumaloq burchaklar (8px radius)
- Hover holatida soya kuchayadi

**Jadvallar:**
- Sarlavha qatori — quyuq fon
- Almashinuvchan qator rangi (zebra striping)
- Hover holatida qator ajralib turadi

**Formalar:**
- Input — 40px balandlik, engil chegara, focus holatida yashil chegara
- Select, Checkbox, Radio — bir xil dizayn tili
- Validatsiya xabarlari — inputning pastida qizil matn

**Bildirishnomalar (Toast):**
- O'ng yuqori burchakda paydo bo'ladi
- Rangli chiziq (success/error/info)
- 5 soniyadan keyin yo'qoladi
- Qo'lda yopish tugmasi

## 27.5 Layout (tartib)

### Desktop (1024px+)

```
┌──────────────────────────────────────────────────────┐
│  Header (60px)  [Logo] [Qidiruv] [Til] [Profil]     │
├──────────┬───────────────────────────────────────────┤
│          │                                           │
│ Sidebar  │          Main Content Area                │
│ (260px)  │                                           │
│          │          Kartochkalar, jadvallar,          │
│ Menyu    │          grafiklar, formalar               │
│          │                                           │
│          │                                           │
└──────────┴───────────────────────────────────────────┘
```

### Mobil (< 768px)

- Sidebar yashirinadi → hamburger menyu
- Kartochkalar vertical (ustma-ust) joylashadi
- Jadvallar gorizontal scroll bilan
- Tugmalar to'liq kenglikda
- Touch-friendly: minimum 44px touch target

### Tablet (768px — 1024px)

- Sidebar collapse bo'ladi (faqat ikonlar)
- 2 ustunli kartochka tartibi

## 27.6 Animatsiyalar va o'tishlar

- Sahifa o'tishlari: fade-in (200ms)
- Modal ochilishi: scale + fade (300ms)
- Coin olish animatsiyasi: coin ikon yuqoriga uchib ketadi + raqam o'zgaradi (maxsus)
- Level oshish: maxsus kutlash animatsiyasi (confetti, yorqin ranglar)
- Badge olish: badge ikon paydo bo'ladi + vibration (mobilda)
- Toast bildirishnoma: o'ngdan siljib chiqadi

## 27.7 Dark mode

Platforma dark mode'ni qo'llab-quvvatlaydi:
- Foydalanuvchi profil sozlamalaridan yoqadi/o'chiradi
- "Tizim sozlamasiga moslashtirish" opsiyasi
- Barcha ranglar dark mode uchun moslashtirilib ketadi
- Grafik va vizualizatsiyalar ham moslanadi

---

# 28. Nofunksional talablar

## 28.1 Ishlash samaradorligi (Performance)

| Ko'rsatkich | Talab |
|-------------|-------|
| Sahifa yuklash vaqti | < 2 soniya (birinchi yuklash) |
| API javob vaqti | < 500ms (95-persentil) |
| WebSocket kechikish | < 100ms |
| Concurrent users | 1000+ bir vaqtda |
| Database query | < 100ms (95-persentil) |

## 28.2 Ishonchlilik (Reliability)

| Ko'rsatkich | Talab |
|-------------|-------|
| Uptime | 99.9% (yiliga max 8.76 soat downtime) |
| Backup | Har 6 soatda avtomatik |
| Disaster recovery | < 4 soatda to'liq tiklash |
| Data retention | Barcha ma'lumot kamida 3 yil saqlanadi |
| Audit log | Hech qachon o'chirilmaydi |

## 28.3 Xavfsizlik (Security)

| Talab | Tavsif |
|-------|--------|
| HTTPS | Barcha trafik shifrlangan (TLS 1.3) |
| Parol | Bcrypt bilan hash, kamida 12 round |
| JWT | Imzolangan, 15 daqiqa muddatli |
| 2FA | Admin uchun majburiy |
| RBAC | Har endpoint rol tekshiruvi |
| RLS | Database darajasida tenant izolyatsiya |
| Rate limiting | Har endpoint uchun cheklash |
| Audit | Har bir harakat qayd qilinadi |
| Brute-force | 5 muvaffaqiyatsiz urinishdan keyin blok |
| Input validation | Barcha kiruvchi ma'lumot tekshiriladi |
| SQL injection | Parameterized querylar |
| XSS | Content Security Policy |
| CSRF | Token asosidagi himoya |

## 28.4 Kengayuvchanlik (Scalability)

- Platforma 1 dan 1000+ markazgacha kengaya olishi kerak
- Bir markaz ichida 10,000+ o'quvchini qo'llab-quvvatlash
- Database: gorizontal read replica'lar bilan kengaytirish imkoniyati
- Cache: tez-tez so'raladigan ma'lumotlar uchun
- Job queue: bildirishnomalar va hisobotlar uchun

## 28.5 Qulaylik (Usability)

- O'qituvchi 30 soniyada davomat belgilay olishi kerak (QR-code bilan)
- Coin berish 3 ta bosish bilan amalga oshirilishi kerak
- Yangi admin 15 daqiqada markaz sozlashni tugatishi kerak
- Ota-ona hech qanday o'qitilmasdan tizimni ishlatishi kerak
- Barcha sahifalarda orqaga qaytish tugmasi bo'lishi kerak
- Xato xabarlari tushunarli va yechim taklif qilishi kerak

## 28.6 Qurilma qo'llab-quvvatlash

| Qurilma | Qo'llab-quvvatlash |
|---------|-------------------|
| Desktop (Chrome, Firefox, Safari, Edge) | To'liq |
| Mobil brauzer (Chrome, Safari) | To'liq (responsive) |
| Tablet | To'liq |
| PWA o'rnatish | Qo'llab-quvvatlanadi |
| Minimum ekran kengligi | 320px |

---

# 29. Raqobat tahlili va farqli tomonlar

## 29.1 Mavjud raqobatchilar

O'zbekiston bozorida to'g'ridan-to'g'ri raqobatchi kam, lekin bilvosita raqobatchilar mavjud:

| Raqobatchi | Turi | Kuchli tomoni | Zaif tomoni |
|-----------|------|--------------|-------------|
| iSchool, ERP.uz | O'quv markaz boshqaruvi | Keng funksiyalar | Motivatsiya tizimi yo'q |
| Google Sheets | Qo'lda yuritish | Bepul, oddiy | Avtomatlashtirish yo'q, xavfsiz emas |
| ClassDojo | Xulq-atvor tracking | Gamification | O'zbekiston uchun moslanmagan |
| Edmodo | Ta'lim platformasi | Keng imkoniyatlar | Coin tizimi yo'q |

## 29.2 EduPulse ning farqli tomonlari

| Farq | Tavsif |
|------|--------|
| Coin motivatsiya tizimi | Boshqa platformalarda yo'q — bu EduPulse'ning asosiy ustunligi |
| Gamification 2.0 | Level, badge, streak, challenge — bozordagi eng to'liq gamification |
| Raqamli portfolio | Hech bir raqobatchida yo'q — o'quvchining barcha yutuqlari bitta sahifada |
| Real-time ota-ona kuzatuvi | Coin berilishi bilanoq ota-ona ko'radi — boshqalarda bunday yo'q |
| Telegram integratsiya | O'zbekiston auditoriyasi uchun eng qulay kanal |
| Multi-tenant SaaS | Bitta platforma — cheksiz markazlar, to'liq izolyatsiya |
| O'zbek tilidagi interfeys | Mahalliy bozor uchun moslanganlik |
| QR-code davomat | Zamonaviy va tezkor usul |
| Smart Scheduling | Jadval to'qnashuvlarini avtomatik aniqlash |
| Do'kon tizimi | Coinlarni real narsalarga almashtirish — o'quvchi motivatsiyasini oshiradi |

---

# 30. Loyiha bosqichlari va roadmap

## 30.1 Faza 1 — Poydevor (4-6 hafta)

**Maqsad:** Platformaning asosiy skeleti tayyor bo'lishi.

- Autentifikatsiya tizimi (login, token, role)
- Multi-tenant arxitektura
- Foydalanuvchilar boshqaruvi (admin, teacher, student, parent)
- Guruhlar yaratish va biriktirish
- Asosiy admin panel
- Ko'p tillilik infrastrukturasi

## 30.2 Faza 2 — Asosiy funksiyalar (4-6 hafta)

**Maqsad:** Platformaning yuragi ishga tushishi.

- Coin tizimi (EduCoin Engine) — berish, tranzaksiyalar, balans
- Davomat tizimi (qo'lda belgilash)
- Vazifa tizimi
- Leaderboard
- Ota-ona paneli (asosiy)
- Real-time WebSocket bildirishnomalar

## 30.3 Faza 3 — Rivojlangan funksiyalar (4-6 hafta)

**Maqsad:** Platformani raqobatchilardan ajratib turadigan funksiyalar.

- Gamification 2.0 (level, badge, streak, challenge)
- QR-code davomat
- Telegram bot integratsiya
- Bildirishnoma tizimi (to'liq)
- Haftalik avtomatik hisobot

## 30.4 Faza 4 — Qo'shimcha modullar (4-6 hafta)

**Maqsad:** Platformani to'liq ekotizimga aylantirish.

- Raqamli portfolio
- Do'kon tizimi
- Smart Scheduling
- Hisobotlar va eksport (Excel, PDF)
- Admin dashboard (grafiklar, analitika)

## 30.5 Faza 5 — Monetizatsiya va takomillashtirish (2-4 hafta)

**Maqsad:** Platformani tijoratlashtirish va optimizatsiya.

- To'lov tizimi (Payme, Click)
- Tarif rejalari va obuna boshqaruvi
- Dark mode
- Performance optimizatsiya
- Xavfsizlik audit
- Beta testing va bug fixing

## 30.6 Faza 6 — Ishga tushirish (2 hafta)

**Maqsad:** Platformani real foydalanuvchilarga ochish.

- Production muhitini sozlash
- Monitoring va alerting
- 2-3 ta pilot markaz bilan ishga tushirish
- Feedback yig'ish va tezkor tuzatishlar
- Marketing materiallari tayyorlash

---

# 31. Ilovalar

## 31.1 Atamalar lug'ati

| Atama | Izoh |
|-------|------|
| Tenant | Platforma ichidagi bitta o'quv markaz |
| Multi-tenant | Bitta platformada bir nechta mustaqil markaz ishlashi |
| EduCoin | Platformadagi virtual valyuta (motivatsiya coini) |
| Gamification | O'yin elementlarini ta'limga qo'llash |
| Streak | Ketma-ket amalga oshirilgan harakatlar seriyasi |
| Badge | Maxsus shartni bajargani uchun beriladigan vizual nishon |
| Level | O'quvchining umumiy coin yig'ish darajasi |
| Challenge | Vaqtinchalik musobaqa |
| Leaderboard | O'quvchilar reytingi |
| Portfolio | O'quvchining barcha yutuqlari jamlangan raqamli sahifa |
| RLS | Row Level Security — database darajasida ma'lumot izolyatsiya |
| RBAC | Role-Based Access Control — rol asosidagi kirish nazorati |
| 2FA | Two-Factor Authentication — ikki bosqichli tekshiruv |
| JWT | JSON Web Token — stateless autentifikatsiya tokeni |
| SaaS | Software as a Service — xizmat sifatida dasturiy ta'minot |
| PWA | Progressive Web App — brauzerdan o'rnatiladigan veb ilova |
| i18n | Internationalization — ko'p tillilik |
| OTP | One-Time Password — bir martalik parol |
| CRUD | Create, Read, Update, Delete — asosiy ma'lumot operatsiyalari |
| WebSocket | Server va klient o'rtasida real-time ikki tomonlama aloqa |
| Queue | Navbat — background vazifalarni tartiblash |

## 31.2 Hujjat versiyalari tarixi

| Versiya | Sana | O'zgarishlar |
|---------|------|-------------|
| 1.0 | 2025 | Dastlabki nazariy TZ |
| 2.0 | 2025 | Coin tizimi, davomat, vazifa, multi-tenant qo'shildi |
| 3.0 | 2025 | Gamification 2.0, Raqamli Portfolio, Smart Scheduling, Do'kon, Ko'p tillilik, Tarif rejalari, UI/UX dizayn tizimi, Nofunksional talablar, Raqobat tahlili, Roadmap qo'shildi |

---

**EduPulse** — O'zbekiston o'quv markazlari uchun eng zamonaviy boshqaruv va motivatsiya platformasi.

*Hujjat oxiri.*
