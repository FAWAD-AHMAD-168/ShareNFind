// src/validators/auth-validator.js
import { body } from "express-validator";
import { AFFILIATIONS } from "../models/user.model.js";

const UNIVERSITY_EMAIL = /^[^\s@]+@uog\.edu\.pk$/;

const emailRule = () =>
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .bail()
    .toLowerCase()
    .isEmail()
    .withMessage("Enter a valid email address")
    .bail()
    .matches(UNIVERSITY_EMAIL)
    .withMessage("Use your @uog.edu.pk university email");

// bcrypt only uses the first 72 bytes, so cap the length there
const newPasswordRule = (field) =>
  body(field)
    .isString()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be 8 to 72 characters")
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage("Password must contain at least one letter")
    .bail()
    .matches(/\d/)
    .withMessage("Password must contain at least one number");

const otpRule = () =>
  body("otp")
    .trim()
    .matches(/^\d{6}$/)
    .withMessage("Code must be exactly 6 digits");

export const registerValidator = [
  emailRule(),
  newPasswordRule("password"),
  body("affiliation")
    .trim()
    .toUpperCase()
    .isIn(AFFILIATIONS)
    .withMessage(`Affiliation must be one of: ${AFFILIATIONS.join(", ")}`),
];

export const verifyEmailValidator = [emailRule(), otpRule()];

// For resend-verification-otp and forgot-password
export const emailOnlyValidator = [emailRule()];

export const loginValidator = [emailRule(), body("password").isString().notEmpty().withMessage("Password is required")];

export const resetPasswordValidator = [emailRule(), otpRule(), newPasswordRule("newPassword")];
