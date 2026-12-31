// src/services/item-service.js
import Item from "../models/item.model.js";
import Category from "../models/category.model.js";
import User from "../models/user.model.js";
import ApiError from "../utils/http/api-error.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "./cloudinary.service.js";
import { sendItemApprovedEmail, sendItemRejectedEmail } from "./email.service.js";
import { FEE_RULES, MAX_BORROW_DAYS, MAX_ITEM_IMAGES, ITEM_PAGE_SIZE } from "../config/item-config.js";

const ITEM_FOLDER = "items";

// Every query goes through this, so soft-deleted items never come back
const NOT_DELETED = { deletedAt: null };

const OWNER_FIELDS = "userId affiliation accountStatus profile.fullName profile.department profile.avatar";
const ADMIN_OWNER_FIELDS = `${OWNER_FIELDS} email identityStatus`;
const CATEGORY_FIELDS = "categoryId name slug isActive";
const REVIEWER_FIELDS = "userId email profile.fullName";

const ORDER_BY = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  fee_asc: { fee: 1, createdAt: -1 },
  fee_desc: { fee: -1, createdAt: -1 },
};

// Editing any of these on an approved item sends it back to admin review
const CONTENT_FIELDS = ["title", "description", "category", "images", "usageType", "borrowingType"];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const itemNotFound = () => new ApiError(404, "Item not found.", [{ code: "ITEM_NOT_FOUND" }]);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const paginate = (page = 1, limit = ITEM_PAGE_SIZE) => ({ page, limit, skip: (page - 1) * limit });

const pageInfo = ({ page, limit }, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

const toImage = (uploaded) => ({ url: uploaded.secure_url, publicId: uploaded.public_id });

const deleteUploads = (uploads) => {
  for (const u of uploads) if (u?.public_id) void deleteFromCloudinary(u.public_id);
};

// Uploads all images; if any fails, removes the ones that worked
const uploadImages = async (files) => {
  const results = await Promise.all(files.map((f) => uploadOnCloudinary(f.path, ITEM_FOLDER)));
  if (results.some((r) => !r)) {
    deleteUploads(results);
    throw new ApiError(502, "Image upload failed. Please try again.", [{ code: "UPLOAD_FAILED" }]);
  }
  return results;
};

const findActiveCategory = async (categoryId) => {
  const category = await Category.findOne({ categoryId, isActive: true });
  if (!category) {
    throw new ApiError(422, "Please choose an available category.", [
      { field: "categoryId", code: "CATEGORY_UNAVAILABLE" },
    ]);
  }
  return category;
};

// Checks fee and days for the final combination of usage type and borrowing type.
// Done before uploading images, so invalid data never wastes an upload.
const resolvePricing = ({ usageType, borrowingType, fee, maxBorrowDays }) => {
  const errors = [];
  const rule = FEE_RULES[usageType];
  const unitLabel = rule.unit === "PER_USE" ? "per use" : "per day";

  let finalFee = 0;
  if (borrowingType === "PAID") {
    if (!Number.isInteger(fee) || fee < rule.min || fee > rule.max) {
      errors.push({
        field: "fee",
        message: `Fee must be from ${rule.min} to ${rule.max} PKR ${unitLabel} for ${
          usageType === "CAMPUS_ONLY" ? "campus-only" : "anywhere"
        } items`,
      });
    } else {
      finalFee = fee;
    }
  }

  let finalDays;
  if (usageType === "ANYWHERE") {
    if (!Number.isInteger(maxBorrowDays) || maxBorrowDays < 1 || maxBorrowDays > MAX_BORROW_DAYS) {
      errors.push({
        field: "maxBorrowDays",
        message: `Maximum days must be from 1 to ${MAX_BORROW_DAYS} for items used anywhere`,
      });
    } else {
      finalDays = maxBorrowDays;
    }
  }

  if (errors.length) throw new ApiError(422, "Validation failed", errors);
  return { fee: finalFee, maxBorrowDays: finalDays };
};

// Loads an item the user owns (not deleted)
const findOwnItem = async (user, itemId) => {
  const item = await Item.findOne({ itemId, ...NOT_DELETED });
  if (!item) throw itemNotFound();
  if (!item.owner.equals(user._id)) {
    throw new ApiError(403, "You can only change your own items.", [{ code: "NOT_ITEM_OWNER" }]);
  }
  return item;
};

const loadWithRelations = (filter, { admin = false } = {}) => {
  let query = Item.findOne(filter)
    .populate("owner", admin ? ADMIN_OWNER_FIELDS : OWNER_FIELDS)
    .populate("category", CATEGORY_FIELDS);
  if (admin) query = query.populate("reviewedBy", REVIEWER_FIELDS);
  return query;
};

/* ------------------------------------------------------------------ */
/* Browse (any logged-in user)                                         */
/* ------------------------------------------------------------------ */

// Only items that are: not deleted, approved, switched on by the owner,
// in an active category, and owned by an active account.
const buildBrowseFilter = async () => {
  const [activeCategoryIds, inactiveOwnerIds] = await Promise.all([
    Category.find({ isActive: true }).distinct("_id"),
    User.find({ accountStatus: { $ne: "ACTIVE" } }).distinct("_id"),
  ]);

  return {
    ...NOT_DELETED,
    approvalStatus: "APPROVED",
    isAvailable: true,
    category: { $in: activeCategoryIds },
    owner: { $nin: inactiveOwnerIds },
  };
};

export const browseItems = async (filters = {}) => {
  const { keyword, category, usageType, borrowingType, minFee, maxFee, orderBy = "latest" } = filters;
  const paging = paginate(filters.page, filters.limit);

  const filter = await buildBrowseFilter();

  if (category && category !== "all") {
    const selected = await Category.findOne({ slug: category, isActive: true }).select("_id");
    // Unknown or inactive category: no results, not an error
    if (!selected) return { items: [], pagination: pageInfo(paging, 0) };
    filter.category = selected._id;
  }

  if (keyword) filter.title = { $regex: escapeRegex(keyword), $options: "i" };
  if (usageType && usageType !== "ALL") filter.usageType = usageType;
  if (borrowingType && borrowingType !== "ALL") filter.borrowingType = borrowingType;

  if (minFee !== undefined || maxFee !== undefined) {
    filter.fee = {};
    if (minFee !== undefined) filter.fee.$gte = minFee;
    if (maxFee !== undefined) filter.fee.$lte = maxFee;
  }

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort(ORDER_BY[orderBy] ?? ORDER_BY.latest)
      .skip(paging.skip)
      .limit(paging.limit)
      .populate("owner", OWNER_FIELDS)
      .populate("category", CATEGORY_FIELDS),
    Item.countDocuments(filter),
  ]);

  return { items, pagination: pageInfo(paging, total) };
};

// Item details. Owners always see their own items and admins see everything;
// everyone else only sees items that would appear in browse.
export const getVisibleItem = async (viewer, itemId) => {
  const isAdmin = viewer.role === "ADMIN";
  const item = await loadWithRelations({ itemId, ...NOT_DELETED }, { admin: isAdmin });
  if (!item) throw itemNotFound();

  const isOwner = item.owner?._id?.equals(viewer._id) ?? false;
  if (isOwner || isAdmin) return { item, isOwner };

  const visible =
    item.approvalStatus === "APPROVED" &&
    item.isAvailable &&
    item.category?.isActive &&
    item.owner?.accountStatus === "ACTIVE";

  if (!visible) throw itemNotFound();
  return { item, isOwner };
};

/* ------------------------------------------------------------------ */
/* Owner                                                               */
/* ------------------------------------------------------------------ */

export const listMyItems = async (user, { status, page, limit } = {}) => {
  const paging = paginate(page, limit);
  const filter = { owner: user._id, ...NOT_DELETED };
  if (status && status !== "ALL") filter.approvalStatus = status;

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort({ createdAt: -1 })
      .skip(paging.skip)
      .limit(paging.limit)
      .populate("owner", OWNER_FIELDS)
      .populate("category", CATEGORY_FIELDS),
    Item.countDocuments(filter),
  ]);

  return { items, pagination: pageInfo(paging, total) };
};

export const createItem = async (owner, data, files = []) => {
  if (files.length === 0) {
    throw new ApiError(422, "Please add at least one image.", [{ field: "images", code: "FILE_REQUIRED" }]);
  }

  const category = await findActiveCategory(data.categoryId);
  const pricing = resolvePricing(data);
  const uploaded = await uploadImages(files);

  try {
    const item = await Item.create({
      owner: owner._id,
      category: category._id,
      title: data.title,
      description: data.description,
      images: uploaded.map(toImage),
      usageType: data.usageType,
      borrowingType: data.borrowingType,
      ...pricing,
    });
    return loadWithRelations({ _id: item._id });
  } catch (err) {
    deleteUploads(uploaded);
    throw err;
  }
};

export const updateItem = async (user, itemId, data, files = []) => {
  const removeUrls = data.removeImages ?? [];
  const textFields = ["title", "description", "categoryId", "usageType", "borrowingType", "fee", "maxBorrowDays"];
  const hasAnyField = textFields.some((f) => data[f] !== undefined);

  if (!hasAnyField && removeUrls.length === 0 && files.length === 0) {
    throw new ApiError(400, "Nothing to update.", [{ code: "NO_FIELDS" }]);
  }

  const item = await findOwnItem(user, itemId);
  const changed = new Set();

  for (const field of ["title", "description", "usageType", "borrowingType"]) {
    if (data[field] !== undefined && data[field] !== item[field]) {
      item[field] = data[field];
      changed.add(field);
    }
  }

  if (data.categoryId !== undefined) {
    const current = await Category.findById(item.category).select("categoryId");
    if (current?.categoryId !== data.categoryId) {
      const category = await findActiveCategory(data.categoryId);
      item.category = category._id;
      changed.add("category");
    }
  }

  // Fee and days are checked against the final usage/borrowing type
  const pricing = resolvePricing({
    usageType: item.usageType,
    borrowingType: item.borrowingType,
    fee: data.fee !== undefined ? data.fee : item.fee,
    maxBorrowDays: data.maxBorrowDays !== undefined ? data.maxBorrowDays : item.maxBorrowDays,
  });
  if (pricing.fee !== item.fee) changed.add("fee");
  if (pricing.maxBorrowDays !== item.maxBorrowDays) changed.add("maxBorrowDays");
  item.fee = pricing.fee;
  item.maxBorrowDays = pricing.maxBorrowDays;

  // Images: keep the ones not removed, then add the new ones at the end
  const unknown = removeUrls.filter((url) => !item.images.some((img) => img.url === url));
  if (unknown.length) {
    throw new ApiError(
      422,
      "Some images to remove don't belong to this item.",
      unknown.map(() => ({ field: "removeImages", code: "IMAGE_NOT_FOUND" })),
    );
  }

  const kept = item.images.filter((img) => !removeUrls.includes(img.url));
  const removed = item.images.filter((img) => removeUrls.includes(img.url));
  const finalCount = kept.length + files.length;

  if (finalCount < 1) {
    throw new ApiError(422, "An item needs at least one image.", [{ field: "images", code: "IMAGE_REQUIRED" }]);
  }
  if (finalCount > MAX_ITEM_IMAGES) {
    throw new ApiError(422, `An item can have at most ${MAX_ITEM_IMAGES} images. Remove some before adding more.`, [
      { field: "images", code: "TOO_MANY_IMAGES" },
    ]);
  }

  let uploaded = [];
  if (files.length) uploaded = await uploadImages(files);
  if (removed.length || uploaded.length) {
    item.images = [...kept, ...uploaded.map(toImage)];
    changed.add("images");
  }

  // Back to admin review: any edit of a rejected item (resubmission),
  // or a content change on an approved item
  const contentChanged = CONTENT_FIELDS.some((f) => changed.has(f));
  const sentForReview =
    (item.approvalStatus === "REJECTED" && changed.size > 0) || (item.approvalStatus === "APPROVED" && contentChanged);

  if (sentForReview) {
    item.approvalStatus = "PENDING";
    item.rejectionReason = undefined;
    item.reviewedBy = undefined;
    item.reviewedAt = undefined;
  }

  try {
    await item.save();
  } catch (err) {
    deleteUploads(uploaded);
    throw err; // includes VersionError if the admin reviewed it at the same moment
  }

  for (const img of removed) void deleteFromCloudinary(img.publicId);

  return { item: await loadWithRelations({ _id: item._id }), sentForReview, changed: changed.size > 0 };
};

// The owner's on/off switch. Never sends the item back to review.
export const setAvailability = async (user, itemId, isAvailable) => {
  const item = await findOwnItem(user, itemId);
  const alreadyInState = item.isAvailable === isAvailable;

  if (!alreadyInState) {
    item.isAvailable = isAvailable;
    await item.save();
  }
  return { item: await loadWithRelations({ _id: item._id }), alreadyInState };
};

// Soft delete: hidden everywhere, but kept so borrowing history stays valid.
// Images are kept for the same reason.
export const deleteItem = async (user, itemId) => {
  const item = await findOwnItem(user, itemId);
  item.deletedAt = new Date();
  item.isAvailable = false;
  await item.save();
};

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export const listItemsForAdmin = async ({ status = "PENDING", keyword, page, limit } = {}) => {
  const paging = paginate(page, limit);
  const filter = { ...NOT_DELETED };
  if (status !== "ALL") filter.approvalStatus = status;
  if (keyword) filter.title = { $regex: escapeRegex(keyword), $options: "i" };

  // Pending: oldest first (a queue). Others: most recently updated first.
  const sort = status === "PENDING" ? { createdAt: 1 } : { updatedAt: -1 };

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort(sort)
      .skip(paging.skip)
      .limit(paging.limit)
      .populate("owner", ADMIN_OWNER_FIELDS)
      .populate("category", CATEGORY_FIELDS)
      .populate("reviewedBy", REVIEWER_FIELDS),
    Item.countDocuments(filter),
  ]);

  return { items, pagination: pageInfo(paging, total) };
};

export const getItemForAdmin = async (itemId) => {
  const item = await loadWithRelations({ itemId, ...NOT_DELETED }, { admin: true });
  if (!item) throw itemNotFound();
  return item;
};

// Uses save() (not findOneAndUpdate) so optimistic concurrency applies:
// if the owner edits the item at the same moment, this throws a VersionError (409).
const reviewItem = async (itemId, admin, { status, reason }) => {
  const item = await Item.findOne({ itemId, ...NOT_DELETED });
  if (!item) throw itemNotFound();

  if (item.approvalStatus !== "PENDING") {
    throw new ApiError(409, "This item has already been reviewed.", [{ code: "ALREADY_REVIEWED" }]);
  }

  item.approvalStatus = status;
  item.reviewedBy = admin._id;
  item.reviewedAt = new Date();
  item.rejectionReason = status === "REJECTED" ? reason : undefined;
  await item.save();

  // Notification emails never fail the admin's action
  const owner = await User.findById(item.owner).select("email profile.fullName");
  if (owner) {
    const args = { to: owner.email, fullName: owner.profile?.fullName, itemTitle: item.title };
    if (status === "APPROVED") void sendItemApprovedEmail(args);
    else void sendItemRejectedEmail({ ...args, reason });
  }

  return getItemForAdmin(itemId);
};

export const approveItem = (itemId, admin) => reviewItem(itemId, admin, { status: "APPROVED" });

export const rejectItem = (itemId, admin, reason) => reviewItem(itemId, admin, { status: "REJECTED", reason });
