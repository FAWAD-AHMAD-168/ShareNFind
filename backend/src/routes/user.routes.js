import { Router } from "express";
import upload from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { authenticate, requireActive } from "../middlewares/auth-middleware.js";
import { updateProfileValidator } from "../validators/user-validator.js";
import {
  getMyProfile,
  updateMyProfile,
  updateMyAvatar,
  removeMyAvatar,
} from "../controllers/user-controller.js";

const router = Router();

// Pending and rejected users can use all of these (they need them to get approved)
router.use(authenticate, requireActive);

router.get("/me", getMyProfile);
router.patch("/me/profile", updateProfileValidator, validate, updateMyProfile);
router.patch("/me/avatar", upload.single("avatar"), updateMyAvatar);
router.delete("/me/avatar", removeMyAvatar);

export default router;
