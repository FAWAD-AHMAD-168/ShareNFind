import mongoose from "mongoose";
import Category from "../models/category.model.js";
import ApiError from "../utils/http/api-error.js";
import slugify from "../utils/format/slugify.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "./cloudinary.service.js";

const CATEGORY_FOLDER = "categories";
const USER_SUMMARY_FIELDS = "userId email profile.fullName";

const toImage = (uploaded) => ({ url: uploaded.secure_url, publicId: uploaded.public_id });

const notFound = () => new ApiError(404, "Category not found.", [{ code: "CATEGORY_NOT_FOUND" }]);

const duplicateName = () =>
  new ApiError(409, "A category with this name already exists.", [{ field: "name", code: "CATEGORY_EXISTS" }]);

const uploadImage = async (file) => {
  const uploaded = await uploadOnCloudinary(file.path, CATEGORY_FOLDER);
  if (!uploaded) {
    throw new ApiError(502, "Image upload failed. Please try again.", [{ code: "UPLOAD_FAILED" }]);
  }
  return uploaded;
};

const findByCategoryId = async (categoryId) => {
  const category = await Category.findOne({ categoryId });
  if (!category) throw notFound();
  return category;
};

/* ------------------------------------------------------------------ */
/* Item counts                                                         */
/* ------------------------------------------------------------------ */

const getItemModel = () => mongoose.models.Item;

export const countItemsInCategory = async (categoryObjectId) => {
  const Item = getItemModel();
  if (!Item) return 0;
  return Item.countDocuments({ category: categoryObjectId });
};

// Returns a Map: category _id (string) -> number of items
const countItemsForCategories = async (categoryObjectIds) => {
  const Item = getItemModel();
  if (!Item || categoryObjectIds.length === 0) return new Map();

  const rows = await Item.aggregate([
    { $match: { category: { $in: categoryObjectIds } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

/* ------------------------------------------------------------------ */
/* Public                                                              */
/* ------------------------------------------------------------------ */

export const listActiveCategories = () =>
  Category.find({ isActive: true }).sort({ name: 1 }).collation({ locale: "en" });

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listCategoriesForAdmin = async ({ status = "all", search } = {}) => {
  const filter = {};
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const categories = await Category.find(filter)
    .sort({ name: 1 })
    .collation({ locale: "en" })
    .populate("createdBy", USER_SUMMARY_FIELDS)
    .populate("updatedBy", USER_SUMMARY_FIELDS);

  const counts = await countItemsForCategories(categories.map((c) => c._id));

  return categories.map((category) => ({
    category,
    itemCount: counts.get(String(category._id)) ?? 0,
  }));
};

export const getCategoryForAdmin = async (categoryId) => {
  const category = await Category.findOne({ categoryId })
    .populate("createdBy", USER_SUMMARY_FIELDS)
    .populate("updatedBy", USER_SUMMARY_FIELDS);

  if (!category) throw notFound();

  return { category, itemCount: await countItemsInCategory(category._id) };
};

export const createCategory = async ({ name, file }, admin) => {
  if (!file) {
    throw new ApiError(422, "Please upload a category image.", [{ field: "image", code: "FILE_REQUIRED" }]);
  }

  const slug = slugify(name);

  // Check before uploading, so a duplicate doesn't waste a Cloudinary upload
  if (await Category.exists({ slug })) throw duplicateName();

  const uploaded = await uploadImage(file);

  try {
    const category = await Category.create({
      name,
      slug,
      image: toImage(uploaded),
      createdBy: admin._id,
      updatedBy: admin._id,
    });
    return getCategoryForAdmin(category.categoryId);
  } catch (err) {
    void deleteFromCloudinary(uploaded.public_id);
    if (err.code === 11000) throw duplicateName(); // two admins created the same name at once
    throw err;
  }
};

export const updateCategory = async (categoryId, { name, file }, admin) => {
  if (name === undefined && !file) {
    throw new ApiError(400, "Nothing to update. Send a new name, a new image, or both.", [{ code: "NO_FIELDS" }]);
  }

  const category = await findByCategoryId(categoryId);

  if (name !== undefined) {
    const slug = slugify(name);
    // Same slug means only capitalisation/spacing changed ("lab equipment" -> "Lab Equipment")
    if (slug !== category.slug && (await Category.exists({ slug }))) throw duplicateName();
    category.name = name;
    category.slug = slug;
  }

  let uploaded;
  const oldPublicId = category.image?.publicId;

  if (file) {
    uploaded = await uploadImage(file);
    category.image = toImage(uploaded);
  }

  category.updatedBy = admin._id;

  try {
    await category.save();
  } catch (err) {
    if (uploaded) void deleteFromCloudinary(uploaded.public_id);
    if (err.code === 11000) throw duplicateName();
    throw err;
  }

  // Remove the old image only after the new one is saved
  if (uploaded && oldPublicId) void deleteFromCloudinary(oldPublicId);

  return getCategoryForAdmin(categoryId);
};

// Deactivated categories disappear from the public list (and later from the
// create-item form), but items already using them keep them.
export const setCategoryActive = async (categoryId, isActive, admin) => {
  const category = await findByCategoryId(categoryId);
  const alreadyInState = category.isActive === isActive;

  if (!alreadyInState) {
    category.isActive = isActive;
    category.updatedBy = admin._id;
    await category.save();
  }

  return { ...(await getCategoryForAdmin(categoryId)), alreadyInState };
};

// Only allowed while no item uses the category; otherwise deactivate it instead.
export const deleteCategory = async (categoryId) => {
  const category = await findByCategoryId(categoryId);

  const itemCount = await countItemsInCategory(category._id);
  if (itemCount > 0) {
    throw new ApiError(409, `This category is used by ${itemCount} item(s). Deactivate it instead of deleting.`, [
      { code: "CATEGORY_IN_USE", itemCount },
    ]);
  }

  await category.deleteOne();
  void deleteFromCloudinary(category.image.publicId);
};
