import { z } from 'zod';

// ============ Auth ============
export const LoginDto = z.object({
  email: z.string().email("Email noto'g'ri formatda"),
  password: z.string().min(8, "Parol kamida 8 belgi"),
});
export type LoginDto = z.infer<typeof LoginDto>;

export const LoginPhoneDto = z.object({
  phone: z.string().regex(/^\+?998\d{9}$/, "Telefon raqami noto'g'ri"),
  code: z.string().length(6, "OTP 6 raqamdan iborat"),
});
export type LoginPhoneDto = z.infer<typeof LoginPhoneDto>;

export const Verify2FADto = z.object({
  tempToken: z.string(),
  code: z.string().length(6),
});
export type Verify2FADto = z.infer<typeof Verify2FADto>;

export const RefreshTokenDto = z.object({
  refreshToken: z.string(),
});
export type RefreshTokenDto = z.infer<typeof RefreshTokenDto>;

export const ChangePasswordDto = z.object({
  oldPassword: z.string().min(8),
  newPassword: z.string().min(8),
});
export type ChangePasswordDto = z.infer<typeof ChangePasswordDto>;

// ============ Student ============
export const CreateStudentDto = z.object({
  firstName: z.string().min(1, "Ism kiriting"),
  lastName: z.string().min(1, "Familiya kiriting"),
  birthDate: z.string().datetime().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  groupIds: z.array(z.string()).optional(),
  parentIds: z.array(z.string()).optional(),
  note: z.string().optional(),
});
export type CreateStudentDto = z.infer<typeof CreateStudentDto>;

export const UpdateStudentDto = CreateStudentDto.partial();
export type UpdateStudentDto = z.infer<typeof UpdateStudentDto>;

// ============ Teacher ============
export const CreateTeacherDto = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  specialization: z.string().optional(),
  groupIds: z.array(z.string()).optional(),
});
export type CreateTeacherDto = z.infer<typeof CreateTeacherDto>;

// ============ Group ============
export const CreateGroupDto = z.object({
  name: z.string().min(1, "Guruh nomini kiriting"),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  teacherIds: z.array(z.string()).optional(),
});
export type CreateGroupDto = z.infer<typeof CreateGroupDto>;

// ============ Coin ============
export const GiveCoinsDto = z.object({
  studentIds: z.array(z.string()).min(1, "Hech bo'lmaganda 1 o'quvchi tanlang"),
  amount: z.number().int().positive("Musbat butun son bo'lishi kerak").max(100, "Maksimal 100"),
  note: z.string().max(500).optional(),
});
export type GiveCoinsDto = z.infer<typeof GiveCoinsDto>;

export const AdjustCoinsDto = z.object({
  studentId: z.string(),
  amount: z.number().int().refine((n) => n !== 0, "0 bo'la olmaydi"),
  reason: z.string().min(5, "Sabab kamida 5 belgi"),
});
export type AdjustCoinsDto = z.infer<typeof AdjustCoinsDto>;

// ============ Attendance ============
export const MarkAttendanceItem = z.object({
  studentId: z.string(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
  note: z.string().optional(),
});

export const MarkAttendanceBulkDto = z.object({
  groupId: z.string(),
  date: z.string(),
  items: z.array(MarkAttendanceItem).min(1),
});
export type MarkAttendanceBulkDto = z.infer<typeof MarkAttendanceBulkDto>;

export const CreateQrSessionDto = z.object({
  groupId: z.string(),
  durationMinutes: z.number().int().min(1).max(60).default(15),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});
export type CreateQrSessionDto = z.infer<typeof CreateQrSessionDto>;

// ============ Task ============
export const CreateTaskDto = z.object({
  studentId: z.string().optional(),
  groupId: z.string().optional(),
  title: z.string().min(3, "Sarlavha kamida 3 belgi"),
  description: z.string().optional(),
  coinReward: z.number().int().positive().max(100),
  deadline: z.string().datetime().optional(),
}).refine((d) => d.studentId || d.groupId, {
  message: "studentId yoki groupId kiritilishi shart",
});
export type CreateTaskDto = z.infer<typeof CreateTaskDto>;

export const ReviewTaskDto = z.object({
  approved: z.boolean(),
  note: z.string().optional(),
});
export type ReviewTaskDto = z.infer<typeof ReviewTaskDto>;

// ============ Pagination ============
export const PaginationDto = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
});
export type PaginationDto = z.infer<typeof PaginationDto>;
