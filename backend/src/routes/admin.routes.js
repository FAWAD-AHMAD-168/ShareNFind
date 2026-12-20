import { Router } from "express";
import { validate } from "../middlewares/validate.js";
import { authenticate, requireActive, requireRole } from "../middlewares/auth-middleware.js";
import {
  listRequestsValidator,
  requestIdParamValidator,
  rejectRequestValidator,
} from "../validators/verification-validator.js";
import {
  listVerificationRequests,
  getVerificationRequest,
  approveVerificationRequest,
  rejectVerificationRequest,
} from "../controllers/verification-controller.js";

const router = Router();

router.use(authenticate, requireActive, requireRole("ADMIN"));

// Identity verification
router.get("/verifications", listRequestsValidator, validate, listVerificationRequests);
router.get("/verifications/:requestId", requestIdParamValidator, validate, getVerificationRequest);
router.patch(
  "/verifications/:requestId/approve",
  requestIdParamValidator,
  validate,
  approveVerificationRequest,
);
router.patch(
  "/verifications/:requestId/reject",
  rejectRequestValidator,
  validate,
  rejectVerificationRequest,
);

export default router;
