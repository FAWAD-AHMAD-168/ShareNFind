import { matchedData } from "express-validator";
import asyncHandler from "../utils/http/async-handler.js";
import ApiResponse from "../utils/http/api-response.js";
import { toOwnerSummary } from "../utils/format/serializers.js";
import { FEE_RULES } from "../config/item-config.js";
import {
  browseItems as browseItemsService,
  getVisibleItem,
  listMyItems,
  createItem as createItemService,
  updateItem as updateItemService,
  setAvailability,
  deleteItem as deleteItemService,
  listItemsForAdmin,
  getItemForAdmin,
  approveItem,
  rejectItem,
} from "../services/item.service.js";

/* ---------------- Response shapes ---------------- */

const toCategorySummary = (category, { withStatus = false } = {}) =>
  category?.categoryId
    ? {
        categoryId: category.categoryId,
        name: category.name,
        slug: category.slug,
        ...(withStatus ? { isActive: category.isActive } : {}),
      }
    : null;

const toPricing = (item) => ({
  usageType: item.usageType,
  borrowingType: item.borrowingType,
  fee: item.fee,
  feeUnit: item.borrowingType === "PAID" ? (FEE_RULES[item.usageType]?.unit ?? null) : null,
  maxBorrowDays: item.maxBorrowDays ?? null,
});

const isMine = (item, viewer) => Boolean(viewer && item.owner?._id?.equals(viewer._id));

// Browse cards
const toItemCard = (item, viewer) => ({
  itemId: item.itemId,
  title: item.title,
  coverImageUrl: item.images?.[0]?.url ?? null,
  category: toCategorySummary(item.category),
  ...toPricing(item),
  owner: item.owner?.userId ? toOwnerSummary(item.owner) : null,
  isMine: isMine(item, viewer),
  createdAt: item.createdAt,
});

// Status fields only the owner and admins see
const toManagementFields = (item) => ({
  approvalStatus: item.approvalStatus,
  rejectionReason: item.rejectionReason ?? null,
  isAvailable: item.isAvailable,
  reviewedAt: item.reviewedAt ?? null,
  updatedAt: item.updatedAt,
});

// Detail page
const toItemDetail = (item, viewer, { manage = false } = {}) => ({
  ...toItemCard(item, viewer),
  description: item.description,
  images: (item.images ?? []).map((img) => img.url),
  category: toCategorySummary(item.category, { withStatus: manage }),
  ...(manage ? toManagementFields(item) : {}),
});

const toUserSummary = (user) =>
  user?.userId ? { userId: user.userId, fullName: user.profile?.fullName ?? null, email: user.email } : null;

// Admin views
const toAdminItem = (item) => ({
  ...toItemDetail(item, null, { manage: true }),
  owner: item.owner?.userId
    ? {
        ...toOwnerSummary(item.owner),
        email: item.owner.email,
        accountStatus: item.owner.accountStatus,
        identityStatus: item.owner.identityStatus,
      }
    : null,
  reviewedBy: toUserSummary(item.reviewedBy),
});

/* ---------------- Browse (any logged-in user) ---------------- */

// GET /api/items?keyword=&category=&usageType=&borrowingType=&minFee=&maxFee=&orderBy=&page=&limit=
export const browseItems = asyncHandler(async (req, res) => {
  const filters = matchedData(req, { locations: ["query"] });
  const { items, pagination } = await browseItemsService(filters);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        items: items.map((item) => toItemCard(item, req.user)),
        pagination,
        filters: {
          keyword: filters.keyword ?? "",
          category: filters.category ?? "all",
          usageType: filters.usageType ?? "ALL",
          borrowingType: filters.borrowingType ?? "ALL",
          minFee: filters.minFee ?? null,
          maxFee: filters.maxFee ?? null,
          orderBy: filters.orderBy ?? "latest",
        },
      },
      `${pagination.total} item(s) found`,
    ),
  );
});

// GET /api/items/:itemId
export const getItem = asyncHandler(async (req, res) => {
  const { item, isOwner } = await getVisibleItem(req.user, req.params.itemId);
  const manage = isOwner || req.user.role === "ADMIN";

  res.status(200).json(new ApiResponse(200, { item: toItemDetail(item, req.user, { manage }) }, "Item"));
});

/* ---------------- Owner ---------------- */

// GET /api/items/mine?status=ALL|PENDING|APPROVED|REJECTED
export const getMyItems = asyncHandler(async (req, res) => {
  const { status, page, limit } = matchedData(req, { locations: ["query"] });
  const { items, pagination } = await listMyItems(req.user, { status, page, limit });

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { items: items.map((item) => toItemDetail(item, req.user, { manage: true })), pagination },
        "My listings",
      ),
    );
});

// POST /api/items   (multipart/form-data)
export const createItem = asyncHandler(async (req, res) => {
  const data = matchedData(req, { locations: ["body"] });
  const item = await createItemService(req.user, data, req.files ?? []);

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { item: toItemDetail(item, req.user, { manage: true }) },
        "Item submitted. It will appear in browse after an admin approves it.",
      ),
    );
});

// PATCH /api/items/:itemId   (multipart/form-data)
export const updateItem = asyncHandler(async (req, res) => {
  const data = matchedData(req, { locations: ["body"] });
  const { item, sentForReview, changed } = await updateItemService(req.user, req.params.itemId, data, req.files ?? []);

  const message = !changed
    ? "No changes were made."
    : sentForReview
      ? "Item updated and sent to admin review. It is hidden from browse until approved."
      : "Item updated.";

  res
    .status(200)
    .json(new ApiResponse(200, { item: toItemDetail(item, req.user, { manage: true }), sentForReview }, message));
});

// PATCH /api/items/:itemId/availability   body: { isAvailable: true|false }
export const updateAvailability = asyncHandler(async (req, res) => {
  const { isAvailable } = matchedData(req, { locations: ["body"] });
  const { item, alreadyInState } = await setAvailability(req.user, req.params.itemId, isAvailable);

  const message = alreadyInState
    ? `Item is already ${isAvailable ? "available" : "unavailable"}.`
    : isAvailable
      ? "Item is now available."
      : "Item is now unavailable and hidden from browse.";

  res.status(200).json(new ApiResponse(200, { item: toItemDetail(item, req.user, { manage: true }) }, message));
});

// DELETE /api/items/:itemId
export const deleteItem = asyncHandler(async (req, res) => {
  await deleteItemService(req.user, req.params.itemId);
  res.status(200).json(new ApiResponse(200, null, "Item deleted."));
});

/* ---------------- Admin ---------------- */

// GET /api/admin/items?status=PENDING|APPROVED|REJECTED|ALL&keyword=&page=&limit=
export const adminListItems = asyncHandler(async (req, res) => {
  const { status, keyword, page, limit } = matchedData(req, { locations: ["query"] });
  const { items, pagination } = await listItemsForAdmin({ status, keyword, page, limit });

  res.status(200).json(new ApiResponse(200, { items: items.map(toAdminItem), pagination }, "Items"));
});

// GET /api/admin/items/:itemId
export const adminGetItem = asyncHandler(async (req, res) => {
  const item = await getItemForAdmin(req.params.itemId);
  res.status(200).json(new ApiResponse(200, { item: toAdminItem(item) }, "Item"));
});

// PATCH /api/admin/items/:itemId/approve
export const adminApproveItem = asyncHandler(async (req, res) => {
  const item = await approveItem(req.params.itemId, req.user);
  res.status(200).json(new ApiResponse(200, { item: toAdminItem(item) }, "Item approved."));
});

// PATCH /api/admin/items/:itemId/reject   body: { reason }
export const adminRejectItem = asyncHandler(async (req, res) => {
  const item = await rejectItem(req.params.itemId, req.user, req.body.reason);
  res.status(200).json(new ApiResponse(200, { item: toAdminItem(item) }, "Item rejected."));
});
