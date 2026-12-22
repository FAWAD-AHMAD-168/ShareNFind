import asyncHandler from "../utils/http/async-handler.js";
import ApiResponse from "../utils/http/api-response.js";
import * as authService from "../services/auth.service.js";
import { rotateSession, revokeSessionByRefreshToken } from "../services/session.service.js";
import { setAuthCookies, clearAuthCookies } from "../utils/auth/cookies.js";
import { toPublicUser } from "../utils/format/serializers.js";
import { AUTH } from "../config/auth-config.js";

// Browser info for the Session document (the browser sends User-Agent automatically)
const clientMeta = (req) => ({ userAgent: req.get("user-agent"), ip: req.ip });

const getRefreshCookie = (req) => req.cookies?.[AUTH.COOKIE_NAMES.REFRESH];

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { email, password, affiliation } = req.body;
  const user = await authService.registerUser({ email, password, affiliation });

  res
    .status(201)
    .json(new ApiResponse(201, { user: toPublicUser(user) }, "Account created. We sent a 6-digit code to your email."));
});

// POST /api/auth/verify-email
export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const { user, accessToken, refreshToken } = await authService.verifyEmail({ email, otp }, clientMeta(req));

  setAuthCookies(res, { accessToken, refreshToken });
  res.status(200).json(new ApiResponse(200, { user: toPublicUser(user) }, "Email verified. You are now logged in."));
});

// POST /api/auth/resend-verification-otp
export const resendVerificationOtp = asyncHandler(async (req, res) => {
  await authService.resendVerificationOtp({ email: req.body.email });

  res
    .status(200)
    .json(new ApiResponse(200, null, "If this email is registered and not yet verified, a new code has been sent."));
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.loginUser({ email, password }, clientMeta(req));

  setAuthCookies(res, { accessToken, refreshToken });
  res.status(200).json(new ApiResponse(200, { user: toPublicUser(user) }, "Logged in successfully."));
});

// POST /api/auth/refresh
export const refresh = asyncHandler(async (req, res) => {
  try {
    const { user, accessToken, refreshToken } = await rotateSession(getRefreshCookie(req), clientMeta(req));

    setAuthCookies(res, { accessToken, refreshToken });
    res.status(200).json(new ApiResponse(200, { user: toPublicUser(user) }, "Session refreshed."));
  } catch (err) {
    clearAuthCookies(res);
    throw err;
  }
});

// POST /api/auth/logout
// Works even when the access token has expired, because it uses the refresh cookie
export const logout = asyncHandler(async (req, res) => {
  await revokeSessionByRefreshToken(getRefreshCookie(req));

  clearAuthCookies(res);
  res.status(200).json(new ApiResponse(200, null, "Logged out."));
});

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword({ email: req.body.email });

  res.status(200).json(new ApiResponse(200, null, "If an account exists for this email, a reset code has been sent."));
});

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  await authService.resetPassword({ email, otp, newPassword });

  clearAuthCookies(res);
  res.status(200).json(new ApiResponse(200, null, "Password reset. Please log in with your new password."));
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: toPublicUser(req.user) }, "Current user"));
});
