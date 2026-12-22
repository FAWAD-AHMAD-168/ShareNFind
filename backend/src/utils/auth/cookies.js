// src/utils/auth/cookies.js
import { AUTH } from "../../config/auth-config.js";

const baseOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  // "lax" works when frontend and backend share a site (localhost, or subdomains of one domain).
  // If they are on different sites in production (e.g. vercel.app + onrender.com), set COOKIE_SAMESITE=none.
  const sameSite = process.env.COOKIE_SAMESITE || "lax";
  return { httpOnly: true, secure: isProd || sameSite === "none", sameSite };
};

export const setAuthCookies = (res, { accessToken, refreshToken }) => {
  const base = baseOptions();

  if (accessToken) {
    res.cookie(AUTH.COOKIE_NAMES.ACCESS, accessToken, {
      ...base,
      path: "/",
      maxAge: AUTH.ACCESS_COOKIE_MAX_AGE_MS,
    });
  }

  if (refreshToken) {
    res.cookie(AUTH.COOKIE_NAMES.REFRESH, refreshToken, {
      ...base,
      path: AUTH.REFRESH_COOKIE_PATH, // only sent to /api/auth/*
      maxAge: AUTH.REFRESH_TOKEN_TTL_MS,
    });
  }
};

export const clearAuthCookies = (res) => {
  const base = baseOptions();
  res.clearCookie(AUTH.COOKIE_NAMES.ACCESS, { ...base, path: "/" });
  res.clearCookie(AUTH.COOKIE_NAMES.REFRESH, { ...base, path: AUTH.REFRESH_COOKIE_PATH });
};
