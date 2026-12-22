// src/models/category.model.js
import mongoose from "mongoose";
import { generateUid } from "../utils/format/id.js";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const categorySchema = new mongoose.Schema(
  {
    categoryId: { type: String, default: () => generateUid(), unique: true },
    name: { type: String, required: true, trim: true, maxlength: 50 },
    // Generated from the name. Also makes names unique ignoring case and "&"/"and":
    // "Books & Notes", "books and notes" and "BOOKS & NOTES" all become "books-and-notes"
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: imageSchema, required: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

// Public list: active categories sorted by name
categorySchema.index({ isActive: 1, name: 1 });

const Category = mongoose.model("Category", categorySchema);
export default Category;
