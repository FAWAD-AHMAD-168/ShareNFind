import { Router } from "express";
import upload from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { authenticate, requireActive, requireRole } from "../middlewares/auth.middleware.js";
import {
  listRequestsValidator,
  requestIdParamValidator,
  rejectRequestValidator,
} from "../validators/verification.validator.js";
import {
  submitMyVerification,
  getMyVerification,
  listVerificationRequests,
  getVerificationRequest,
  approveVerificationRequest,
  rejectVerificationRequest,
} from "../controllers/verification.controller.js";

/* ---------------- User routes ---------------- */

export const verificationRoutes = Router();

verificationRoutes.use(authenticate, requireActive);

verificationRoutes.post(
  "/",
  upload.fields([
    { name: "documentFront", maxCount: 1 },
    { name: "documentBack", maxCount: 1 },
  ]),
  submitMyVerification,
);

verificationRoutes.get("/me", getMyVerification);

/* ---------------- Admin routes  ---------------- */

export const adminVerificationRoutes = Router();

// Applied once to every admin route below
adminVerificationRoutes.use(authenticate, requireActive, requireRole("ADMIN"));

adminVerificationRoutes.get("/", listRequestsValidator, validate, listVerificationRequests);

adminVerificationRoutes.get("/:requestId", requestIdParamValidator, validate, getVerificationRequest);

adminVerificationRoutes.patch("/:requestId/approve", requestIdParamValidator, validate, approveVerificationRequest);

adminVerificationRoutes.patch("/:requestId/reject", rejectRequestValidator, validate, rejectVerificationRequest);
