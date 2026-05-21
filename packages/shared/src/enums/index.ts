export const Role = {
  SUPERADMIN: 'SUPERADMIN',
  CENTER_ADMIN: 'CENTER_ADMIN',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const CenterStatus = {
  ACTIVE: 'ACTIVE',
  TRIAL: 'TRIAL',
  SUSPENDED: 'SUSPENDED',
  BLOCKED: 'BLOCKED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type CenterStatus = (typeof CenterStatus)[keyof typeof CenterStatus];

export const PlanType = {
  STARTER: 'STARTER',
  PROFESSIONAL: 'PROFESSIONAL',
  ENTERPRISE: 'ENTERPRISE',
} as const;
export type PlanType = (typeof PlanType)[keyof typeof PlanType];

export const StudentStatus = {
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type StudentStatus = (typeof StudentStatus)[keyof typeof StudentStatus];

export const AttendanceStatus = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  LATE: 'LATE',
  EXCUSED: 'EXCUSED',
} as const;
export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const TransactionType = {
  MANUAL_GIVE: 'MANUAL_GIVE',
  TASK_REWARD: 'TASK_REWARD',
  STREAK_BONUS: 'STREAK_BONUS',
  CHALLENGE_REWARD: 'CHALLENGE_REWARD',
  STORE_PURCHASE: 'STORE_PURCHASE',
  ADMIN_ADJUSTMENT: 'ADMIN_ADJUSTMENT',
} as const;
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType];

export const TaskStatus = {
  PENDING: 'PENDING',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  OVERDUE: 'OVERDUE',
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const OrderStatus = {
  NEW: 'NEW',
  CONFIRMED: 'CONFIRMED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const InvoiceStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  CANCELLED: 'CANCELLED',
  EXEMPTED: 'EXEMPTED',
} as const;
export type InvoiceStatus = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];

export const PaymentMethod = {
  PAYME: 'PAYME',
  CLICK: 'CLICK',
  BANK_TRANSFER: 'BANK_TRANSFER',
} as const;
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const NotificationType = {
  COIN_RECEIVED: 'COIN_RECEIVED',
  COIN_DEDUCTED: 'COIN_DEDUCTED',
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  TASK_APPROVED: 'TASK_APPROVED',
  TASK_REJECTED: 'TASK_REJECTED',
  ATTENDANCE_ABSENT: 'ATTENDANCE_ABSENT',
  ATTENDANCE_STREAK_ALERT: 'ATTENDANCE_STREAK_ALERT',
  LEVEL_UP: 'LEVEL_UP',
  BADGE_EARNED: 'BADGE_EARNED',
  STREAK_BONUS: 'STREAK_BONUS',
  CHALLENGE_STARTED: 'CHALLENGE_STARTED',
  CHALLENGE_ENDED: 'CHALLENGE_ENDED',
  STORE_PURCHASE: 'STORE_PURCHASE',
  WEEKLY_REPORT: 'WEEKLY_REPORT',
  PAYMENT_REMINDER: 'PAYMENT_REMINDER',
  PAYMENT_OVERDUE: 'PAYMENT_OVERDUE',
  SCHEDULE_CHANGED: 'SCHEDULE_CHANGED',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const NotificationChannel = {
  TELEGRAM: 'TELEGRAM',
  PUSH: 'PUSH',
  SMS: 'SMS',
  IN_APP: 'IN_APP',
} as const;
export type NotificationChannel = (typeof NotificationChannel)[keyof typeof NotificationChannel];

export const ChallengeType = {
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY',
  CUSTOM: 'CUSTOM',
} as const;
export type ChallengeType = (typeof ChallengeType)[keyof typeof ChallengeType];

export const ChallengeStatus = {
  UPCOMING: 'UPCOMING',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type ChallengeStatus = (typeof ChallengeStatus)[keyof typeof ChallengeStatus];

export const ParentRelation = {
  MOTHER: 'MOTHER',
  FATHER: 'FATHER',
  GRANDMOTHER: 'GRANDMOTHER',
  GRANDFATHER: 'GRANDFATHER',
  OTHER: 'OTHER',
} as const;
export type ParentRelation = (typeof ParentRelation)[keyof typeof ParentRelation];

export const Language = {
  UZ: 'uz',
  RU: 'ru',
  EN: 'en',
} as const;
export type Language = (typeof Language)[keyof typeof Language];
