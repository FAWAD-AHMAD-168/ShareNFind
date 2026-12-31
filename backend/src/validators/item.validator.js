// src/validators/item-validator.js
// Create and update are multipart/form-data (they carry images), so every value arrives
// as text and these rules run after upload.array("images") has parsed the body.
import { body, param, query } from "express-validator";
import {
  USAGE_TYPES,
  BORROWING_TYPES,
  APPROVAL_STATUSES,
  MAX_BORROW_DAYS,
  MAX_ITEM_IMAGES,
  ITEM_ORDER_BY,
  ITEM_MAX_PAGE_SIZE,
} from "../config/item-config.js";

const ID_12 = /^[0-9A-Za-z]{12}$/;
const SLUG = /^[a-z0-9-]+$/;

/* ---------------- Shared pieces ---------------- */

export const itemIdParamValidator = [param("itemId").matches(ID_12).withMessage("Invalid item ID")];

const pageRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be 1 or more").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: ITEM_MAX_PAGE_SIZE })
    .withMessage(`Limit must be from 1 to ${ITEM_MAX_PAGE_SIZE}`)
    .toInt(),
];

const enumQuery = (field, values, label) =>
  query(field)
    .optional()
    .trim()
    .toUpperCase()
    .isIn([...values, "ALL"])
    .withMessage(`${label} must be one of: ${[...values, "ALL"].join(", ")}`);

/* ---------------- Item fields (create / update) ---------------- */

const titleRule = () =>
  body("title")
    .isString()
    .withMessage("Title is required")
    .bail()
    .trim()
    .customSanitizer((v) => v.replace(/\s+/g, " "))
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be 3 to 100 characters");

const descriptionRule = () =>
  body("description")
    .isString()
    .withMessage("Description is required")
    .bail()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Description must be 10 to 1000 characters");

const categoryRule = () =>
  body("categoryId")
    .isString()
    .withMessage("Category is required")
    .bail()
    .trim()
    .matches(ID_12)
    .withMessage("Invalid category ID");

const enumBody = (field, values, label) =>
  body(field)
    .isString()
    .withMessage(`${label} is required`)
    .bail()
    .trim()
    .toUpperCase()
    .isIn(values)
    .withMessage(`${label} must be one of: ${values.join(", ")}`);

// Empty values are ignored: a free item doesn't need a fee, a campus item doesn't need days.
// Whether they are required is decided in the service, because it depends on other fields.
const feeRule = () =>
  body("fee").optional({ values: "falsy" }).isInt({ min: 0 }).withMessage("Fee must be a whole number of PKR").toInt();

const maxDaysRule = () =>
  body("maxBorrowDays")
    .optional({ values: "falsy" })
    .isInt({ min: 1, max: MAX_BORROW_DAYS })
    .withMessage(`Maximum days must be from 1 to ${MAX_BORROW_DAYS}`)
    .toInt();

export const createItemValidator = [
  titleRule(),
  descriptionRule(),
  categoryRule(),
  enumBody("usageType", USAGE_TYPES, "Usage type"),
  enumBody("borrowingType", BORROWING_TYPES, "Borrowing type"),
  feeRule(),
  maxDaysRule(),
];

export const updateItemValidator = [
  ...itemIdParamValidator,
  titleRule().optional(),
  descriptionRule().optional(),
  categoryRule().optional(),
  enumBody("usageType", USAGE_TYPES, "Usage type").optional(),
  enumBody("borrowingType", BORROWING_TYPES, "Borrowing type").optional(),
  feeRule(),
  maxDaysRule(),
  // URLs of existing images to remove. In form-data, repeat the key once per image.
  body("removeImages")
    .optional()
    .customSanitizer((v) => (Array.isArray(v) ? v : [v]))
    .isArray({ max: MAX_ITEM_IMAGES })
    .withMessage(`You can remove at most ${MAX_ITEM_IMAGES} images`)
    .bail()
    .custom((urls) => urls.every((u) => typeof u === "string" && u.length > 0 && u.length <= 500))
    .withMessage("removeImages must contain image URLs"),
];

export const availabilityValidator = [
  ...itemIdParamValidator,
  body("isAvailable").isBoolean().withMessage("isAvailable must be true or false").toBoolean(true),
];

/* ---------------- Browse / lists ---------------- */

export const browseItemsValidator = [
  query("keyword")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Search can be at most 50 characters"),
  query("category")
    .optional()
    .trim()
    .toLowerCase()
    .isLength({ max: 60 })
    .withMessage("Invalid category")
    .bail()
    .matches(SLUG)
    .withMessage("Invalid category"),
  enumQuery("usageType", USAGE_TYPES, "Usage type"),
  enumQuery("borrowingType", BORROWING_TYPES, "Borrowing type"),
  query("minFee")
    .optional()
    .isInt({ min: 0, max: 100000 })
    .withMessage("Minimum fee must be a whole number, 0 or more")
    .toInt(),
  query("maxFee")
    .optional()
    .isInt({ min: 0, max: 100000 })
    .withMessage("Maximum fee must be a whole number, 0 or more")
    .bail()
    .toInt()
    .custom((max, { req }) => {
      const min = Number(req.query.minFee);
      return Number.isNaN(min) || max >= min;
    })
    .withMessage("Maximum fee can't be less than minimum fee"),
  query("orderBy")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(ITEM_ORDER_BY)
    .withMessage(`Order must be one of: ${ITEM_ORDER_BY.join(", ")}`),
  ...pageRules,
];

export const myItemsValidator = [enumQuery("status", APPROVAL_STATUSES, "Status"), ...pageRules];

export const adminListItemsValidator = [
  enumQuery("status", APPROVAL_STATUSES, "Status"),
  query("keyword")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Search can be at most 50 characters"),
  ...pageRules,
];

export const rejectItemValidator = [
  ...itemIdParamValidator,
  body("reason")
    .isString()
    .withMessage("A rejection reason is required")
    .bail()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage("Reason must be 5 to 500 characters"),
];
