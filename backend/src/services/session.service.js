// src/services/session-service.js
import Session from "../models/session.model.js";
import User from "../models/user.model.js";
import ApiError from "../utils/http/api-error.js";
import { AUTH } from "../config/auth-config.js";
import {
  signAccessToken,
  generateRefreshSecret,
  hashRefreshSecret,
  isRefreshSecretMatch,
  buildRefreshToken,
  parseRefreshToken,
} from "../utils/auth/token.js";

const buildAccessToken = (user, session) =>
  signAccessToken({ userId: user.userId, sessionId: session.sessionId, role: user.role });

const newExpiry = () => new Date(Date.now() + AUTH.REFRESH_TOKEN_TTL_MS);

const sessionEnded = (code) =>
  new ApiError(401, "Your session has ended. Please log in again.", [{ code }]);

// Loads the session owner and makes sure the account can still be used
const loadActiveUser = async (session) => {
  const user = await User.findById(session.user);
  if (!user || user.accountStatus !== "ACTIVE") {
    await Session.deleteMany({ user: session.user });
    throw new ApiError(403, "This account is not active.", [{ code: "ACCOUNT_INACTIVE" }]);
  }
  return user;
};

// Called on login (and after email verification)
export const createSession = async (user, { userAgent, ip } = {}) => {
  const secret = generateRefreshSecret();

  const session = await Session.create({
    user: user._id,
    refreshTokenHash: await hashRefreshSecret(secret),
    userAgent,
    ip,
    expiresAt: newExpiry(),
  });

  return {
    accessToken: buildAccessToken(user, session),
    refreshToken: buildRefreshToken(session.sessionId, secret), // "<sessionId>.<secret>"
    session,
  };
};

// Called on POST /api/auth/refresh. Issues a new access token and rotates the refresh secret.
export const rotateSession = async (refreshToken, { userAgent, ip } = {}) => {
  if (!refreshToken) {
    throw new ApiError(401, "You are not logged in.", [{ code: "NO_REFRESH_TOKEN" }]);
  }

  const parsed = parseRefreshToken(refreshToken);
  if (!parsed) throw sessionEnded("REFRESH_TOKEN_INVALID");

  const session = await Session.findOne({ sessionId: parsed.sessionId });
  if (!session) throw sessionEnded("SESSION_NOT_FOUND");

  if (session.expiresAt.getTime() <= Date.now()) {
    await session.deleteOne();
    throw new ApiError(401, "Your session has expired. Please log in again.", [
      { code: "SESSION_EXPIRED" },
    ]);
  }

  const isCurrent = await isRefreshSecretMatch(parsed.secret, session.refreshTokenHash);

  if (!isCurrent) {
    const isPrevious = await isRefreshSecretMatch(
      parsed.secret,
      session.previousRefreshTokenHash,
    );

    if (isPrevious) {
      const justRotated = Date.now() - session.lastUsedAt.getTime() < AUTH.REFRESH_GRACE_MS;

      if (justRotated) {
        // Another tab refreshed a moment ago and the browser already has the new cookie.
        // Give this request a new access token only; the refresh cookie stays as it is.
        const user = await loadActiveUser(session);
        return { user, accessToken: buildAccessToken(user, session), refreshToken: null };
      }

      // An old secret was used long after rotation: treat it as stolen and end the session
      await session.deleteOne();
      throw sessionEnded("REFRESH_TOKEN_REUSED");
    }

    // Wrong secret for this session: reject, but don't delete the session
    // (otherwise anyone who knows a sessionId could log that user out)
    throw sessionEnded("REFRESH_TOKEN_INVALID");
  }

  const user = await loadActiveUser(session);

  const newSecret = generateRefreshSecret();
  session.previousRefreshTokenHash = session.refreshTokenHash;
  session.refreshTokenHash = await hashRefreshSecret(newSecret);
  session.expiresAt = newExpiry();
  session.lastUsedAt = new Date();
  if (userAgent) session.userAgent = userAgent;
  if (ip) session.ip = ip;
  await session.save();

  return {
    user,
    accessToken: buildAccessToken(user, session),
    refreshToken: buildRefreshToken(session.sessionId, newSecret),
  };
};

// Logout: ends the session only if the cookie's secret is valid for it
export const revokeSessionByRefreshToken = async (refreshToken) => {
  const parsed = parseRefreshToken(refreshToken);
  if (!parsed) return;

  const session = await Session.findOne({ sessionId: parsed.sessionId });
  if (!session) return;

  const valid =
    (await isRefreshSecretMatch(parsed.secret, session.refreshTokenHash)) ||
    (await isRefreshSecretMatch(parsed.secret, session.previousRefreshTokenHash));

  if (valid) await session.deleteOne();
};

// Password reset, suspension: ends every session of the user
export const revokeAllUserSessions = (userObjectId) => Session.deleteMany({ user: userObjectId });