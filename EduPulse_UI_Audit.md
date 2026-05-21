# EduPulse — UI Audit va Yetishmayotgan Sahifalar Spetsifikatsiyasi

## AI uchun ko'rsatma

Siz EduPulse (hozircha "EduCoins" nomi bilan) loyihasining UI kodini o'qiyapsiz. Bu 8 ta fayldan iborat to'liq ishlaydigan React UI prototip.

### MUHIM QOIDALAR:

1. **RANGLARNI O'ZGARTIRMANG** — `styles.css` dagi barcha CSS o'zgaruvchilar (--primary, --accent, --coin, --bg, --surface, --text va h.k.) aynan shu holatda qolishi kerak
2. **DIZAYN TILINI SAQLANG** — mavjud komponentlar qanday yozilgan bo'lsa (card, stat, badge, btn, table, modal), yangi sahifalar ham xuddi shu uslubda yozilishi kerak
3. **FONT: Geist** — o'zgartirmang
4. **LAYOUT: Sidebar + Topbar + Content** — o'zgartirmang
5. **KOMPONENT NOMI: EduCoins → EduPulse** ga o'zgartiring (faqat nom, kod strukturasini emas)

---

## MAVJUD FAYLLAR TUZILMASI

```
EduCoins.html      → Kirish nuqtasi (React 18 + Babel)
styles.css         → To'liq dizayn tizimi (932 qator)
shared.jsx         → Umumiy komponentlar (Icons, Avatar, Badge, Modal, Charts, Toast)
data.jsx           → Mock ma'lumotlar (o'quvchilar, guruhlar, tranzaksiyalar)
admin.jsx          → Admin sahifalari (Dashboard, Students, Groups, Teachers, Reports, Shop, Payments, Settings)
teacher.jsx        → O'qituvchi sahifalari (Dashboard, CoinGive, Attendance, Tasks, MyGroups)
other-roles.jsx    → Student + Parent sahifalari (Dashboard, Leaderboard, Shop, History, Tasks + Parent panel)
extras.jsx         → Qo'shimcha sahifalar (Superadmin, Detail modallar, Notifications, Profile)
app.jsx            → App shell (Sidebar, Topbar, routing, role switching)
```

---

## MAVJUD SAHIFALAR (✅ Tayyor)

### Superadmin (5 sahifa)
| Sahifa | Komponent | Fayl |
|--------|-----------|------|
| ✅ Bosh sahifa | `SuperadminDashboard` | extras.jsx |
| ✅ Markazlar | `SuperadminTenants` + `CreateTenantModal` + `TenantDetailModal` | extras.jsx |
| ✅ Audit log | `SuperadminAudit` | extras.jsx |
| ✅ Hisob-kitob | `SuperadminBilling` | extras.jsx |
| ✅ Sozlamalar | `SuperadminSettings` | extras.jsx |

### Admin (10 sahifa)
| Sahifa | Komponent | Fayl |
|--------|-----------|------|
| ✅ Bosh sahifa | `AdminDashboard` | admin.jsx |
| ✅ O'quvchilar | `AdminStudents` + `StudentDetailModal` | admin.jsx, extras.jsx |
| ✅ Guruhlar | `AdminGroups` + `GroupDetailModal` | admin.jsx, extras.jsx |
| ✅ O'qituvchilar | `AdminTeachers` + `TeacherDetailModal` | admin.jsx, extras.jsx |
| ✅ Davomat | `TeacherAttendance` (shared) | teacher.jsx |
| ✅ Vazifalar | `TeacherTasks` (shared) | teacher.jsx |
| ✅ Do'kon | `AdminShop` | admin.jsx |
| ✅ To'lovlar | `AdminPayments` | admin.jsx |
| ✅ Hisobotlar | `AdminReports` | admin.jsx |
| ✅ Sozlamalar | `AdminSettings` | admin.jsx |

### O'qituvchi (6 sahifa)
| Sahifa | Komponent | Fayl |
|--------|-----------|------|
| ✅ Bosh sahifa | `TeacherDashboard` | teacher.jsx |
| ✅ Coin berish | `CoinGive` | teacher.jsx |
| ✅ Davomat | `TeacherAttendance` | teacher.jsx |
| ✅ Vazifalar | `TeacherTasks` | teacher.jsx |
| ✅ Guruhlarim | `TeacherMyGroups` | teacher.jsx |
| ✅ Reyting | `StudentLeaderboard` (shared) | other-roles.jsx |

### O'quvchi (5 sahifa)
| Sahifa | Komponent | Fayl |
|--------|-----------|------|
| ✅ Bosh sahifa | `StudentDashboard` | other-roles.jsx |
| ✅ Coin tarixi | `StudentHistory` | extras.jsx |
| ✅ Vazifalarim | `StudentTasks` | extras.jsx |
| ✅ Reyting | `StudentLeaderboard` | other-roles.jsx |
| ✅ Do'kon | `StudentShop` | other-roles.jsx |

### Ota-ona (5 sahifa)
| Sahifa | Komponent | Fayl |
|--------|-----------|------|
| ✅ Bosh sahifa | `ParentDashboard` | other-roles.jsx |
| ✅ Coin tarixi | `ParentCoinHistory` | extras.jsx |
| ✅ Davomat | `ParentAttendancePage` | extras.jsx |
| ✅ Vazifalar | `ParentTasks` | extras.jsx |
| ✅ Hisobotlar | `ParentReports` | extras.jsx |

### Umumiy komponentlar (shared.jsx)
| Komponent | Tavsif |
|-----------|--------|
| ✅ `Icons` | 30+ SVG ikon (dashboard, users, coin, check, trophy, ...) |
| ✅ `Avatar` | Ism initiallaridan avatar (6 ta rang varianti: c1-c6) |
| ✅ `Badge` | Status badge (success, warning, danger, info, coin, primary) |
| ✅ `CoinPill` | Coin miqdori ko'rsatish (+15 🪙 yoki -20) |
| ✅ `Stat` | Statistika kartochka (label, value, delta, sparkline) |
| ✅ `Sparkline` | Mini line chart (SVG) |
| ✅ `BarChart` | Bar grafik (SVG, animated) |
| ✅ `LineChart` | Line grafik (SVG) |
| ✅ `Modal` | Umumiy modal dialog |
| ✅ `ToastProvider` + `useToast` | Toast bildirishnomalar |
| ✅ `Toggle` | On/Off toggle switch |

---

## YETISHMAYOTGAN SAHIFALAR (❌ Yozilishi kerak)

### 1. ❌ Gamification sahifasi (Admin + O'quvchi)

**Fayl:** `gamification.jsx` (yangi fayl)

**Admin ko'rinishi — `AdminGamification`:**

Uchta tab: Levellar | Badge'lar | Challenge'lar

**Levellar tab:**
- Jadval: level raqami, nomi (Bronze, Silver, Gold, Platinum, Diamond, Legend), minimum coin, rang, ikon
- Har bir qatorni tahrirlash mumkin (inline edit yoki modal)
- "Yangi level" tugmasi
- Hozirgi o'quvchilar taqsimoti bar chart (nechta o'quvchi qaysi levelda)

**Badge'lar tab:**
- Card grid (3 ustun) — har bir badge karta:
  - Badge ikoni (katta, markazda)
  - Badge nomi
  - Shart tavsifi ("10 kun ketma-ket keldi")
  - Kategoriya badge (davomat/coin/vazifa/maxsus)
  - Nechta o'quvchi olgan (raqam)
  - Tahrirlash/o'chirish tugmalari
- "Yangi badge yaratish" tugmasi → modal:
  - Nomi, tavsifi, ikon tanlash, kategoriya, shart turi (dropdown: streak, total_coins, tasks_completed, ...), shart qiymati (raqam)

**Challenge'lar tab:**
- Faol challenge'lar — card formatida:
  - Challenge nomi, tavsifi
  - Boshlanish/tugash sanasi, countdown timer
  - Progress bar (nechta kun qoldi)
  - Top-5 ishtirokchilar mini leaderboard
  - Mukofot: coin va/yoki badge
- O'tgan challenge'lar (collapsed ro'yxat)
- "Yangi challenge" tugmasi → modal

**O'quvchi ko'rinishi — `StudentGamification`:**
- Yuqori qism: Joriy level karta (glow-coin uslubida, katta)
  - Level nomi, ikoni, rangi
  - Progress bar — keyingi levelgacha qancha coin kerak
  - "285 / 300 coin · Gold levelga 15 coin qoldi"
- Streak: katta 🔥 ikon + "12 kun ketma-ket" raqami
- Badge'lar grid: 
  - Olingan badge'lar rangli, to'liq ko'rinishda
  - Olinmagan badge'lar — kulrang, o'chirilgan, "???" shart ko'rsatiladi
- Faol challenge'lar kartasi (agar bor bo'lsa)

**Nav qo'shish:** 
- Admin: `{ id: "gamification", label: "Gamification", icon: Icons.trophy }` — "Boshqaruv" seksiyasiga
- O'quvchi: `{ id: "gamification", label: "Yutuqlarim", icon: Icons.trophy }` — asosiy menyuga
- app.jsx `renderPage` ga case qo'shish

---

### 2. ❌ Portfolio sahifasi

**Fayl:** `portfolio.jsx` (yangi fayl)

**Admin/O'qituvchi ko'rinishi — `AdminPortfolio` (yoki StudentDetailModal ichida tab):**
- O'quvchini tanlash → portfolio preview
- Portfolio sozlamalari: ochiq/yopiq toggle, qaysi bo'limlar ko'rinadigan (checkboxlar)
- Ulashish linki generatsiya
- QR-code ko'rsatish
- PDF yuklab olish tugmasi

**O'quvchi ko'rinishi — `StudentPortfolio`:**
- Chiroyli profil sahifa (LinkedIn uslubida):
  - Yuqori qism: glow-coin fonda — ism, avatar, markaz nomi, guruh, level badge, streak
  - Statistika qator: jami coin, davomat %, vazifalar, eng uzun streak
  - Badge kolleksiyasi grid (olinganlar rangli, olinmaganlar kulrang)
  - Coin tarixi grafigi (LineChart)
  - O'qituvchi izohlari (agar bor bo'lsa)
  - Challenge yutuqlari
- "PDF yuklab olish" va "Link nusxalash" tugmalari

**Public portfolio — `PublicPortfolio`:**
- Login shart emas
- URL: `/portfolio/{slug}`
- Faqat ruxsat berilgan bo'limlar ko'rinadi
- Pastda "EduPulse platformasida yaratilgan" footer

**Nav qo'shish:**
- O'quvchi: `{ id: "portfolio", label: "Portfoliyom", icon: Icons.user }`
- Ota-ona: `{ id: "portfolio", label: "Portfolio", icon: Icons.user }`

---

### 3. ❌ Smart Scheduling sahifasi

**Fayl:** `schedule.jsx` (yangi fayl)

**Admin ko'rinishi — `AdminSchedule`:**

**Haftalik grid ko'rinishi:**
```
         Dush    Sesh    Chor    Pay     Jum     Sha
09:00   [IELTS A1       ] [Mat 8   ] 
10:00   [       Aziza K. ] [Sherzod ]
11:00                                   [Info Jr ]
14:00   [IELTS B1       ]              [Bekhruz ]
15:00   [       Aziza K. ]
16:00                     [Web Sr   ]
```
- Har bir yacheyka rangli (guruh rangiga mos)
- Guruh nomi, o'qituvchi ismi, xona raqami ko'rinadi
- Yacheykaga bosish → tahrirlash modal
- Drag-and-drop bilan siljitish (bonus, ixtiyoriy)

**Ro'yxat ko'rinishi:**
- Barcha darslar jadval formatida (guruh, o'qituvchi, kun, vaqt, xona)
- Filter: o'qituvchi bo'yicha, guruh bo'yicha, kun bo'yicha

**"Yangi dars" tugmasi → modal:**
- Guruh tanlash (dropdown)
- O'qituvchi tanlash
- Hafta kuni
- Boshlanish va tugash vaqti
- Xona (ixtiyoriy)
- Takrorlanish: har hafta / har 2 hafta / bir martalik

**To'qnashuv ogohlantirishi:**
- Agar to'qnashuv bo'lsa — qizil banner: "⚠ Aziza Karimova dushanba 14:00 da allaqachon band (IELTS A1)"
- Saqlash tugmasi disabled bo'ladi

**Dam olish kunlari bo'limi:**
- Kalendar ko'rinishida belgilangan dam olish kunlari
- "Qo'shish" tugmasi → sana + nom
- O'chirish imkoniyati

**Nav qo'shish:**
- Admin: `{ id: "schedule", label: "Dars jadvali", icon: Icons.cal }` — "Boshqaruv" seksiyasiga

---

### 4. ❌ QR Davomat UI

**Mavjud `TeacherAttendance` ichiga qo'shiladi (teacher.jsx ni tahrirlash):**

**QR generatsiya (o'qituvchi uchun):**
- "QR Davomat" tugmasi (btn-primary, katta)
- Bosilganda: to'liq ekran modal ochiladi
  - Markazda katta QR-code (300x300 px)
  - Pastda: "O'quvchilar shu QR-codni telefondan skanerlasin"
  - Timer: "5:00 daqiqa qoldi" (countdown)
  - Real-time ro'yxat: kim skanerladi (avatar + ism + vaqt)
  - "Yopish" tugmasi

**QR skanerlash (o'quvchi uchun):**
- O'quvchi dashboardida "QR Davomat" tugmasi
- Bosilganda: kamera ochiladi (yoki QR kod kiritish inputi prototip uchun)
- Muvaffaqiyatli: "✅ Davomat belgilandi!" toast

---

### 5. ❌ Telegram bog'lash UI

**Mavjud AdminSettings yoki ProfileMenuModal ichiga qo'shiladi:**

**Telegram ulash kartasi:**
- Agar ulanmagan: 
  - "Telegram ulash" tugmasi
  - Bosilganda modal: 6 raqamli linking kod ko'rsatiladi (katta, mono font)
  - "1. Telegram da @EduPulseBot ni oching"
  - "2. /start buyrug'ini yuboring"
  - "3. Shu kodni kiriting: **847293**"
  - Countdown timer: "9:45 qoldi"
  - "Yangilash" tugmasi (kod yangilash)
- Agar ulangan:
  - "✅ Telegram ulangan" badge
  - "Uzish" tugmasi (danger-soft)

---

### 6. ❌ Dark Mode toggle

**Mavjud AdminSettings va ProfileMenuModal ichiga qo'shiladi:**

- Toggle: "Qorong'u rejim" — `Toggle` komponentidan foydalanish
- Hozircha faqat UI element (funksional dark mode CSS keyinroq qo'shiladi)
- ProfileMenuModal'da ham toggle ko'rinishi kerak

---

### 7. ❌ Til almashtirgich (i18n)

**Topbar yoki ProfileMenuModal ichiga qo'shiladi:**

- 3 ta til tugmasi: 🇺🇿 UZ | 🇷🇺 RU | 🇬🇧 EN
- Segmented control uslubida (mavjud `.seg` CSS klassi bilan)
- Hozircha faqat UI element (real tarjima keyinroq)
- Tanlangan til highlighted bo'ladi

---

### 8. ❌ CSV Import flow

**AdminStudents ichiga qo'shiladi (admin.jsx ni tahrirlash):**

- "Import" tugmasi (page-actions ga qo'shish)
- Bosilganda modal:
  - 1-qadam: Fayl yuklash drag-drop zona + "CSV shablon yuklab olish" link
  - 2-qadam: Preview jadval (birinchi 5 ta qator)
  - 3-qadam: Natija — "12 ta muvaffaqiyatli, 2 ta xato" badge bilan
  - "Tasdiqlash" tugmasi

---

### 9. ❌ 2FA sozlash sahifasi

**AdminSettings ichiga qo'shiladi:**

- "Ikki bosqichli tekshiruv (2FA)" karta
- Agar o'chirilgan: "Yoqish" tugmasi → modal:
  - QR-code (Google Authenticator uchun)
  - "Kodni kiriting" input (6 raqam)
  - "Tasdiqlash" tugmasi
  - "Backup kodlar" ro'yxati (10 ta kod, mono font)
- Agar yoqilgan: "✅ Yoqilgan" badge + "O'chirish" tugmasi

---

## DIZAYN TIZIMI — REFERENCE

Yangi sahifalar yozayotganda **aynan shu pattern'lardan** foydalaning:

### Sahifa sarlavhasi:
```jsx
<div className="page-head">
  <div>
    <div className="page-title">Sahifa nomi</div>
    <div className="page-sub">Tavsif matni</div>
  </div>
  <div className="page-actions">
    <button className="btn btn-ghost"><Icons.download size={14}/>Yuklab olish</button>
    <button className="btn btn-primary"><Icons.plus size={14}/>Yangi qo'shish</button>
  </div>
</div>
```

### Statistika kartochkalar:
```jsx
<div className="stat-grid">
  <Stat label="Ko'rsatkich" value="1,234" delta="+12%" deltaDir="up" icon={Icons.coin} />
</div>
```

### Jadval:
```jsx
<div className="card">
  <div className="card-head">
    <div className="card-title">Jadval sarlavhasi</div>
  </div>
  <table className="table">
    <thead><tr><th>Ustun 1</th><th>Ustun 2</th></tr></thead>
    <tbody>
      <tr><td>Qiymat</td><td><Badge kind="success">Faol</Badge></td></tr>
    </tbody>
  </table>
</div>
```

### Segmented tabs:
```jsx
<div className="seg">
  <button className={tab === "a" ? "on" : ""} onClick={() => setTab("a")}>Tab A</button>
  <button className={tab === "b" ? "on" : ""} onClick={() => setTab("b")}>Tab B</button>
</div>
```

### Filter toolbar:
```jsx
<div className="toolbar">
  <div className="toolbar-search">
    <Icons.search size={14}/>
    <input placeholder="Qidirish..." />
  </div>
  <button className="filter-chip">Barcha</button>
  <button className="filter-chip on">Faol</button>
</div>
```

### Glow card (premium ko'rinish):
```jsx
<div className="glow-coin" style={{ position: "relative", zIndex: 1 }}>
  {/* Oq matn, ichida */}
</div>
```

### Modal:
```jsx
<Modal open={open} onClose={onClose} title="Sarlavha" sub="Tavsif" width={520}>
  <div className="field">
    <label className="field-label">Nomi</label>
    <input className="input" placeholder="Kiriting..." />
  </div>
</Modal>
```

---

## CSS O'ZGARUVCHILARI (O'ZGARTIRMANG)

```css
/* Asosiy ranglar */
--primary:        oklch(42% 0.11 155);   /* Deep forest green */
--primary-2:      oklch(34% 0.10 155);   /* Darker */
--primary-3:      oklch(28% 0.09 155);   /* Darkest */
--accent:         oklch(72% 0.17 135);   /* Fresh lime green */
--coin:           oklch(74% 0.16 118);   /* Gold-lime (coin uchun) */

/* Fon ranglari */
--bg:             #f4f6f3;               /* Sahifa fon */
--surface:        #fbfcfa;               /* Card fon */
--surface-2:      #ffffff;               /* Elevated surface */

/* Matn ranglari */
--text:           #14211a;               /* Asosiy matn */
--text-2:         #3d4f44;               /* Ikkinchi darajali */
--text-3:         #6b7a70;               /* Uchinchi darajali */
--text-4:         #a0aba4;               /* Placeholder */

/* Status */
--success, --warning, --danger, --info   /* O'zgartirmang */

/* Shrift */
--font-sans: "Geist"                     /* O'zgartirmang */
```

---

## APP.JSX GA QO'SHILADIGAN O'ZGARISHLAR

### 1. Brand nomi o'zgartirish:
```
"EduCoins" → "EduPulse"
"EC" → "EP"
```

### 2. Admin nav ga qo'shish:
```jsx
// "Boshqaruv" seksiyasiga:
{ id: "gamification", label: "Gamification", icon: Icons.trophy },
{ id: "schedule",     label: "Dars jadvali", icon: Icons.cal },
// "Hisobot" seksiyasiga:
{ id: "portfolio",    label: "Portfolio",    icon: Icons.user },
```

### 3. O'quvchi nav ga qo'shish:
```jsx
{ id: "gamification", label: "Yutuqlarim",  icon: Icons.trophy },
{ id: "portfolio",    label: "Portfoliyom", icon: Icons.user },
```

### 4. Ota-ona nav ga qo'shish:
```jsx
{ id: "portfolio",    label: "Portfolio",   icon: Icons.user },
```

### 5. renderPage ga case'lar qo'shish:
```jsx
// Admin:
case "gamification": return <AdminGamification />;
case "schedule":     return <AdminSchedule />;
case "portfolio":    return <AdminPortfolio />;

// O'quvchi:
case "gamification": return <StudentGamification />;
case "portfolio":    return <StudentPortfolio />;

// Ota-ona:
case "portfolio":    return <ParentPortfolio />;
```

### 6. data.jsx ga qo'shimcha mock data:

```jsx
// Level konfiguratsiya
const LEVELS = [
  { level: 1, name: "Bronze",   minCoins: 0,    color: "#CD7F32", icon: "🥉" },
  { level: 2, name: "Silver",   minCoins: 100,  color: "#C0C0C0", icon: "🥈" },
  { level: 3, name: "Gold",     minCoins: 300,  color: "#FFD700", icon: "🥇" },
  { level: 4, name: "Platinum", minCoins: 600,  color: "#E5E4E2", icon: "💎" },
  { level: 5, name: "Diamond",  minCoins: 1000, color: "#B9F2FF", icon: "👑" },
  { level: 6, name: "Legend",   minCoins: 2000, color: "#FF4500", icon: "🏆" },
];

// Badge ta'riflari
const BADGES = [
  { id: "b1", name: "Ishchan",          icon: "🔥", category: "attendance", condition: "10 kun ketma-ket",  earned: 8  },
  { id: "b2", name: "Barqaror",         icon: "⭐", category: "attendance", condition: "30 kun ketma-ket",  earned: 3  },
  { id: "b3", name: "Birinchi coin",    icon: "🪙", category: "coin",       condition: "1 ta coin oldi",    earned: 14 },
  { id: "b4", name: "Yig'uvchi",        icon: "💰", category: "coin",       condition: "50 ta coin yig'di", earned: 10 },
  { id: "b5", name: "Harakat boshlagich",icon: "📝", category: "task",      condition: "1 ta vazifa bajardi",earned: 12 },
  { id: "b6", name: "Vijdonli",         icon: "✅", category: "task",       condition: "10 ta ketma-ket",   earned: 5  },
  { id: "b7", name: "Yangi yulduz",     icon: "🌟", category: "special",   condition: "Top-3 ga kirdi",    earned: 6  },
  { id: "b8", name: "Oy yulduzi",       icon: "🌙", category: "special",   condition: "Oylik 1-o'rin",     earned: 2  },
];

// Challenge'lar
const CHALLENGES = [
  { id: "ch1", name: "Haftalik sprint", type: "weekly", status: "active", metric: "most_coins", startDate: "2025-01-13", endDate: "2025-01-19", reward: 50, participants: 14 },
  { id: "ch2", name: "100% davomat oyi", type: "monthly", status: "active", metric: "perfect_attendance", startDate: "2025-01-01", endDate: "2025-01-31", reward: 100, participants: 9 },
];

// Dars jadvali
const SCHEDULE = [
  { id: "sc1", groupId: "g1", groupName: "IELTS A1",     teacher: "Aziza Karimova",  day: 1, start: "09:00", end: "10:30", room: "101" },
  { id: "sc2", groupId: "g1", groupName: "IELTS A1",     teacher: "Aziza Karimova",  day: 3, start: "09:00", end: "10:30", room: "101" },
  { id: "sc3", groupId: "g2", groupName: "IELTS B1",     teacher: "Aziza Karimova",  day: 1, start: "14:00", end: "15:30", room: "102" },
  { id: "sc4", groupId: "g2", groupName: "IELTS B1",     teacher: "Aziza Karimova",  day: 4, start: "14:00", end: "15:30", room: "102" },
  { id: "sc5", groupId: "g3", groupName: "Mat 8-sinf",   teacher: "Sherzod Tolipov", day: 2, start: "09:00", end: "10:30", room: "201" },
  { id: "sc6", groupId: "g3", groupName: "Mat 8-sinf",   teacher: "Sherzod Tolipov", day: 5, start: "09:00", end: "10:30", room: "201" },
  { id: "sc7", groupId: "g4", groupName: "Info Junior",  teacher: "Bekhruz Yusupov", day: 3, start: "14:00", end: "15:30", room: "301" },
  { id: "sc8", groupId: "g4", groupName: "Info Junior",  teacher: "Bekhruz Yusupov", day: 5, start: "14:00", end: "15:30", room: "301" },
  { id: "sc9", groupId: "g6", groupName: "Web Senior",   teacher: "Bekhruz Yusupov", day: 2, start: "16:00", end: "17:30", room: "301" },
];

const HOLIDAYS = [
  { id: "h1", name: "Yangi yil", date: "2025-01-01" },
  { id: "h2", name: "Navro'z", date: "2025-03-21" },
];
```

---

## HTML GA QO'SHILADIGAN YANGI FAYL

```html
<!-- EduCoins.html ga script qo'shish (extras.jsx dan oldin): -->
<script type="text/babel" src="gamification.jsx"></script>
<script type="text/babel" src="portfolio.jsx"></script>
<script type="text/babel" src="schedule.jsx"></script>
```

---

## XULOSA — AI uchun vazifa tartibi

1. **Avval** `data.jsx` ga yangi mock data qo'shing (LEVELS, BADGES, CHALLENGES, SCHEDULE, HOLIDAYS)
2. **Keyin** `gamification.jsx` yarating (AdminGamification + StudentGamification)
3. **Keyin** `portfolio.jsx` yarating (AdminPortfolio + StudentPortfolio + PublicPortfolio)
4. **Keyin** `schedule.jsx` yarating (AdminSchedule)
5. **Keyin** mavjud fayllarni tahrirlang:
   - `app.jsx` — nav, routing, brand nomi
   - `teacher.jsx` — QR Davomat qo'shish
   - `admin.jsx` — CSV Import, 2FA, Telegram linking
   - `extras.jsx` — ProfileMenuModal ga dark mode + til toggle
   - `EduCoins.html` → `EduPulse.html` + yangi script'lar
6. **Oxirida** barcha sahifalar ishlashini tekshiring
