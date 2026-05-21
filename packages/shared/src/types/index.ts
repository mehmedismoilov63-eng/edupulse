import type {
  Role,
  CenterStatus,
  PlanType,
  StudentStatus,
  AttendanceStatus,
  TransactionType,
  TaskStatus,
  OrderStatus,
  InvoiceStatus,
  NotificationType,
  NotificationChannel,
  ChallengeStatus,
  ChallengeType,
  ParentRelation,
  Language,
} from '../enums';

// ============ User ============
export interface AuthUser {
  id: string;
  email: string | null;
  phone: string | null;
  firstName: string;
  lastName: string;
  avatar: string | null;
  role: Role;
  centerId: string | null;
  centerName?: string | null;
  language: Language;
  darkMode: boolean;
  twoFactorEnabled: boolean;
  telegramLinked: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  user: AuthUser;
  tokens: AuthTokens;
  requires2FA?: boolean;
  tempToken?: string;
}

// ============ Center ============
export interface Center {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  phone: string | null;
  email: string | null;
  status: CenterStatus;
  plan: PlanType;
  studentsCount: number;
  teachersCount: number;
  groupsCount: number;
}

// ============ Student ============
export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar: string | null;
  birthDate: string | null;
  status: StudentStatus;
  coinBalance: number;
  totalCoinsEarned: number;
  currentLevel: number;
  currentStreak: number;
  longestStreak: number;
  attendanceRate: number;
  groups: Array<{ id: string; name: string; color?: string }>;
  parentNames: string[];
  rank?: number;
  createdAt: string;
}

// ============ Teacher ============
export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar: string | null;
  email: string;
  phone: string | null;
  specialization: string | null;
  groupsCount: number;
  studentsCount: number;
  coinsGiven: number;
  rating: number;
  isActive: boolean;
}

// ============ Group ============
export interface Group {
  id: string;
  name: string;
  description: string | null;
  color: string;
  studentsCount: number;
  teacherName: string | null;
  teachers: Array<{ id: string; name: string }>;
  avgAttendance: number;
  totalCoins: number;
  schedule?: Array<{ day: number; start: string; end: string; room?: string }>;
}

// ============ Coin Transaction ============
export interface CoinTransaction {
  id: string;
  studentId: string;
  studentName: string;
  type: TransactionType;
  amount: number;
  balanceAfter: number;
  actorName: string | null;
  note: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdAt: string;
}

// ============ Task ============
export interface Task {
  id: string;
  studentId: string;
  studentName: string;
  groupId: string | null;
  title: string;
  description: string | null;
  coinReward: number;
  status: TaskStatus;
  deadline: string | null;
  createdById: string;
  createdByName: string;
  reviewedAt: string | null;
  createdAt: string;
}

// ============ Attendance ============
export interface AttendanceRecord {
  id: string;
  studentId: string;
  groupId: string;
  date: string;
  status: AttendanceStatus;
  isQrScanned: boolean;
  markedByName: string | null;
  note: string | null;
}

// ============ Gamification ============
export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  earnedCount: number;
  isEarned?: boolean;
  earnedAt?: string | null;
}

export interface Challenge {
  id: string;
  name: string;
  description: string | null;
  type: ChallengeType;
  status: ChallengeStatus;
  metric: string;
  startDate: string;
  endDate: string;
  coinReward: number;
  badgeReward: string | null;
  participantsCount: number;
  daysLeft: number;
  progress: number;
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  fullName: string;
  avatar: string | null;
  level: number;
  levelName: string;
  coins: number;
  streak: number;
  delta?: number;
}

// ============ Notification ============
export interface Notification {
  id: string;
  type: NotificationType;
  channel: NotificationChannel;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

// ============ Order / Product ============
export interface Product {
  id: string;
  name: string;
  description: string | null;
  images: string[];
  price: number;
  stock: number;
  category: string | null;
  isActive: boolean;
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  studentId: string;
  studentName: string;
  quantity: number;
  totalCoins: number;
  status: OrderStatus;
  createdAt: string;
  deliveredAt: string | null;
}

// ============ Invoice ============
export interface Invoice {
  id: string;
  studentId: string;
  studentName: string;
  month: number;
  year: number;
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  paidAt: string | null;
}

// ============ Portfolio (public response from /portfolio/public/:slug) ============
export interface Portfolio {
  student: {
    fullName: string;
    avatar: string | null;
    centerName: string;
    groups: string[];
  };
  level: {
    current: {
      level: number;
      name: string;
      minCoins: number;
      bodyColor: string;
      frameColor: string;
      accentColor: string;
      icon: string;
      description: string;
    };
    next: {
      level: number;
      name: string;
      minCoins: number;
    } | null;
    progress: number;
    coinsToNext: number;
  };
  stats: {
    totalCoinsEarned: number;
    coinBalance: number;
    currentStreak: number;
    longestStreak: number;
    attendanceRate: number;
    tasksApproved: number;
  };
  badges: Array<{ id: string; name: string; icon: string; description?: string | null; isEarned?: boolean }>;
  sections: string[];
}

// ============ Schedule ============
export interface ScheduleEntry {
  id: string;
  groupId: string;
  groupName: string;
  groupColor: string;
  teacherId: string;
  teacherName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string | null;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
}

// ============ Pagination Response ============
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ============ API envelope ============
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginatedResponse<unknown>['meta'];
  message?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// Re-export enums
export type {
  Role,
  CenterStatus,
  PlanType,
  StudentStatus,
  AttendanceStatus,
  TransactionType,
  TaskStatus,
  OrderStatus,
  InvoiceStatus,
  NotificationType,
  NotificationChannel,
  ChallengeStatus,
  ChallengeType,
  ParentRelation,
  Language,
};
