import { matchedData } from "express-validator";
import asyncHandler from "../utils/http/async-handler.js";
import ApiResponse from "../utils/http/api-response.js";
import {
  listActiveCategories,
  listCategoriesForAdmin,
  getCategoryForAdmin,
  createCategory,
  updateCategory,
  setCategoryActive,
  deleteCategory,
} from "../services/category.service.js";


// What users see (create-item dropdown, browse filters)
const toPublicCategory = (category) => ({
  categoryId: category.categoryId,
  name: category.name,
  slug: category.slug,
  imageUrl: category.image?.url ?? null,
});

const toUserSummary = (user) =>
  user?.userId ? { userId: user.userId, fullName: user.profile?.fullName ?? null, email: user.email } : null;

// What admins see
const toAdminCategory = ({ category, itemCount }) => ({
  ...toPublicCategory(category),
  isActive: category.isActive,
  itemCount,
  createdBy: toUserSummary(category.createdBy),
  updatedBy: toUserSummary(category.updatedBy),
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

/* ---------------- Public ---------------- */

// GET /api/categories
export const getActiveCategories = asyncHandler(async (req, res) => {
  const categories = await listActiveCategories();
  res.status(200).json(new ApiResponse(200, { categories: categories.map(toPublicCategory) }, "Categories"));
});

/* ---------------- Admin ---------------- */

// GET /api/admin/categories?status=all|active|inactive&search=
export const adminListCategories = asyncHandler(async (req, res) => {
  const { status, search } = matchedData(req, { locations: ["query"] });
  const rows = await listCategoriesForAdmin({ status, search });

  res
    .status(200)
    .json(new ApiResponse(200, { categories: rows.map(toAdminCategory), total: rows.length }, "Categories"));
});

// GET /api/admin/categories/:categoryId
export const adminGetCategory = asyncHandler(async (req, res) => {
  const row = await getCategoryForAdmin(req.params.categoryId);
  res.status(200).json(new ApiResponse(200, { category: toAdminCategory(row) }, "Category"));
});

// POST /api/admin/categories   (multipart/form-data: name, image)
export const adminCreateCategory = asyncHandler(async (req, res) => {
  const { name } = matchedData(req, { locations: ["body"] });
  const row = await createCategory({ name, file: req.file }, req.user);

  res.status(201).json(new ApiResponse(201, { category: toAdminCategory(row) }, "Category created."));
});

// PATCH /api/admin/categories/:categoryId   (multipart/form-data: name and/or image)
export const adminUpdateCategory = asyncHandler(async (req, res) => {
  const { name } = matchedData(req, { locations: ["body"] });
  const row = await updateCategory(req.params.categoryId, { name, file: req.file }, req.user);

  res.status(200).json(new ApiResponse(200, { category: toAdminCategory(row) }, "Category updated."));
});

// PATCH /api/admin/categories/:categoryId/activate
export const adminActivateCategory = asyncHandler(async (req, res) => {
  const { alreadyInState, ...row } = await setCategoryActive(req.params.categoryId, true, req.user);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { category: toAdminCategory(row) },
        alreadyInState ? "Category is already active." : "Category activated.",
      ),
    );
});

// PATCH /api/admin/categories/:categoryId/deactivate
export const adminDeactivateCategory = asyncHandler(async (req, res) => {
  const { alreadyInState, ...row } = await setCategoryActive(req.params.categoryId, false, req.user);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { category: toAdminCategory(row) },
        alreadyInState ? "Category is already inactive." : "Category deactivated.",
      ),
    );
});

// DELETE /api/admin/categories/:categoryId
export const adminDeleteCategory = asyncHandler(async (req, res) => {
  await deleteCategory(req.params.categoryId);
  res.status(200).json(new ApiResponse(200, null, "Category deleted."));
});
