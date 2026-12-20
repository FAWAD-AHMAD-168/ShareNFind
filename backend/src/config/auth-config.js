import "dotenv/config";

const num = (value, fallback) => (value ? Number(value) : fallback);

export const AUTH = {
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,

  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || "1d",
  ACCESS_COOKIE_MAX_AGE_MS: num(process.env.ACCESS_COOKIE_MAX_AGE_MS, 24 * 60 * 60 * 1000),

  REFRESH_TOKEN_TTL_MS: num(process.env.REFRESH_TOKEN_TTL_MS, 7 * 24 * 60 * 60 * 1000),
  // If two tabs refresh at the same moment, the second one uses the just-replaced token.
  // Within this window that is treated as normal, not as token theft.
  REFRESH_GRACE_MS: num(process.env.REFRESH_GRACE_MS, 30 * 1000),

  OTP_TTL_MS: num(process.env.OTP_TTL_MS, 10 * 60 * 1000),
  OTP_MAX_ATTEMPTS: num(process.env.OTP_MAX_ATTEMPTS, 5),
  OTP_RESEND_COOLDOWN_MS: num(process.env.OTP_RESEND_COOLDOWN_MS, 60 * 1000),

  BCRYPT_ROUNDS: num(process.env.BCRYPT_ROUNDS, 10),

  // Cookie names
  COOKIE_NAMES: {
    ACCESS: process.env.ACCESS_COOKIE_NAME || "accessToken",
    REFRESH: process.env.REFRESH_COOKIE_NAME || "refreshToken",
  },
  REFRESH_COOKIE_PATH: process.env.REFRESH_COOKIE_PATH || "/api/auth",
};

// Validate required secrets at startup
if (!AUTH.ACCESS_TOKEN_SECRET) {
  throw new Error("ACCESS_TOKEN_SECRET is missing from environment variables");
}

if (!AUTH.REFRESH_TOKEN_SECRET) {
  throw new Error("REFRESH_TOKEN_SECRET is missing from environment variables");
}
