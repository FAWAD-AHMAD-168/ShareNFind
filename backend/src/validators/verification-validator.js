import { body, param, query } from "express-validator";
import { REQUEST_STATUSES } from "../models/verificationRequest.model.js";

export const requestIdParamValidator = [
  param("requestId")
    .matches(/^[0-9A-Za-z]{12}$/)
    .withMessage("Invalid request ID"),
];

export const listRequestsValidator = [
  query("status")
    .optional()
    .trim()
    .toUpperCase()
    .isIn([...REQUEST_STATUSES, "ALL"])
    .withMessage(`Status must be one of: ${[...REQUEST_STATUSES, "ALL"].join(", ")}`),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be 1 or more").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be from 1 to 50")
    .toInt(),
];

export const rejectRequestValidator = [
  ...requestIdParamValidator,
  body("reason")
    .isString()
    .withMessage("A rejection reason is required")
    .bail()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage("Reason must be 5 to 500 characters"),
];
