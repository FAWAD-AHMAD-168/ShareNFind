import type { Affiliation } from "./user";

export type RegisterRequest = {
  email: string;
  password: string;
  affiliation: Affiliation;
};

export type VerifyEmailRequest = {
  email: string;
  otp: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

// Used by resend code and forgot password
export type EmailRequest = {
  email: string;
};

export type ResetPasswordRequest = {
  email: string;
  otp: string;
  newPassword: string;
};