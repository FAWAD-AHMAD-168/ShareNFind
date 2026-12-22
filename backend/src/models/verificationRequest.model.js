import mongoose from "mongoose";
import { generateUid } from "../utils/format/id.js";

//  "ENROLLMENT_LETTER", "EMPLOYMENT_LETTER" will be added later if  updation is required
export const DOCUMENT_TYPES = ["UNIVERSITY_ID_CARD"];
export const REQUEST_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const verificationRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, default: () => generateUid(), unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    documentType: { type: String, enum: DOCUMENT_TYPES, default: "UNIVERSITY_ID_CARD" },
    documentFront: { type: imageSchema, required: true },
    documentBack: { type: imageSchema, default: undefined },

    status: { type: String, enum: REQUEST_STATUSES, default: "PENDING" },
    rejectionReason: { type: String, trim: true, maxlength: 500 },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

verificationRequestSchema.index({ status: 1, createdAt: 1 });
verificationRequestSchema.index({ user: 1, createdAt: -1 });
verificationRequestSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { status: "PENDING" } });

const VerificationRequest = mongoose.model("VerificationRequest", verificationRequestSchema);
export default VerificationRequest;
