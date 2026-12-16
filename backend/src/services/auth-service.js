// src/services/auth-service.js
// Business logic only. No req/res here: controllers pass plain values in.
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import ApiError from "../utils/api-error.js";
import { AUTH } from "../config/auth-config.js";
import { issueOtp, consumeOtp } from "./otp-service.js";
import { createSession, revokeAllUserSessions } from "./session-service.js";

const hashPassword = (plain) => bcrypt.hash(plain, AUTH.BCRYPT_ROUNDS);

export const registerUser = async ({ email, password, affiliation }) => {
  const existing = await User.findOne({ email });

  if (existing?.emailVerified) {
    throw new ApiError(409, "An account with this email already exists.", [
      { code: "EMAIL_TAKEN" },
    ]);
  }

  let user;
  if (existing) {
    // Registered before but never verified: update details and send a fresh code
    existing.password = await hashPassword(password);
    existing.affiliation = affiliation;
    user = await existing.save();
  } else {
    user = await User.create({
      email,
      password: await hashPassword(password),
      affiliation,
    });
  }

  await issueOtp(user, "EMAIL_VERIFICATION");
  return user;
};

// Verifies the email and logs the user in, so they can continue onboarding
export const verifyEmail = async ({ email, otp }, meta) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(400, "This code has expired. Please request a new one.", [
      { code: "OTP_EXPIRED" },
    ]);
  }
  if (user.emailVerified) {
    throw new ApiError(409, "Email is already verified. Please log in.", [
      { code: "EMAIL_ALREADY_VERIFIED" },
    ]);
  }

  await consumeOtp(user, "EMAIL_VERIFICATION", otp);

  user.emailVerified = true;
  user.emailVerifiedAt = new Date();
  user.lastLoginAt = new Date();
  await user.save();

  const { accessToken, refreshToken } = await createSession(user, meta);
  return { user, accessToken, refreshToken };
};

// Always succeeds from the caller's point of view, so it does not reveal which emails exist
export const resendVerificationOtp = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user || user.emailVerified) return;
  await issueOtp(user, "EMAIL_VERIFICATION");
};

export const loginUser = async ({ email, password }, meta) => {
  const user = await User.findOne({ email }).select("+password");
  const passwordOk = user ? await bcrypt.compare(password, user.password) : false;

  if (!passwordOk) {
    throw new ApiError(401, "Invalid email or password.", [{ code: "INVALID_CREDENTIALS" }]);
  }
  if (!user.emailVerified) {
    throw new ApiError(403, "Please verify your email before logging in.", [
      { code: "EMAIL_NOT_VERIFIED" },
    ]);
  }
  if (user.accountStatus !== "ACTIVE") {
    throw new ApiError(403, `Your account is ${user.accountStatus.toLowerCase()}.`, [
      { code: "ACCOUNT_INACTIVE", accountStatus: user.accountStatus },
    ]);
  }

  // Pending/rejected users still get a session: they have restricted access, not none
  const { accessToken, refreshToken } = await createSession(user, meta);
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });

  return { user, accessToken, refreshToken };
};

// Always succeeds from the caller's point of view, so it does not reveal which emails exist
export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user || !user.emailVerified || user.accountStatus !== "ACTIVE") return;
  await issueOtp(user, "PASSWORD_RESET");
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(400, "This code has expired. Please request a new one.", [
      { code: "OTP_EXPIRED" },
    ]);
  }

  await consumeOtp(user, "PASSWORD_RESET", otp);

  user.password = await hashPassword(newPassword);
  user.passwordChangedAt = new Date();
  await user.save();

  // Log out every device
  await revokeAllUserSessions(user._id);
};
