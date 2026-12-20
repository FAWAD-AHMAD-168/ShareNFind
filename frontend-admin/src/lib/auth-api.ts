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

/* ---------- Endpoints: /api/auth/* (admins use the same login as everyone) ---------- */

export async function login(input: { email: string; password: string }): Promise<User> {
  const res = await api.post<ApiResponse<{ user: User }>>("/auth/login", input);
  return res.data.data.user;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function getMe(): Promise<User> {
  const res = await api.get<ApiResponse<{ user: User }>>("/auth/me");
  return res.data.data.user;
}

/* ---------- Helpers ---------- */

// Who may use the admin portal. This only controls what the screens show:
// the backend enforces the real rule with requireRole("ADMIN") on admin routes.
export const isAdminUser = (user: User | null): boolean =>
  !!user && user.role === "ADMIN" && user.accountStatus === "ACTIVE";

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

// Admins reset their password through the user app (same backend endpoint)
export const USER_FORGOT_PASSWORD_URL = "http://localhost:3000/auth/forgot-password";
