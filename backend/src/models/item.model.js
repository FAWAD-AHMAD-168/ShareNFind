import mongoose from "mongoose";
import { generateUid } from "../utils/format/id.js";
import {
  BORROWING_TYPES,
  USAGE_TYPES,
  APPROVAL_STATUSES,
  FEE_RULES,
  MAX_BORROW_DAYS,
  MAX_ITEM_IMAGES,
} from "../config/item-config.js";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const itemSchema = new mongoose.Schema(
  {
    itemId: { type: String, default: () => generateUid(), unique: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Field name "category" is what category-service uses for item counts and delete protection
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },

    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    // The first image is the cover
    images: {
      type: [imageSchema],
      validate: {
        validator: (images) => images.length >= 1 && images.length <= MAX_ITEM_IMAGES,
        message: `Add 1 to ${MAX_ITEM_IMAGES} images`,
      },
    },

    // CAMPUS_ONLY: fee is per use, returned the same day. ANYWHERE: fee is per day.
    usageType: { type: String, enum: USAGE_TYPES, required: true },
    borrowingType: { type: String, enum: BORROWING_TYPES, required: true },
    fee: { type: Number, default: 0 }, // whole PKR, always 0 for free items
    maxBorrowDays: { type: Number }, // ANYWHERE items only

    // The owner's on/off switch. It does not mean "currently borrowed".
    isAvailable: { type: Boolean, default: true },

    // Admin review
    approvalStatus: { type: String, enum: APPROVAL_STATUSES, default: "PENDING" },
    rejectionReason: { type: String, trim: true, maxlength: 500 },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },

    // Hidden instead of erased, so borrowing history stays valid
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// Rules that depend on more than one field (runs on save(), not on updateOne/findOneAndUpdate)
itemSchema.pre("validate", function () {
  const feeRule = FEE_RULES[this.usageType];

  if (this.borrowingType === "FREE") {
    this.fee = 0;
  } else if (feeRule && (!Number.isInteger(this.fee) || this.fee < feeRule.min || this.fee > feeRule.max)) {
    this.invalidate("fee", `Fee must be from ${feeRule.min} to ${feeRule.max} PKR`);
  }

  if (this.usageType === "CAMPUS_ONLY") {
    this.maxBorrowDays = undefined;
  } else if (!Number.isInteger(this.maxBorrowDays) || this.maxBorrowDays < 1 || this.maxBorrowDays > MAX_BORROW_DAYS) {
    this.invalidate("maxBorrowDays", `Maximum days must be from 1 to ${MAX_BORROW_DAYS}`);
  }
});

itemSchema.index({ deletedAt: 1, approvalStatus: 1, isAvailable: 1, category: 1, createdAt: -1 }); // browse
itemSchema.index({ owner: 1, createdAt: -1 }); // My Listings
itemSchema.index({ approvalStatus: 1, createdAt: 1 }); // admin queue, oldest first

const Item = mongoose.model("Item", itemSchema);
export default Item;
