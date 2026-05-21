import { format, formatDistanceToNow, parseISO } from 'date-fns';

// ============ Date formatting (uz) ============
const UZ_WEEKDAYS = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
const UZ_MONTHS = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr',
];
const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Sha'];

export function formatUzDate(d: Date | string = new Date()): string {
  const date = typeof d === 'string' ? parseISO(d) : d;
  return `${UZ_WEEKDAYS[date.getDay()]}, ${date.getDate()} ${UZ_MONTHS[date.getMonth()]}`;
}

export function formatShortDate(d: Date | string): string {
  const date = typeof d === 'string' ? parseISO(d) : d;
  return format(date, 'dd.MM.yyyy');
}

export function formatTime(d: Date | string): string {
  const date = typeof d === 'string' ? parseISO(d) : d;
  return format(date, 'HH:mm');
}

export function timeAgoUz(d: Date | string): string {
  const date = typeof d === 'string' ? parseISO(d) : d;
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return 'hozir';
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} kun oldin`;
  return formatShortDate(date);
}

export function getWeekdayShort(dayIndex: number): string {
  return UZ_WEEKDAYS_SHORT[(dayIndex + 7) % 7] ?? '';
}

export function getMonthName(monthIndex: number): string {
  return UZ_MONTHS[monthIndex] ?? '';
}

// ============ Currency ============
export function formatUzs(amount: number, withSuffix = true): string {
  const formatted = new Intl.NumberFormat('uz-UZ').format(amount);
  return withSuffix ? `${formatted} so'm` : formatted;
}

export function formatCompact(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)} mln`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)} ming`;
  return String(num);
}

// ============ String helpers ============
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ʻ'`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 64);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function fullName(first?: string | null, last?: string | null): string {
  return [first, last].filter(Boolean).join(' ').trim();
}

// ============ Avatar color (deterministic) ============
const AVATAR_COLORS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] as const;

export function avatarColor(seed: string): (typeof AVATAR_COLORS)[number] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash << 5) - hash + seed.charCodeAt(i);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]!;
}

// ============ Phone normalization ============
export function normalizePhoneUz(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 9) return `+998${cleaned}`;
  if (cleaned.length === 12 && cleaned.startsWith('998')) return `+${cleaned}`;
  if (cleaned.length === 13 && cleaned.startsWith('998')) return `+${cleaned}`;
  return phone;
}

export function formatPhoneUz(phone: string): string {
  const n = phone.replace(/\D/g, '').slice(-9);
  if (n.length !== 9) return phone;
  return `+998 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}`;
}

// ============ Validation helpers ============
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ============ Async helpers ============
export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ============ Re-exports ============
export { format, formatDistanceToNow, parseISO };
