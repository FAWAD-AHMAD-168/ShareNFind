import { Router } from "express";
import upload from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { authenticate, requireActive, requireRole } from "../middlewares/auth.middleware.js";
import {
  categoryIdParamValidator,
  createCategoryValidator,
  updateCategoryValidator,
  listCategoriesValidator,
} from "../validators/category.validator.js";
import {
  getActiveCategories,
  adminListCategories,
  adminGetCategory,
  adminCreateCategory,
  adminUpdateCategory,
  adminActivateCategory,
  adminDeactivateCategory,
  adminDeleteCategory,
} from "../controllers/category.controller.js";

/* ---------------- Public routes: /api/categories ---------------- */

export const categoryRoutes = Router();

// No login needed: category names and images are not private,
// and the browse page can show them before sign-in
categoryRoutes.get("/", getActiveCategories);

/* ---------------- Admin routes: /api/admin/categories ---------------- */

export const adminCategoryRoutes = Router();

// Applied once to every admin route below
adminCategoryRoutes.use(authenticate, requireActive, requireRole("ADMIN"));

adminCategoryRoutes.get("/", listCategoriesValidator, validate, adminListCategories);

// upload.single runs first so the text fields of the multipart body reach the validator
adminCategoryRoutes.post("/", upload.single("image"), createCategoryValidator, validate, adminCreateCategory);

adminCategoryRoutes.get("/:categoryId", categoryIdParamValidator, validate, adminGetCategory);

adminCategoryRoutes.patch(
  "/:categoryId",
  upload.single("image"),
  updateCategoryValidator,
  validate,
  adminUpdateCategory,
);

adminCategoryRoutes.patch("/:categoryId/activate", categoryIdParamValidator, validate, adminActivateCategory);

adminCategoryRoutes.patch("/:categoryId/deactivate", categoryIdParamValidator, validate, adminDeactivateCategory);

adminCategoryRoutes.delete("/:categoryId", categoryIdParamValidator, validate, adminDeleteCategory);
