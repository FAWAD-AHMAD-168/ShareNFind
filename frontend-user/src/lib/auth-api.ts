import { api } from "@/lib/api";

/* ---------- Types (match backend utils/serializers.js → toPublicUser) ---------- */

export type Affiliation = "STUDENT" | "EMPLOYEE";
export type Role = "MEMBER" | "ADMIN";
export type IdentityStatus = "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";
export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DEACTIVATED";

export interface UserProfile {
  fullName: string | null;
  phone: string | null;
  department: string | null;
  universityIdNumber: string | null;
  program: string | null;
  semester: number | null;
  designation: string | null;
  bio: string | null;
  avatarUrl: string | null;
}

export interface User {
  userId: string;
  email: string;
  affiliation: Affiliation;
  role: Role;
  emailVerified: boolean;
  identityStatus: IdentityStatus;
  accountStatus: AccountStatus;
  profile: UserProfile;
  createdAt: string;
}

// Shape of every successful backend response (see backend utils/api-response.js)
interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface UserResult {
  user: User;
  message: string;
}

/* ---------- Endpoints: /api/auth/* ---------- */

export async function register(input: {
  email: string;
  password: string;
  affiliation: Affiliation;
}): Promise<UserResult> {
  const res = await api.post<ApiResponse<{ user: User }>>("/auth/register", input);
  return { user: res.data.data.user, message: res.data.message };
}

// On success the backend also logs the user in (sets the auth cookies)
export async function verifyEmail(input: { email: string; otp: string }): Promise<UserResult> {
  const res = await api.post<ApiResponse<{ user: User }>>("/auth/verify-email", input);
  return { user: res.data.data.user, message: res.data.message };
}

export async function resendVerificationOtp(input: { email: string }): Promise<string> {
  const res = await api.post<ApiResponse<null>>("/auth/resend-verification-otp", input);
  return res.data.message;
}

export async function login(input: { email: string; password: string }): Promise<UserResult> {
  const res = await api.post<ApiResponse<{ user: User }>>("/auth/login", input);
  return { user: res.data.data.user, message: res.data.message };
}

export async function logout(): Promise<string> {
  const res = await api.post<ApiResponse<null>>("/auth/logout");
  return res.data.message;
}

export async function forgotPassword(input: { email: string }): Promise<string> {
  const res = await api.post<ApiResponse<null>>("/auth/forgot-password", input);
  return res.data.message;
}

export async function resetPassword(input: {
  email: string;
  otp: string;
  newPassword: string;
}): Promise<string> {
  const res = await api.post<ApiResponse<null>>("/auth/reset-password", input);
  return res.data.message;
}

export async function getMe(): Promise<User> {
  const res = await api.get<ApiResponse<{ user: User }>>("/auth/me");
  return res.data.data.user;
}

/* ---------- Small helpers used by the pages ---------- */

// The backend lowercases emails, so do the same before putting one in a URL
export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const withEmailQuery = (path: string, email: string) =>
  `${path}?email=${encodeURIComponent(normalizeEmail(email))}`;
