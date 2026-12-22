// src/utils/auth/token.js
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { AUTH } from "../../config/auth-config.js";

const getAccessSecret = () => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET is not set in .env");
  return secret;
};

// sub = user.userId (nanoid), sid = session.sessionId (nanoid). No ObjectIds in the token.
export const signAccessToken = ({ userId, sessionId, role }) =>
  jwt.sign({ sid: sessionId, role }, getAccessSecret(), {
    subject: userId,
    expiresIn: AUTH.ACCESS_TOKEN_TTL,
    algorithm: "HS256",
  });

export const verifyAccessToken = (token) => jwt.verify(token, getAccessSecret(), { algorithms: ["HS256"] });

/* ---------- Refresh token: "<sessionId>.<secret>" ---------- */

// The secret part is random; only its bcrypt hash is stored in the Session document
export const generateRefreshSecret = () => nanoid(64);

export const hashRefreshSecret = (secret) => bcrypt.hash(secret, AUTH.BCRYPT_ROUNDS);

export const isRefreshSecretMatch = (secret, storedHash) =>
  storedHash ? bcrypt.compare(secret, storedHash) : Promise.resolve(false);

// sessionId and nanoid secrets never contain ".", so it is a safe separator
export const buildRefreshToken = (sessionId, secret) => `${sessionId}.${secret}`;

export const parseRefreshToken = (token) => {
  if (typeof token !== "string") return null;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;
  return { sessionId: token.slice(0, dot), secret: token.slice(dot + 1) };
};
