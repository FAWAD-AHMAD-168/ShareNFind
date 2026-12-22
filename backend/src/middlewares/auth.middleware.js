import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import ApiError from "../utils/http/api-error.js";
import asyncHandler from "../utils/http/async-handler.js";
import { verifyAccessToken } from "../utils/auth/token.js";
import { AUTH } from "../config/auth-config.js";

const extractAccessToken = (req) => {
  const fromCookie = req.cookies?.[AUTH.COOKIE_NAMES.ACCESS];
  if (fromCookie) return fromCookie;

  // Also accept "Authorization: Bearer <token>" (handy in Postman)
  const header = req.get("authorization");
  if (header?.startsWith("Bearer ")) return header.slice(7);

  return null;
};

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractAccessToken(req);
  if (!token) {
    throw new ApiError(401, "Authentication required.", [{ code: "NO_ACCESS_TOKEN" }]);
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      // Frontend should call /api/auth/refresh and retry
      throw new ApiError(401, "Access token expired.", [{ code: "TOKEN_EXPIRED" }]);
    }
    throw new ApiError(401, "Invalid access token.", [{ code: "TOKEN_INVALID" }]);
  }

  const user = await User.findOne({ userId: payload.sub });
  if (!user) {
    throw new ApiError(401, "Your session is no longer valid. Please log in again.", [{ code: "SESSION_INVALID" }]);
  }

  // Makes logout take effect immediately instead of when the access token expires
  const sessionAlive = await Session.exists({ sessionId: payload.sid, user: user._id });
  if (!sessionAlive) {
    throw new ApiError(401, "Your session is no longer valid. Please log in again.", [{ code: "SESSION_INVALID" }]);
  }

  // Tokens issued before the last password change are rejected
  if (user.passwordChangedAt && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw new ApiError(401, "Your password was changed. Please log in again.", [{ code: "PASSWORD_CHANGED" }]);
  }

  req.user = user;
  req.auth = { sessionId: payload.sid, role: payload.role };
  next();
});

export const requireActive = (req, _res, next) => {
  if (req.user.accountStatus !== "ACTIVE") {
    return next(
      new ApiError(403, `Your account is ${req.user.accountStatus.toLowerCase()}.`, [
        { code: "ACCOUNT_INACTIVE", accountStatus: req.user.accountStatus },
      ]),
    );
  }
  next();
};

// Usage: requireRole("ADMIN")
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to do this.", [{ code: "FORBIDDEN_ROLE" }]));
    }
    next();
  };

// For listing, borrowing and other transactional routes. Use after authenticate + requireActive.
export const requireApproved = (req, _res, next) => {
  const { emailVerified, identityStatus } = req.user;

  if (!emailVerified) {
    return next(new ApiError(403, "Please verify your email first.", [{ code: "EMAIL_NOT_VERIFIED" }]));
  }
  if (identityStatus !== "APPROVED") {
    return next(
      new ApiError(403, "Your account must be approved by an admin before you can do this.", [
        { code: "IDENTITY_NOT_APPROVED", identityStatus },
      ]),
    );
  }
  next();
};
