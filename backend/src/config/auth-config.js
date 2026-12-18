
// All authentication configuration in one place.

export const AUTH = {
  // JWT secrets
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,

  // Access token
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || "15m",
  ACCESS_COOKIE_MAX_AGE_MS: Number(
    process.env.ACCESS_COOKIE_MAX_AGE_MS || 15 * 60 * 1000
  ),

  // Refresh token
  REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL || "7d",
  REFRESH_TOKEN_TTL_MS: Number(
    process.env.REFRESH_TOKEN_TTL_MS || 7 * 24 * 60 * 60 * 1000
  ),

  REFRESH_GRACE_MS: Number(
    process.env.REFRESH_GRACE_MS || 30 * 1000
  ),

  // OTP
  OTP_TTL_MS: Number(process.env.OTP_TTL_MS || 10 * 60 * 1000),
  OTP_MAX_ATTEMPTS: Number(process.env.OTP_MAX_ATTEMPTS || 5),
  OTP_RESEND_COOLDOWN_MS: Number(
    process.env.OTP_RESEND_COOLDOWN_MS || 60 * 1000
  ),

  // Password hashing
  BCRYPT_ROUNDS: Number(process.env.BCRYPT_ROUNDS || 10),

  // Cookie names
  COOKIE_NAMES: {
    ACCESS: process.env.ACCESS_COOKIE_NAME || "accessToken",
    REFRESH: process.env.REFRESH_COOKIE_NAME || "refreshToken",
  },

  // Refresh cookie path
  REFRESH_COOKIE_PATH:
    process.env.REFRESH_COOKIE_PATH || "/api/auth",
};

// Validate required secrets
if (!AUTH.ACCESS_TOKEN_SECRET) {
  throw new Error("ACCESS_TOKEN_SECRET is missing from environment variables");
}

if (!AUTH.REFRESH_TOKEN_SECRET) {
  throw new Error("REFRESH_TOKEN_SECRET is missing from environment variables");
}
