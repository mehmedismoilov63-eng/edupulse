/**
 * 6 darajali EduPulse o'quvchi yo'li:
 *   Bronze → Silver → Gold → Platinum → Diamond → Legend
 *
 * Har daraja shield bannerda ko'rsatiladi (LevelShield komponent):
 *   - bodyColor    = bannerning to'q markaziy zonasi
 *   - frameColor   = oltin chegara (gold qismi)
 *   - accentColor  = elementlarni alohida ajratish uchun (tugun, gem outline)
 */
export const DEFAULT_LEVELS = [
  { level: 1, name: 'Bronze',   minCoins: 0,    color: '#B87333', bodyColor: '#5b3920', frameColor: '#e8b15a', accentColor: '#7a3c1e', icon: '🥉', description: 'Boshlovchi' },
  { level: 2, name: 'Silver',   minCoins: 100,  color: '#94A3B8', bodyColor: '#475569', frameColor: '#d1d5db', accentColor: '#334155', icon: '🥈', description: 'Tirishqoq' },
  { level: 3, name: 'Gold',     minCoins: 300,  color: '#C89018', bodyColor: '#8a6914', frameColor: '#facc15', accentColor: '#7a3c1e', icon: '🥇', description: 'Yetuk' },
  { level: 4, name: 'Platinum', minCoins: 600,  color: '#5B8A8A', bodyColor: '#3d5b5b', frameColor: '#d1d5db', accentColor: '#1f3a3a', icon: '💎', description: 'Mahoratli' },
  { level: 5, name: 'Diamond',  minCoins: 1200, color: '#2C8AA8', bodyColor: '#1d4f63', frameColor: '#a5f3fc', accentColor: '#0c2e3b', icon: '👑', description: 'Mutaxassis' },
  { level: 6, name: 'Legend',   minCoins: 2000, color: '#7C3AED', bodyColor: '#3b2463', frameColor: '#c4b5fd', accentColor: '#24123f', icon: '★', description: 'Afsona' },
] as const;

export const DEFAULT_BADGES = [
  { code: 'first_coin',        name: 'Birinchi coin',     icon: '🪙', category: 'coin',       conditionType: 'TOTAL_COINS',  conditionValue: 1 },
  { code: 'collector',         name: "Yig'uvchi",         icon: '💰', category: 'coin',       conditionType: 'TOTAL_COINS',  conditionValue: 50 },
  { code: 'wealthy',           name: 'Boyvachcha',        icon: '🤑', category: 'coin',       conditionType: 'TOTAL_COINS',  conditionValue: 500 },
  { code: 'thousandaire',      name: 'Mingboshi',         icon: '👑', category: 'coin',       conditionType: 'TOTAL_COINS',  conditionValue: 1000 },
  { code: 'streak_10',         name: 'Ishchan',           icon: '🔥', category: 'attendance', conditionType: 'STREAK',       conditionValue: 10 },
  { code: 'streak_30',         name: 'Barqaror',          icon: '⭐', category: 'attendance', conditionType: 'STREAK',       conditionValue: 30 },
  { code: 'streak_60',         name: 'Temir iroda',       icon: '💪', category: 'attendance', conditionType: 'STREAK',       conditionValue: 60 },
  { code: 'perfect_month',     name: "Ideal o'quvchi",    icon: '🎯', category: 'attendance', conditionType: 'PERFECT_MONTH', conditionValue: 1 },
  { code: 'first_task',        name: 'Harakat boshladim', icon: '📝', category: 'task',       conditionType: 'TASKS_DONE',   conditionValue: 1 },
  { code: 'task_streak_10',    name: 'Vijdonli',          icon: '✅', category: 'task',       conditionType: 'TASKS_DONE',   conditionValue: 10 },
  { code: 'task_master',       name: 'Vazifa ustasi',     icon: '🏅', category: 'task',       conditionType: 'TASKS_DONE',   conditionValue: 50 },
  { code: 'new_star',          name: 'Yangi yulduz',      icon: '🌟', category: 'special',    conditionType: 'TOP_3_WEEK',   conditionValue: 1 },
  { code: 'month_star',        name: 'Oy yulduzi',        icon: '🌙', category: 'special',    conditionType: 'TOP_1_MONTH',  conditionValue: 1 },
  { code: 'center_pride',      name: 'Markaz faxri',      icon: '🏆', category: 'special',    conditionType: 'TOP_1_ALLTIME', conditionValue: 1 },
] as const;

export const STREAK_BONUSES = [
  { streakDays: 5,  coinBonus: 2,  badge: null,        message: 'Kichik rag\'bat' },
  { streakDays: 10, coinBonus: 5,  badge: 'streak_10', message: "O'rta rag'bat" },
  { streakDays: 20, coinBonus: 10, badge: null,        message: "Katta rag'bat" },
  { streakDays: 30, coinBonus: 20, badge: 'streak_30', message: 'Oy davomida har kuni keldi' },
  { streakDays: 60, coinBonus: 50, badge: 'streak_60', message: 'Temir iroda!' },
] as const;

export const PLAN_LIMITS = {
  STARTER: {
    maxStudents: 100,
    maxTeachers: 5,
    maxGroups: 10,
    storeEnabled: false,
    portfolioEnabled: false,
    smartScheduling: false,
    qrAttendance: false,
    twoFA: false,
    apiAccess: false,
    monthlyPriceUzs: 199_000,
  },
  PROFESSIONAL: {
    maxStudents: 500,
    maxTeachers: 20,
    maxGroups: 50,
    storeEnabled: true,
    portfolioEnabled: true,
    smartScheduling: true,
    qrAttendance: true,
    twoFA: true,
    apiAccess: false,
    monthlyPriceUzs: 499_000,
  },
  ENTERPRISE: {
    maxStudents: Number.MAX_SAFE_INTEGER,
    maxTeachers: Number.MAX_SAFE_INTEGER,
    maxGroups: Number.MAX_SAFE_INTEGER,
    storeEnabled: true,
    portfolioEnabled: true,
    smartScheduling: true,
    qrAttendance: true,
    twoFA: true,
    apiAccess: true,
    monthlyPriceUzs: 1_500_000,
  },
} as const;

export const LIMITS = {
  MAX_COIN_PER_GIVE: 100,
  DAILY_COIN_LIMIT_PER_TEACHER: 500,
  PASSWORD_MIN_LENGTH: 8,
  MAX_LOGIN_ATTEMPTS: 5,
  LOGIN_BLOCK_MINUTES: 15,
  QR_VALIDITY_MINUTES: 30,
  TELEGRAM_LINK_VALIDITY_MINUTES: 10,
  REFRESH_TOKEN_DAYS: 30,
  ACCESS_TOKEN_MINUTES: 15,
  MAX_FILE_SIZE_MB: 5,
  CSV_MAX_ROWS: 2000,
} as const;

export const SUPPORTED_LANGUAGES = ['uz', 'ru', 'en'] as const;
export const DEFAULT_LANGUAGE = 'uz' as const;
export const DEFAULT_TIMEZONE = 'Asia/Tashkent' as const;

export interface LevelInfo {
  level: number;
  name: string;
  minCoins: number;
  color: string;
  bodyColor: string;
  frameColor: string;
  accentColor: string;
  icon: string;
  description: string;
}

/** Helper: o'quvchining joriy va keyingi levelini hisoblash */
export function calculateLevel(totalCoins: number) {
  const levels = DEFAULT_LEVELS as readonly LevelInfo[];
  let current: LevelInfo = levels[0]!;
  let next: LevelInfo | null = levels[1] ?? null;
  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i]!;
    if (totalCoins >= lvl.minCoins) {
      current = lvl;
      next = levels[i + 1] ?? null;
    }
  }
  const progress = next
    ? Math.min(100, Math.round(((totalCoins - current.minCoins) / (next.minCoins - current.minCoins)) * 100))
    : 100;
  return { current, next, progress, coinsToNext: next ? next.minCoins - totalCoins : 0 };
}
