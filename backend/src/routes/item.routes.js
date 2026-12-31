// src/routes/item.routes.js
// Member routes: mounted at /api/items
// Admin routes:  mounted at /api/admin/items
import { Router } from "express";
import upload from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { authenticate, requireActive, requireRole, requireApproved } from "../middlewares/auth.middleware.js";
import { MAX_ITEM_IMAGES } from "../config/item-config.js";
import {
  itemIdParamValidator,
  createItemValidator,
  updateItemValidator,
  availabilityValidator,
  browseItemsValidator,
  myItemsValidator,
  adminListItemsValidator,
  rejectItemValidator,
} from "../validators/item.validator.js";
import {
  browseItems,
  getItem,
  getMyItems,
  createItem,
  updateItem,
  updateAvailability,
  deleteItem,
  adminListItems,
  adminGetItem,
  adminApproveItem,
  adminRejectItem,
} from "../controllers/item-controller.js";

const itemImages = upload.array("images", MAX_ITEM_IMAGES);

/* ---------------- Member routes: /api/items ---------------- */

export const itemRoutes = Router();

// Browsing needs a login; pending users can browse, only approved users can list items
itemRoutes.use(authenticate, requireActive, requireApproved);

itemRoutes.get("/", browseItemsValidator, validate, browseItems);

// Must come before "/:itemId"
itemRoutes.get("/mine", myItemsValidator, validate, getMyItems);

// upload runs before the validator so the multipart text fields are in req.body
itemRoutes.post("/", requireApproved, itemImages, createItemValidator, validate, createItem);

itemRoutes.get("/:itemId", itemIdParamValidator, validate, getItem);

itemRoutes.patch("/:itemId", requireApproved, itemImages, updateItemValidator, validate, updateItem);

itemRoutes.patch("/:itemId/availability", requireApproved, availabilityValidator, validate, updateAvailability);

itemRoutes.delete("/:itemId", itemIdParamValidator, validate, deleteItem);

/* ---------------- Admin routes: /api/admin/items ---------------- */

export const adminItemRoutes = Router();

// Applied once to every admin route below
adminItemRoutes.use(authenticate, requireActive, requireRole("ADMIN"));

adminItemRoutes.get("/", adminListItemsValidator, validate, adminListItems);
adminItemRoutes.get("/:itemId", itemIdParamValidator, validate, adminGetItem);
adminItemRoutes.patch("/:itemId/approve", itemIdParamValidator, validate, adminApproveItem);
adminItemRoutes.patch("/:itemId/reject", rejectItemValidator, validate, adminRejectItem);
