// src/services/otp-service.js
import Otp from "../models/otp.model.js";
import ApiError from "../utils/api-error.js";
import logger from "../config/logger.js";
import { AUTH } from "../config/auth-config.js";
import { generateOtp, hashOtp, isOtpMatch } from "../utils/otp.js";
import { sendOtpEmail } from "./email-service.js";

const isProd = () => process.env.NODE_ENV === "production";

// Creates a new OTP (replacing any old one) and emails it.
export const issueOtp = async (user, purpose) => {
  const existing = await Otp.findOne({ user: user._id, purpose });

  if (existing) {
    const elapsed = Date.now() - existing.createdAt.getTime();
    if (elapsed < AUTH.OTP_RESEND_COOLDOWN_MS) {
      const wait = Math.ceil((AUTH.OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw new ApiError(429, `Please wait ${wait} seconds before requesting a new code`, [
        { code: "OTP_COOLDOWN", retryAfterSeconds: wait },
      ]);
    }
    await existing.deleteOne();
  }

  const otp = generateOtp();
  const record = await Otp.create({
    user: user._id,
    purpose,
    otpHash: await hashOtp(otp), // bcrypt is async
    expiresAt: new Date(Date.now() + AUTH.OTP_TTL_MS),
  });

  // Development only: lets you test without a verified email domain
  if (!isProd()) {
    logger.info({ email: user.email, purpose, otp }, "[dev] OTP generated");
  }

  try {
    await sendOtpEmail({
      to: user.email,
      otp,
      purpose,
      expiresInMinutes: AUTH.OTP_TTL_MS / 60000,
    });
  } catch (err) {
    if (!isProd()) {
      logger.warn({ err, email: user.email }, "[dev] Email not sent. Use the OTP logged above.");
      return;
    }
    await record.deleteOne();
    throw new ApiError(502, "We could not send the email. Please try again shortly.", [
      { code: "EMAIL_SEND_FAILED" },
    ]);
  }
};

// Checks the code. On success the OTP is deleted so it cannot be used twice.
export const consumeOtp = async (user, purpose, otp) => {
  const record = await Otp.findOne({ user: user._id, purpose });

  // The TTL index deletes expired codes only about once a minute, so check expiry here too
  if (!record || record.expiresAt.getTime() <= Date.now()) {
    if (record) await record.deleteOne();
    throw new ApiError(400, "This code has expired. Please request a new one.", [
      { code: "OTP_EXPIRED" },
    ]);
  }

  if (record.attempts >= AUTH.OTP_MAX_ATTEMPTS) {
    await record.deleteOne();
    throw new ApiError(429, "Too many incorrect attempts. Please request a new code.", [
      { code: "OTP_LOCKED" },
    ]);
  }

  const isMatch = await isOtpMatch(otp, record.otpHash); // bcrypt is async

  if (!isMatch) {
    await Otp.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    const attemptsLeft = AUTH.OTP_MAX_ATTEMPTS - (record.attempts + 1);

    if (attemptsLeft <= 0) {
      await Otp.deleteOne({ _id: record._id });
      throw new ApiError(429, "Too many incorrect attempts. Please request a new code.", [
        { code: "OTP_LOCKED" },
      ]);
    }
    throw new ApiError(400, `Incorrect code. ${attemptsLeft} attempt(s) left.`, [
      { code: "OTP_INVALID", attemptsLeft },
    ]);
  }

  const deleted = await Otp.findOneAndDelete({ _id: record._id });
  if (!deleted) {
    throw new ApiError(400, "This code has already been used. Please request a new one.", [
      { code: "OTP_EXPIRED" },
    ]);
  }
};