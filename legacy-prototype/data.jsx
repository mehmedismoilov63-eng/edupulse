// Mock data for the EduPulse platform
const TENANT = {
  id: "t-1",
  name: "Bilim Ziyo O'quv Markazi",
  slug: "bilim-ziyo",
  plan: "Premium",
};

const GROUPS = [
  { id: "g1", name: "IELTS Boshlang'ich · A1",  students: 14, teacher: "Aziza Karimova",  color: "c1" },
  { id: "g2", name: "IELTS Intermediate · B1",   students: 12, teacher: "Aziza Karimova",  color: "c2" },
  { id: "g3", name: "Matematika · 8-sinf",       students: 18, teacher: "Sherzod Tolipov", color: "c3" },
  { id: "g4", name: "Informatika · Junior",      students: 16, teacher: "Bekhruz Yusupov", color: "c4" },
  { id: "g5", name: "Ona tili va adabiyot",      students: 11, teacher: "Dilnoza Salimova", color: "c5" },
  { id: "g6", name: "Frontend Web · Senior",     students: 9,  teacher: "Bekhruz Yusupov", color: "c6" },
];

const TEACHERS = [
  { id: "t1", name: "Aziza Karimova",  subject: "Ingliz tili",  groups: 2, students: 26, coinsGiven: 1240, rating: 4.9 },
  { id: "t2", name: "Sherzod Tolipov", subject: "Matematika",   groups: 1, students: 18, coinsGiven: 980,  rating: 4.7 },
  { id: "t3", name: "Bekhruz Yusupov", subject: "Informatika",  groups: 2, students: 25, coinsGiven: 1520, rating: 4.8 },
  { id: "t4", name: "Dilnoza Salimova",subject: "Ona tili",     groups: 1, students: 11, coinsGiven: 620,  rating: 4.6 },
  { id: "t5", name: "Otabek Rasulov",  subject: "Fizika",       groups: 0, students: 0,  coinsGiven: 0,    rating: 0,   pending: true },
];

const STUDENTS = [
  { id: "s1",  firstName: "Aziz",    lastName: "Karimov",     group: "g1", coins: 285, attendance: 96, parent: "Bobur Karimov",   grade: "9-sinf", rank: 1,  streak: 12 },
  { id: "s2",  firstName: "Madina",  lastName: "Yusupova",    group: "g1", coins: 270, attendance: 94, parent: "Nilufar Yusupova", grade: "9-sinf", rank: 2,  streak: 9  },
  { id: "s3",  firstName: "Sardor",  lastName: "Toshmatov",   group: "g1", coins: 245, attendance: 92, parent: "Alisher Toshmatov", grade: "9-sinf", rank: 3, streak: 7 },
  { id: "s4",  firstName: "Dilshoda",lastName: "Nazarova",    group: "g2", coins: 220, attendance: 89, parent: "Saida Nazarova",   grade: "10-sinf", rank: 4, streak: 5 },
  { id: "s5",  firstName: "Jasur",   lastName: "Olimov",      group: "g2", coins: 198, attendance: 87, parent: "Rustam Olimov",    grade: "10-sinf", rank: 5, streak: 4 },
  { id: "s6",  firstName: "Kamola",  lastName: "Rasulova",    group: "g3", coins: 185, attendance: 91, parent: "Akmal Rasulov",    grade: "8-sinf", rank: 6, streak: 6 },
  { id: "s7",  firstName: "Akmal",   lastName: "Hamidov",     group: "g3", coins: 172, attendance: 85, parent: "Komila Hamidova",  grade: "8-sinf", rank: 7, streak: 3 },
  { id: "s8",  firstName: "Shahrizoda",lastName: "Karimova", group: "g3", coins: 165, attendance: 90, parent: "Davron Karimov",   grade: "8-sinf", rank: 8, streak: 4 },
  { id: "s9",  firstName: "Bekhruz", lastName: "Sodiqov",     group: "g4", coins: 158, attendance: 82, parent: "Olim Sodiqov",     grade: "11-sinf", rank: 9, streak: 2 },
  { id: "s10", firstName: "Nilufar", lastName: "Eshonova",    group: "g4", coins: 142, attendance: 88, parent: "Sevara Eshonova",  grade: "11-sinf", rank: 10, streak: 5 },
  { id: "s11", firstName: "Otabek",  lastName: "Mirzayev",    group: "g5", coins: 135, attendance: 79, parent: "Ulug'bek Mirzayev",grade: "7-sinf", rank: 11, streak: 1 },
  { id: "s12", firstName: "Lola",    lastName: "Saidova",     group: "g5", coins: 124, attendance: 86, parent: "Munisa Saidova",   grade: "7-sinf", rank: 12, streak: 3 },
  { id: "s13", firstName: "Davron",  lastName: "Qodirov",     group: "g6", coins: 112, attendance: 76, parent: "Sherali Qodirov",  grade: "11-sinf", rank: 13, streak: 0 },
  { id: "s14", firstName: "Munisa",  lastName: "Rahimova",    group: "g6", coins: 98, attendance: 83, parent: "Botir Rahimov",     grade: "11-sinf", rank: 14, streak: 2 },
];

STUDENTS.forEach(s => s.fullName = `${s.firstName} ${s.lastName}`);

// Recent coin transactions
const RECENT_TX = [
  { id: "tx1",  studentId: "s1", actor: "Aziza Karimova",  amount: 15, type: "manual_give", note: "Darsda juda aktiv", time: "5 min oldin",  balance: 285 },
  { id: "tx2",  studentId: "s2", actor: "Aziza Karimova",  amount: 10, type: "manual_give", note: "Sahnada chiqdi",     time: "5 min oldin",  balance: 270 },
  { id: "tx3",  studentId: "s3", actor: "Aziza Karimova",  amount: 10, type: "manual_give", note: "To'g'ri javob",     time: "5 min oldin",  balance: 245 },
  { id: "tx4",  studentId: "s4", actor: "Sherzod Tolipov", amount: 25, type: "task_reward", note: "Uy vazifasi a'lo",  time: "1 soat oldin", balance: 220 },
  { id: "tx5",  studentId: "s7", actor: "Bekhruz Yusupov", amount: 5,  type: "manual_give", note: "Yordam berdi",      time: "2 soat oldin", balance: 172 },
  { id: "tx6",  studentId: "s5", actor: "Aziza Karimova",  amount: -20, type: "shop_purchase", note: "Sovg'a: Naushnik", time: "3 soat oldin", balance: 198 },
  { id: "tx7",  studentId: "s8", actor: "Sherzod Tolipov", amount: 20, type: "task_reward", note: "Test 95/100",       time: "4 soat oldin", balance: 165 },
  { id: "tx8",  studentId: "s6", actor: "Sherzod Tolipov", amount: 15, type: "manual_give", note: "Doskaga chiqdi",    time: "5 soat oldin", balance: 185 },
];

const TASKS = [
  { id: "tk1", studentId: "s1", title: "Reading Section 6 — paragraph analysis", reward: 25, deadline: "Ertaga 18:00", status: "pending", teacher: "Aziza Karimova" },
  { id: "tk2", studentId: "s2", title: "Vocabulary 50 ta yangi so'z", reward: 20, deadline: "2 kun ichida", status: "pending", teacher: "Aziza Karimova" },
  { id: "tk3", studentId: "s3", title: "Essay: My future career", reward: 30, deadline: "5 kun ichida", status: "approved", teacher: "Aziza Karimova" },
  { id: "tk4", studentId: "s1", title: "Listening Test 4 — full", reward: 15, deadline: null, status: "approved", teacher: "Aziza Karimova" },
  { id: "tk5", studentId: "s4", title: "Grammar workbook · Unit 8", reward: 15, deadline: "Bugun 20:00", status: "rejected", teacher: "Aziza Karimova" },
];

// Attendance for today
const TODAY_ATT = {
  "s1": "present", "s2": "present", "s3": "late", "s4": "present", "s5": "absent",
};

// Charts
const COINS_DAILY = [
  { label: "Du", value: 145 },
  { label: "Se", value: 178 },
  { label: "Cho", value: 162 },
  { label: "Pa", value: 198 },
  { label: "Ju", value: 224 },
  { label: "Sha", value: 95 },
  { label: "Ya", value: 12 },
];

const ATT_MONTHLY = [
  { label: "Iyu", value: 88 },
  { label: "Iyl", value: 91 },
  { label: "Avg", value: 86 },
  { label: "Sen", value: 92 },
  { label: "Okt", value: 94 },
  { label: "Noy", value: 91 },
];

const GROUP_PERF = [
  { label: "A1",     value: 92, color: "oklch(72% 0.13 78)" },
  { label: "B1",     value: 87, color: "oklch(72% 0.13 78)" },
  { label: "Mat 8",  value: 89, color: "oklch(72% 0.13 78)" },
  { label: "Info",   value: 84, color: "oklch(72% 0.13 78)" },
  { label: "Ona t.", value: 82, color: "oklch(72% 0.13 78)" },
  { label: "Web",    value: 78, color: "oklch(72% 0.13 78)" },
];

const SHOP_ITEMS = [
  { id: "sh1", name: "Logitech Mouse",       price: 350, stock: 4, category: "Elektronika" },
  { id: "sh2", name: "Stol o'yini · Catan",  price: 280, stock: 2, category: "O'yinlar" },
  { id: "sh3", name: "Kitob · 7 odat",       price: 120, stock: 8, category: "Kitoblar" },
  { id: "sh4", name: "Markaz futbolkasi",    price: 150, stock: 12, category: "Kiyim" },
  { id: "sh5", name: "Bluetooth quloqchin",  price: 480, stock: 3, category: "Elektronika" },
  { id: "sh6", name: "Bir kun bepul dars",   price: 80,  stock: 999, category: "Imtiyozlar" },
  { id: "sh7", name: "VIP joy 1 hafta",      price: 200, stock: 999, category: "Imtiyozlar" },
  { id: "sh8", name: "Kofe markaz cafe'da",  price: 25,  stock: 999, category: "Imtiyozlar" },
];

// Superadmin
const ALL_TENANTS = [
  { id: "t1", name: "Bilim Ziyo O'quv Markazi", students: 247, teachers: 18, plan: "Premium",  mrr: 4_200_000, status: "active" },
  { id: "t2", name: "EduStar Academy",          students: 412, teachers: 32, plan: "Enterprise", mrr: 9_800_000, status: "active" },
  { id: "t3", name: "STEM Lab Tashkent",        students: 156, teachers: 12, plan: "Standard",  mrr: 1_600_000, status: "active" },
  { id: "t4", name: "Polyglot O'quv Markazi",   students: 89,  teachers: 8,  plan: "Standard",  mrr: 980_000,   status: "active" },
  { id: "t5", name: "Future Coders",            students: 124, teachers: 9,  plan: "Premium",   mrr: 2_100_000, status: "trial" },
];

const NOTIF_FEED = [
  { id: "n1", icon: "coin",  message: "Aziz Karimov olibdi +15 coin",    time: "2 min", actor: "Aziza Karimova" },
  { id: "n2", icon: "task",  message: "Yangi vazifa: Reading Section 6", time: "12 min", actor: "Aziza Karimova" },
  { id: "n3", icon: "cal",   message: "IELTS A1 davomati belgilandi",    time: "1 soat", actor: "Aziza Karimova" },
  { id: "n4", icon: "user",  message: "Yangi o'quvchi: Karim Sodiqov",  time: "3 soat", actor: "Admin" },
];

// Coin history for a single student (graph data)
const STUDENT_BALANCE_HISTORY = [
  { label: "1 noy", value: 180 },
  { label: "8 noy", value: 215 },
  { label: "15 noy", value: 240 },
  { label: "22 noy", value: 258 },
  { label: "29 noy", value: 285 },
];

// Calendar (attendance month view)
function buildCalendar(year, month) {
  // returns days array; mock attendance status for past dates
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = (first.getDay() + 6) % 7; // mon=0
  const days = [];
  for (let i = 0; i < startWeekday; i++) days.push(null);
  const today = new Date();
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
    let status = null;
    if (!isWeekend && dt <= today) {
      // mostly present, a few late/absent
      const r = (d * 7 + 13) % 11;
      if (r === 0) status = "absent";
      else if (r === 1 || r === 8) status = "late";
      else status = "present";
    }
    days.push({ day: d, status, isToday: dt.toDateString() === today.toDateString(), isWeekend, isFuture: dt > today });
  }
  return days;
}

// ============== GAMIFICATION ==============

const LEVELS = [
  { level: 1, name: "Bronze",   minCoins: 0,    color: "#CD7F32", icon: "🥉", desc: "Boshlovchi" },
  { level: 2, name: "Silver",   minCoins: 100,  color: "#C0C0C0", icon: "🥈", desc: "Tirishqoq" },
  { level: 3, name: "Gold",     minCoins: 300,  color: "#FFD700", icon: "🥇", desc: "Yetuk" },
  { level: 4, name: "Platinum", minCoins: 600,  color: "#E5E4E2", icon: "💎", desc: "Mahoratli" },
  { level: 5, name: "Diamond",  minCoins: 1000, color: "#B9F2FF", icon: "👑", desc: "Mutaxassis" },
  { level: 6, name: "Legend",   minCoins: 2000, color: "#FF4500", icon: "🏆", desc: "Afsona" },
];

function getLevelFor(coins) {
  let current = LEVELS[0];
  let next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (coins >= LEVELS[i].minCoins) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  return { current, next };
}

const BADGES = [
  { id: "b1", name: "Ishchan",          icon: "🔥", category: "attendance", condition: "10 kun ketma-ket keldi",  earned: 8,  total: 14, threshold: 10 },
  { id: "b2", name: "Barqaror",         icon: "⭐", category: "attendance", condition: "30 kun ketma-ket keldi",  earned: 3,  total: 14, threshold: 30 },
  { id: "b3", name: "Birinchi coin",    icon: "🪙", category: "coin",       condition: "1 ta coin oldi",          earned: 14, total: 14, threshold: 1 },
  { id: "b4", name: "Yig'uvchi",        icon: "💰", category: "coin",       condition: "50 ta coin yig'di",       earned: 10, total: 14, threshold: 50 },
  { id: "b5", name: "Boylik",           icon: "💎", category: "coin",       condition: "500 ta coin yig'di",      earned: 0,  total: 14, threshold: 500 },
  { id: "b6", name: "Harakat boshladim",icon: "📝", category: "task",       condition: "1 ta vazifa bajardi",     earned: 12, total: 14, threshold: 1 },
  { id: "b7", name: "Vijdonli",         icon: "✅", category: "task",       condition: "10 ta ketma-ket vazifa",  earned: 5,  total: 14, threshold: 10 },
  { id: "b8", name: "Yangi yulduz",     icon: "🌟", category: "special",    condition: "Top-3 ga kirdi",          earned: 6,  total: 14, threshold: 1 },
  { id: "b9", name: "Oy yulduzi",       icon: "🌙", category: "special",    condition: "Oylik 1-o'rin",           earned: 2,  total: 14, threshold: 1 },
];

const CHALLENGES = [
  {
    id: "ch1", name: "Haftalik sprint", type: "weekly", status: "active",
    metric: "most_coins", startDate: "2025-01-13", endDate: "2025-01-19",
    description: "Bir hafta ichida eng ko'p coin yig'gan o'quvchi",
    reward: 50, rewardBadge: "b9", participants: 14,
    daysLeft: 4, progress: 60,
  },
  {
    id: "ch2", name: "100% davomat oyi", type: "monthly", status: "active",
    metric: "perfect_attendance", startDate: "2025-01-01", endDate: "2025-01-31",
    description: "To'liq oy davomida bir kun ham qoldirmagan o'quvchi",
    reward: 100, rewardBadge: "b2", participants: 9,
    daysLeft: 13, progress: 56,
  },
  {
    id: "ch3", name: "Vazifa marafoni", type: "weekly", status: "active",
    metric: "tasks_completed", startDate: "2025-01-15", endDate: "2025-01-22",
    description: "Eng ko'p vazifa bajargan o'quvchi",
    reward: 40, rewardBadge: null, participants: 11,
    daysLeft: 6, progress: 30,
  },
];

const PAST_CHALLENGES = [
  { id: "pch1", name: "Dekabr eng ko'p coin", winner: "Aziz Karimov",  reward: 100, endDate: "2024-12-31" },
  { id: "pch2", name: "Noyabr vazifa shoxi", winner: "Madina Yusupova", reward: 80,  endDate: "2024-11-30" },
  { id: "pch3", name: "Oktyabr seriya",      winner: "Sardor Toshmatov",reward: 60,  endDate: "2024-10-31" },
];

// ============== SCHEDULE ==============

const SCHEDULE = [
  { id: "sc1", groupId: "g1", groupName: "IELTS A1",     teacher: "Aziza Karimova",  day: 1, start: "09:00", end: "10:30", room: "101", color: "c1" },
  { id: "sc2", groupId: "g1", groupName: "IELTS A1",     teacher: "Aziza Karimova",  day: 3, start: "09:00", end: "10:30", room: "101", color: "c1" },
  { id: "sc3", groupId: "g2", groupName: "IELTS B1",     teacher: "Aziza Karimova",  day: 1, start: "14:00", end: "15:30", room: "102", color: "c2" },
  { id: "sc4", groupId: "g2", groupName: "IELTS B1",     teacher: "Aziza Karimova",  day: 4, start: "14:00", end: "15:30", room: "102", color: "c2" },
  { id: "sc5", groupId: "g3", groupName: "Mat 8-sinf",   teacher: "Sherzod Tolipov", day: 2, start: "09:00", end: "10:30", room: "201", color: "c3" },
  { id: "sc6", groupId: "g3", groupName: "Mat 8-sinf",   teacher: "Sherzod Tolipov", day: 5, start: "09:00", end: "10:30", room: "201", color: "c3" },
  { id: "sc7", groupId: "g4", groupName: "Info Junior",  teacher: "Bekhruz Yusupov", day: 3, start: "14:00", end: "15:30", room: "301", color: "c4" },
  { id: "sc8", groupId: "g4", groupName: "Info Junior",  teacher: "Bekhruz Yusupov", day: 5, start: "14:00", end: "15:30", room: "301", color: "c4" },
  { id: "sc9", groupId: "g6", groupName: "Web Senior",   teacher: "Bekhruz Yusupov", day: 2, start: "16:00", end: "17:30", room: "301", color: "c6" },
  { id: "sc10",groupId: "g5", groupName: "Ona tili",     teacher: "Dilnoza Salimova",day: 4, start: "11:00", end: "12:30", room: "202", color: "c5" },
];

const HOLIDAYS = [
  { id: "h1", name: "Yangi yil",          date: "2025-01-01" },
  { id: "h2", name: "Vatan himoyachilari", date: "2025-01-14" },
  { id: "h3", name: "Xotin-qizlar kuni",   date: "2025-03-08" },
  { id: "h4", name: "Navro'z",             date: "2025-03-21" },
  { id: "h5", name: "Ramazon hayiti",      date: "2025-03-31" },
  { id: "h6", name: "Mustaqillik kuni",    date: "2025-09-01" },
];

Object.assign(window, {
  TENANT, GROUPS, TEACHERS, STUDENTS, RECENT_TX, TASKS, TODAY_ATT,
  COINS_DAILY, ATT_MONTHLY, GROUP_PERF, SHOP_ITEMS, ALL_TENANTS,
  NOTIF_FEED, STUDENT_BALANCE_HISTORY, buildCalendar,
  LEVELS, BADGES, CHALLENGES, PAST_CHALLENGES, SCHEDULE, HOLIDAYS,
  getLevelFor,
});
