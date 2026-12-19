import { Router } from "express";
import upload from "../middlewares/upload.js";
import { authenticate, requireActive } from "../middlewares/auth-middleware.js";
import { submitMyVerification, getMyVerification } from "../controllers/verification-controller.js";

const router = Router();

router.use(authenticate, requireActive);

router.post(
  "/",
  upload.fields([
    { name: "documentFront", maxCount: 1 },
    { name: "documentBack", maxCount: 1 },
  ]),
  submitMyVerification,
);

router.get("/me", getMyVerification);

export default router;
