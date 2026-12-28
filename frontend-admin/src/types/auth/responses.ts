import type { ApiResponse } from "../common/api-response";
import type { User } from "./user";

// register, verify email, login and me
export type UserResponse = ApiResponse<{ user: User }>;

// resend code, forgot password, reset password and logout
export type MessageResponse = ApiResponse<null>;