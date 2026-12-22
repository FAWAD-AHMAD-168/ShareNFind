import { body, param, query } from "express-validator";
import slugify from "../utils/format/slugify.js";

const CATEGORY_NAME = /^[A-Za-z0-9 &\-'(),./]+$/;

const nameRule = () =>
  body("name")
    .isString()
    .withMessage("Category name is required")
    .bail()
    .trim()
    .customSanitizer((value) => value.replace(/\s+/g, " ")) // "Lab    Equipment" -> "Lab Equipment"
    .isLength({ min: 2, max: 50 })
    .withMessage("Category name must be 2 to 50 characters")
    .bail()
    .matches(CATEGORY_NAME)
    .withMessage("Category name can only contain letters, numbers, spaces and & - ' ( ) , . /")
    .bail()
    .custom((value) => slugify(value).length > 0)
    .withMessage("Category name must contain at least one letter or number");

export const categoryIdParamValidator = [
  param("categoryId")
    .matches(/^[0-9A-Za-z]{12}$/)
    .withMessage("Invalid category ID"),
];

export const createCategoryValidator = [nameRule()];

// Name is optional on update; the image is checked in the service
export const updateCategoryValidator = [...categoryIdParamValidator, nameRule().optional()];

export const listCategoriesValidator = [
  query("status")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(["active", "inactive", "all"])
    .withMessage("Status must be one of: active, inactive, all"),
  query("search").optional().isString().trim().isLength({ max: 50 }).withMessage("Search can be at most 50 characters"),
];
