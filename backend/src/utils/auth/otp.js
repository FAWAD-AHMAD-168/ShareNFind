// src/utils/auth/otp.js
import bcrypt from "bcryptjs";
import { customAlphabet } from "nanoid";
import { AUTH } from "../../config/auth-config.js";

// 6-digit numeric code, e.g. "048213" (nanoid uses a secure random source)
export const generateOtp = customAlphabet("0123456789", 6);

export const hashOtp = (otp) => bcrypt.hash(String(otp), AUTH.BCRYPT_ROUNDS);

// bcrypt.compare is already safe against timing attacks
export const isOtpMatch = (otp, storedHash) => bcrypt.compare(String(otp), storedHash);