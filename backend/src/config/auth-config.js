// All auth timings and names in one place.

export const AUTH = {
  ACCESS_TOKEN_TTL: "15m",
  ACCESS_COOKIE_MAX_AGE_MS: 15 * 60 * 1000,

  REFRESH_TOKEN_TTL_MS: 7 * 24 * 60 * 60 * 1000,
  // If two tabs refresh at the same moment, the second one uses the just-replaced token.
  // Within this window that is treated as normal, not as token theft.
  REFRESH_GRACE_MS: 30 * 1000,

  OTP_TTL_MS: 10 * 60 * 1000,
  OTP_MAX_ATTEMPTS: 5,
  OTP_RESEND_COOLDOWN_MS: 60 * 1000,

  BCRYPT_ROUNDS: 10,

  COOKIE_NAMES: {
    ACCESS: "accessToken",
    REFRESH: "refreshToken",
  },
  // Must match the path where auth routes are mounted in app.js
  REFRESH_COOKIE_PATH: "/api/auth",
};
