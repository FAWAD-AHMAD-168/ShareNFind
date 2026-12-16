import { Router } from "express";
import {
  register,
  verifyEmail,
  resendVerificationOtp,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
} from "../controllers/auth-controller.js";
import {
  registerValidator,
  verifyEmailValidator,
  emailOnlyValidator,
  loginValidator,
  resetPasswordValidator,
} from "../validators/auth-validator.js";
import { validate } from "../middlewares/validate.js";
import { authenticate } from "../middlewares/auth-middleware.js";

const router = Router();

router.post("/register", registerValidator, validate, register);
router.post("/verify-email", verifyEmailValidator, validate, verifyEmail);
router.post("/resend-verification-otp", emailOnlyValidator, validate, resendVerificationOtp);

router.post("/login", loginValidator, validate, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.post("/forgot-password", emailOnlyValidator, validate, forgotPassword);
router.post("/reset-password", resetPasswordValidator, validate, resetPassword);

// Pending and rejected users can call this too, so the frontend can show their verification status
router.get("/me", authenticate, getMe);

export default router;
