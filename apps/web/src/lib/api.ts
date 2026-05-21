'use client';
import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type {
  ApiResponse, AuthUser, AuthTokens, LoginResponse,
  Student, Teacher, Group, CoinTransaction, Task, AttendanceRecord,
  Badge, Challenge, LeaderboardEntry, Notification, Center, Portfolio,
} from '@edupulse/shared';

// ─── API list-item shapes (Prisma include) ───
export interface StudentListItem {
  id: string;
  status: string;
  coinBalance: number;
  totalCoinsEarned: number;
  currentLevel: number;
  currentStreak: number;
  longestStreak: number;
  birthDate: string | null;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string | null; phone: string | null; avatar: string | null };
  groups: Array<{ group: { id: string; name: string; color?: string } }>;
  parentLinks?: Array<{ parent: { user: { firstName: string; lastName: string } } }>;
}

export interface TeacherListItem {
  id: string;
  specialization: string | null;
  isActive: boolean;
  user: { firstName: string; lastName: string; email: string | null; phone: string | null; avatar?: string | null };
  groups: Array<{ group: { id: string; name: string; color?: string } }>;
}

export interface GroupListItem {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  isActive: boolean;
  studentsCount: number;
  teacherNames: string[];
  teachers: Array<{ teacher: { id: string; user: { firstName: string; lastName: string } } }>;
  students: Array<{ student: { id: string; user: { firstName: string; lastName: string }; coinBalance: number } }>;
}

export interface TaskListItem {
  id: string;
  title: string;
  description: string | null;
  coinReward: number;
  status: string;
  deadline: string | null;
  createdAt: string;
  reviewedAt: string | null;
  student: { id: string; user: { firstName: string; lastName: string } };
  createdBy: { id: string; user: { firstName: string; lastName: string } };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
const TOKEN_KEY = 'edupulse_access_token';
const REFRESH_KEY = 'edupulse_refresh_token';

// ─── Token storage ───
export const tokenStore = {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  getRefresh(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_KEY);
  },
  set(tokens: AuthTokens): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  },
  clear(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// ─── Strukturalangan API xato ───
export class ApiError extends Error {
  constructor(
    override message: string,
    public code: string,
    public details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─── Axios instance ───
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — auto attach token
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.get();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — auto refresh on 401 + extract structured error messages
let refreshing: Promise<string> | null = null;

/**
 * Backend har xato uchun strukturalangan envelope qaytaradi:
 *   { success: false, error: { code, message, details? } }
 * Axios default'da xato xabarni "Request failed with status code N" qiladi,
 * lekin biz haqiqiy server xabarini ko'rsatishni xohlaymiz.
 */
function makeFriendlyError(error: AxiosError): Error {
  const payload = error.response?.data as
    | { success?: false; error?: { code: string; message: string; details?: Array<{ field: string; message: string }> } }
    | undefined;
  if (payload?.error?.message) {
    return new ApiError(payload.error.message, payload.error.code, payload.error.details);
  }
  // Network errors (no response)
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return new ApiError("Server javob bermayapti. Internet aloqasini tekshiring.", 'TIMEOUT');
    }
    return new ApiError("Server bilan aloqa yo'q. Keyinroq urinib ko'ring.", 'NETWORK');
  }
  // Last resort: generic by status code
  const status = error.response.status;
  if (status === 429) return new ApiError("Juda ko'p so'rov. Biroz kuting.", 'RATE_LIMIT');
  if (status >= 500) return new ApiError("Server ichki xatosi. Keyinroq urinib ko'ring.", 'SERVER_ERROR');
  return new ApiError(error.message, 'UNKNOWN');
}

apiClient.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const url = (original?.url ?? '') as string;

    // /auth/login va /auth/verify-2fa uchun 401 token problem emas, login xato
    // — refresh urinmaslik kerak, darrov friendly error qaytarish.
    const isAuthEntry = url.includes('/auth/login') || url.includes('/auth/verify-2fa');

    if (error.response?.status === 401 && !isAuthEntry && !original._retry && tokenStore.getRefresh()) {
      original._retry = true;
      try {
        refreshing ??= refreshToken();
        const newToken = await refreshing;
        refreshing = null;
        if (original.headers) original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      } catch {
        refreshing = null;
        tokenStore.clear();
        if (typeof window !== 'undefined') window.location.href = '/login';
        return Promise.reject(new ApiError("Sessiya muddati tugadi. Qayta kiring.", 'SESSION_EXPIRED'));
      }
    }
    return Promise.reject(makeFriendlyError(error));
  },
);

async function refreshToken(): Promise<string> {
  const refresh = tokenStore.getRefresh();
  if (!refresh) throw new Error('No refresh token');
  const { data } = await axios.post<ApiResponse<AuthTokens>>(`${API_URL}/auth/refresh`, { refreshToken: refresh });
  if (!data.success) throw new Error(data.error.message);
  tokenStore.set(data.data);
  return data.data.accessToken;
}

// ─── Helpers ───
function unwrap<T>(payload: ApiResponse<T>): T {
  if (!payload.success) throw new ApiError(payload.error.message, payload.error.code, payload.error.details);
  return payload.data;
}

/**
 * Optional payload field'lardan bo'sh stringlarni olib tashlash.
 * Backend @IsEmail / @IsOptional bilan validate qiladi — bo'sh string
 * "email must be an email" xatosini beradi. Bu yerda jim tozalanadi.
 */
function stripEmpty<T extends object>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v === '' || v === null || v === undefined) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out as T;
}

// ─── Auth API ───
export const authApi = {
  async login(phone: string, password: string): Promise<LoginResponse> {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', { phone, password });
    const result = unwrap(data);
    if (!result.requires2FA) {
      tokenStore.set(result.tokens);
    }
    return result;
  },
  async verify2FA(tempToken: string, code: string): Promise<LoginResponse> {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>('/auth/verify-2fa', { tempToken, code });
    const result = unwrap(data);
    tokenStore.set(result.tokens);
    return result;
  },
  async logout(): Promise<void> {
    const refresh = tokenStore.getRefresh();
    if (refresh) {
      await apiClient.post('/auth/logout', { refreshToken: refresh }).catch(() => undefined);
    }
    tokenStore.clear();
  },
  async me(): Promise<AuthUser> {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
    return unwrap(data);
  },
  async forgotPassword(email: string) {
    const { data } = await apiClient.post<ApiResponse<{ message: string; devToken?: string }>>('/auth/forgot-password', { email });
    return unwrap(data);
  },
  async resetPassword(token: string, newPassword: string) {
    const { data } = await apiClient.post<ApiResponse<{ message: string }>>('/auth/reset-password', { token, newPassword });
    return unwrap(data);
  },
  async changePassword(oldPassword: string, newPassword: string) {
    const { data } = await apiClient.patch<ApiResponse<{ message: string }>>('/auth/change-password', { oldPassword, newPassword });
    return unwrap(data);
  },
};

// ─── 2FA API ───
export const twoFactorApi = {
  async setup() {
    const { data } = await apiClient.post<ApiResponse<{ qrCodeDataUrl: string; secret: string; manualEntryKey: string }>>('/auth/2fa/setup');
    return unwrap(data);
  },
  async verify(code: string) {
    const { data } = await apiClient.post<ApiResponse<{ enabled: boolean; backupCodes: string[]; warning: string }>>('/auth/2fa/verify', { code });
    return unwrap(data);
  },
  async disable(password: string, code: string) {
    const { data } = await apiClient.delete<ApiResponse<{ disabled: boolean }>>('/auth/2fa/disable', { data: { password, code } });
    return unwrap(data);
  },
};

// ─── Sessions API ───
export const sessionsApi = {
  async list() {
    const { data } = await apiClient.get<ApiResponse<Array<{ id: string; device: string | null; ip: string | null; createdAt: string; expiresAt: string }>>>('/auth/sessions');
    return unwrap(data);
  },
  async revoke(id: string) {
    const { data } = await apiClient.delete<ApiResponse<{ revoked: boolean }>>(`/auth/sessions/${id}`);
    return unwrap(data);
  },
  async revokeAll() {
    const { data } = await apiClient.delete<ApiResponse<{ revoked: number }>>('/auth/sessions');
    return unwrap(data);
  },
};

// ─── Students API ───
export const studentsApi = {
  async list(params?: { search?: string; groupId?: string; page?: number; limit?: number }): Promise<{ data: StudentListItem[]; meta?: { total: number; page: number; limit: number; totalPages: number } }> {
    const { data } = await apiClient.get<ApiResponse<StudentListItem[]> & { meta?: { total: number; page: number; limit: number; totalPages: number } }>('/students', { params });
    if (!data.success) throw new ApiError(data.error.message, data.error.code, data.error.details);
    return { data: data.data, meta: data.meta };
  },
  async byId(id: string): Promise<Student> {
    const { data } = await apiClient.get<ApiResponse<Student>>(`/students/${id}`);
    return unwrap(data);
  },
};

// ─── Teachers API ───
export const teachersApi = {
  async list(): Promise<TeacherListItem[]> {
    const { data } = await apiClient.get<ApiResponse<TeacherListItem[]>>('/teachers');
    return unwrap(data);
  },
  async listDto(): Promise<Teacher[]> {
    const { data } = await apiClient.get<ApiResponse<Teacher[]>>('/teachers');
    return unwrap(data);
  },
};

// ─── Groups API ───
export const groupsApi = {
  async list(): Promise<GroupListItem[]> {
    const { data } = await apiClient.get<ApiResponse<GroupListItem[]>>('/groups');
    return unwrap(data);
  },
  async listDto(): Promise<Group[]> {
    const { data } = await apiClient.get<ApiResponse<Group[]>>('/groups');
    return unwrap(data);
  },
};

// ─── Coins API ───
export const coinsApi = {
  async give(payload: { studentIds: string[]; amount: number; note?: string }) {
    const { data } = await apiClient.post<ApiResponse<{ given: number; totalCoins: number }>>('/coins/give', payload);
    return unwrap(data);
  },
  async transactions(): Promise<CoinTransaction[]> {
    const { data } = await apiClient.get<ApiResponse<CoinTransaction[]>>('/coins/transactions');
    return unwrap(data);
  },
  async myTransactions(): Promise<CoinTransaction[]> {
    const { data } = await apiClient.get<ApiResponse<CoinTransaction[]>>('/coins/my/transactions');
    return unwrap(data);
  },
};

// ─── Attendance API ───
export const attendanceApi = {
  async mark(payload: {
    groupId: string;
    date: string;
    items: Array<{ studentId: string; status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' }>;
  }) {
    const { data } = await apiClient.post<ApiResponse<{ marked: number }>>('/attendance/mark', payload);
    return unwrap(data);
  },
  async byDate(groupId: string, date: string): Promise<AttendanceRecord[]> {
    const { data } = await apiClient.get<ApiResponse<AttendanceRecord[]>>(`/attendance/group/${groupId}`, { params: { date } });
    return unwrap(data);
  },
  async today(groupId: string): Promise<AttendanceRecord[]> {
    const { data } = await apiClient.get<ApiResponse<AttendanceRecord[]>>(`/attendance/group/${groupId}/today`);
    return unwrap(data);
  },
};

// ─── Tasks API ───
export const tasksApi = {
  async list(): Promise<TaskListItem[]> {
    const { data } = await apiClient.get<ApiResponse<TaskListItem[]>>('/tasks');
    return unwrap(data);
  },
  async create(payload: { studentId: string; title: string; description?: string; coinReward: number; deadline?: string }): Promise<Task> {
    const { data } = await apiClient.post<ApiResponse<Task>>('/tasks', payload);
    return unwrap(data);
  },
  async review(id: string, approved: boolean, note?: string): Promise<Task> {
    const { data } = await apiClient.patch<ApiResponse<Task>>(`/tasks/${id}/review`, { approved, note });
    return unwrap(data);
  },
  async submit(id: string, note?: string): Promise<Task> {
    const { data } = await apiClient.post<ApiResponse<Task>>(`/tasks/${id}/submit`, { note });
    return unwrap(data);
  },
};

// ─── Gamification API ───
export interface CreateBadgePayload {
  name: string;
  icon: string;
  description?: string;
  category: 'coin' | 'attendance' | 'task' | 'special';
  conditionType: 'TOTAL_COINS' | 'STREAK' | 'TASKS_DONE' | 'PERFECT_MONTH' | 'TOP_3_WEEK' | 'TOP_1_MONTH' | 'TOP_1_ALLTIME';
  conditionValue: number;
}
export interface CreateChallengePayload {
  name: string;
  description?: string;
  type: 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  metric: 'COINS' | 'ATTENDANCE' | 'TASKS_DONE' | 'CUSTOM';
  startDate: string;
  endDate: string;
  coinReward: number;
  badgeReward?: string;
}
export const gamificationApi = {
  async levels(): Promise<unknown[]> {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/gamification/levels');
    return unwrap(data);
  },
  async badges(): Promise<Badge[]> {
    const { data } = await apiClient.get<ApiResponse<Badge[]>>('/gamification/badges');
    return unwrap(data);
  },
  async createBadge(payload: CreateBadgePayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/gamification/badges', payload);
    return unwrap(data);
  },
  async deleteBadge(id: string) {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/gamification/badges/${id}`);
    return unwrap(data);
  },
  async challenges(): Promise<Challenge[]> {
    const { data } = await apiClient.get<ApiResponse<Challenge[]>>('/gamification/challenges');
    return unwrap(data);
  },
  async createChallenge(payload: CreateChallengePayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/gamification/challenges', payload);
    return unwrap(data);
  },
  async deleteChallenge(id: string) {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/gamification/challenges/${id}`);
    return unwrap(data);
  },
  async myProfile(): Promise<unknown> {
    const { data } = await apiClient.get<ApiResponse<unknown>>('/gamification/my');
    return unwrap(data);
  },
};

// ─── Leaderboard API ───
export const leaderboardApi = {
  async list(scope: 'all' | 'week' | 'month' = 'all'): Promise<LeaderboardEntry[]> {
    const { data } = await apiClient.get<ApiResponse<LeaderboardEntry[]>>('/leaderboard', { params: { scope } });
    return unwrap(data);
  },
};

// ─── Portfolio API ───
export interface MyPortfolio {
  student: {
    id: string;
    fullName: string;
    avatar: string | null;
    centerName: string;
    groups: string[];
  };
  level: { current: { name: string; level: number; minCoins: number; bodyColor: string; frameColor: string; accentColor: string; icon: string; description: string } };
  stats: {
    totalCoinsEarned: number;
    coinBalance: number;
    currentStreak: number;
    longestStreak: number;
    attendanceRate: number;
    tasksApproved: number;
    rank: number;
  };
  badges: Array<{ id: string; name: string; icon: string; description?: string | null }>;
  portfolio: { slug: string; isPublic: boolean; sections: string[] };
}
export interface UpdatePortfolioPayload {
  portfolioPublic?: boolean;
  portfolioSlug?: string;
  portfolioSections?: string[];
}
export const portfolioApi = {
  async bySlug(slug: string): Promise<Portfolio> {
    const { data } = await apiClient.get<ApiResponse<Portfolio>>(`/portfolio/public/${slug}`);
    return unwrap(data);
  },
  async me(): Promise<MyPortfolio> {
    const { data } = await apiClient.get<ApiResponse<MyPortfolio>>('/portfolio/me');
    return unwrap(data);
  },
  async updateMe(payload: UpdatePortfolioPayload) {
    const { data } = await apiClient.patch<ApiResponse<{ portfolioSlug: string; portfolioPublic: boolean; portfolioSections: string[] }>>('/portfolio/me', payload);
    return unwrap(data);
  },
};

// ─── Centers API ───
export interface CreateCenterPayload {
  name: string;
  slug: string;
  phone?: string;
  email?: string;
  address?: string;
  plan?: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  adminPhone: string;
  adminEmail?: string;
  adminPassword?: string;
  adminFirstName: string;
  adminLastName: string;
}

export interface CenterDetail {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  status: string;
  plan: string;
  trialEndsAt: string | null;
  maxCoinPerGive: number;
  dailyCoinLimit: number;
  coinName: string;
  storeEnabled: boolean;
  createdAt: string;
  _count: { students: number; teachers: number; groups: number };
  users: Array<{
    id: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    email: string | null;
    avatar: string | null;
    lastLoginAt: string | null;
    createdAt: string;
  }>;
  _extras: {
    topStudents: Array<{ id: string; fullName: string; avatar: string | null; coinBalance: number; totalCoinsEarned: number; currentLevel: number }>;
    recentGroups: Array<{ id: string; name: string; color: string | null; studentsCount: number; createdAt: string }>;
    totalCoinsGiven: number;
  };
}

export const centersApi = {
  async my(): Promise<Center> {
    const { data } = await apiClient.get<ApiResponse<Center>>('/centers/my');
    return unwrap(data);
  },
  async list(): Promise<Center[]> {
    const { data } = await apiClient.get<ApiResponse<Center[]>>('/centers');
    return unwrap(data);
  },
  async byId(id: string): Promise<CenterDetail> {
    const { data } = await apiClient.get<ApiResponse<CenterDetail>>(`/centers/${id}`);
    return unwrap(data);
  },
  async create(payload: CreateCenterPayload) {
    const { data } = await apiClient.post<ApiResponse<Center & { _adminCredentials: { phone: string; email: string | null; temporaryPassword: string } }>>('/centers', stripEmpty(payload));
    return unwrap(data);
  },
  async update(id: string, payload: UpdateCenterPayload) {
    const { data } = await apiClient.patch<ApiResponse<Center>>(`/centers/${id}`, stripEmpty(payload));
    return unwrap(data);
  },
  async setStatus(id: string, status: 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'BLOCKED' | 'ARCHIVED') {
    const { data } = await apiClient.patch<ApiResponse<Center>>(`/centers/${id}/status`, { status });
    return unwrap(data);
  },
  async setPlan(id: string, plan: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE') {
    const { data } = await apiClient.patch<ApiResponse<Center>>(`/centers/${id}/plan`, { plan });
    return unwrap(data);
  },
};

export interface UpdateCenterPayload {
  name?: string;
  phone?: string;
  address?: string;
  maxCoinPerGive?: number;
  dailyCoinLimit?: number;
  coinName?: string;
  storeEnabled?: boolean;
}

// ─── Students CRUD ───
export interface CreateStudentPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  birthDate?: string;
  groupIds?: string[];
  note?: string;
}
export const studentsCreate = {
  async create(payload: CreateStudentPayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/students', stripEmpty(payload));
    return unwrap(data);
  },
  async addToGroup(studentId: string, groupId: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/students/${studentId}/groups`, { groupId });
    return unwrap(data);
  },
};

// ─── Teachers CRUD ───
export interface CreateTeacherPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  specialization?: string;
  groupIds?: string[];
}
export const teachersCreate = {
  async create(payload: CreateTeacherPayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/teachers', stripEmpty(payload));
    return unwrap(data);
  },
};

// ─── Groups CRUD ───
export interface CreateGroupPayload {
  name: string;
  description?: string;
  color?: string;
  teacherIds?: string[];
}
export const groupsCreate = {
  async create(payload: CreateGroupPayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/groups', stripEmpty(payload));
    return unwrap(data);
  },
};

// ─── Parents API ───
export interface CreateParentPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  password?: string;
  childrenIds?: string[];
}
export const parentsApi = {
  async list() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/parents');
    return unwrap(data);
  },
  async create(payload: CreateParentPayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/parents', stripEmpty(payload));
    return unwrap(data);
  },
  async linkChild(parentId: string, studentId: string, relation = 'OTHER') {
    const { data } = await apiClient.post<ApiResponse<unknown>>(`/parents/${parentId}/link-child`, { studentId, relation });
    return unwrap(data);
  },
  async unlinkChild(parentId: string, studentId: string) {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/parents/${parentId}/unlink-child/${studentId}`);
    return unwrap(data);
  },
  async myChildren() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/parents/my-children');
    return unwrap(data);
  },
};

// ─── Dashboard API ───
export const dashboardApi = {
  async today(): Promise<{
    activeStudents: number;
    todayAttendancePercent: number;
    todayMarked: number;
    todayCoinsGiven: number;
    todayTransactions: number;
    todayTasksReviewed: number;
    monthCoinsGiven: number;
    monthTransactions: number;
  }> {
    const { data } = await apiClient.get<ApiResponse<never>>('/dashboard/today');
    return unwrap(data);
  },
  async topStudents() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/dashboard/top-students');
    return unwrap(data);
  },
  async topTeachers(): Promise<Array<{ id: string; name: string; coinsGiven: number; transactionsCount: number }>> {
    const { data } = await apiClient.get<ApiResponse<never>>('/dashboard/top-teachers');
    return unwrap(data);
  },
  async coinsByDay(): Promise<Array<{ label: string; value: number }>> {
    const { data } = await apiClient.get<ApiResponse<never>>('/dashboard/charts/coins');
    return unwrap(data);
  },
  async attendanceByMonth(): Promise<Array<{ label: string; value: number }>> {
    const { data } = await apiClient.get<ApiResponse<never>>('/dashboard/charts/attendance');
    return unwrap(data);
  },
  async groupComparison(): Promise<Array<{ label: string; value: number; studentsCount: number; color: string }>> {
    const { data } = await apiClient.get<ApiResponse<never>>('/dashboard/charts/groups');
    return unwrap(data);
  },
  async alerts(): Promise<Array<{ kind: string; message: string; severity: 'info' | 'warning' | 'danger' }>> {
    const { data } = await apiClient.get<ApiResponse<never>>('/dashboard/alerts');
    return unwrap(data);
  },
};

// ─── Notifications API ───
export const notificationsApi = {
  async list(limit = 50): Promise<Notification[]> {
    const { data } = await apiClient.get<ApiResponse<Notification[]>>('/notifications', { params: { limit } });
    return unwrap(data);
  },
  async unreadCount(): Promise<{ count: number }> {
    const { data } = await apiClient.get<ApiResponse<{ count: number }>>('/notifications/unread-count');
    return unwrap(data);
  },
  async markRead(id: string) {
    const { data } = await apiClient.patch<ApiResponse<Notification>>(`/notifications/${id}/read`);
    return unwrap(data);
  },
  async markAllRead() {
    const { data } = await apiClient.patch<ApiResponse<{ updated: number }>>('/notifications/read-all');
    return unwrap(data);
  },
};

// ─── Schedule API ───
export const scheduleApi = {
  async list() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/schedule');
    return unwrap(data);
  },
  async create(payload: { groupId: string; dayOfWeek: number; startTime: string; endTime: string; room?: string }) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/schedule', payload);
    return unwrap(data);
  },
  async remove(id: string) {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/schedule/${id}`);
    return unwrap(data);
  },
  async holidays() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/schedule/holidays');
    return unwrap(data);
  },
  async addHoliday(name: string, date: string) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/schedule/holidays', { name, date });
    return unwrap(data);
  },
};

// ─── Store API ───
export interface StoreProductPayload {
  name: string;
  price: number;
  stock: number;
  description?: string;
  category?: string;
  images?: string[];
}
export const storeApi = {
  async products(category?: string) {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/store/products', { params: { category } });
    return unwrap(data);
  },
  async createProduct(payload: StoreProductPayload) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/store/products', payload);
    return unwrap(data);
  },
  async updateProduct(id: string, payload: Partial<StoreProductPayload>) {
    const { data } = await apiClient.patch<ApiResponse<unknown>>(`/store/products/${id}`, payload);
    return unwrap(data);
  },
  async deleteProduct(id: string) {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/store/products/${id}`);
    return unwrap(data);
  },
  async purchase(productId: string, quantity = 1) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/store/purchase', { productId, quantity });
    return unwrap(data);
  },
  async myOrders() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/store/my-orders');
    return unwrap(data);
  },
  async allOrders() {
    const { data } = await apiClient.get<ApiResponse<unknown[]>>('/store/orders');
    return unwrap(data);
  },
};

// ─── Health ───
export const healthApi = {
  async check(): Promise<{ status: string; service: string; version: string }> {
    const { data } = await apiClient.get<ApiResponse<{ status: string; service: string; version: string }>>('/health');
    return unwrap(data);
  },
};

// Re-export apiClient for custom calls
export { axios };
export default apiClient;
