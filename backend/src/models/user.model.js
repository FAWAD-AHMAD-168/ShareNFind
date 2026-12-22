// src/models/user.model.js
import mongoose from "mongoose";
import { generateUid } from "../utils/format/id.js";

export const AFFILIATIONS = ["STUDENT", "EMPLOYEE"];
export const ROLES = ["MEMBER", "ADMIN"]; // MODERATOR, SUPER_ADMIN can be added in a later phase
export const IDENTITY_STATUSES = ["NOT_SUBMITTED", "PENDING", "APPROVED", "REJECTED"];
export const ACCOUNT_STATUSES = ["ACTIVE", "SUSPENDED", "DEACTIVATED"];

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const profileSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, maxlength: 100 },

    phone: { type: String, trim: true },
    department: { type: String, trim: true },
    universityIdNumber: { type: String, trim: true }, // registration no. (student) or employee no.
    program: { type: String, trim: true }, // students only, e.g. "BS Computer Science"
    semester: { type: Number, min: 1, max: 12 }, // students only
    designation: { type: String, trim: true }, // employees only, e.g. "Lecturer"
    bio: { type: String, trim: true, maxlength: 300 },
    avatar: { type: imageSchema, default: undefined },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    userId: { type: String, default: () => generateUid(), unique: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@uog\.edu\.pk$/, "Invalid email address"],
    },
    // Stores the bcrypt hash produced in the service/controller, never the plain password
    password: { type: String, required: true, select: false },

    affiliation: { type: String, enum: AFFILIATIONS, required: true },
    role: { type: String, enum: ROLES, default: "MEMBER" },

    emailVerified: { type: Boolean, default: false },
    emailVerifiedAt: { type: Date },
    identityStatus: { type: String, enum: IDENTITY_STATUSES, default: "NOT_SUBMITTED" },
    accountStatus: { type: String, enum: ACCOUNT_STATUSES, default: "ACTIVE" },

    profile: { type: profileSchema, default: () => ({}) },

    passwordChangedAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

userSchema.index({ identityStatus: 1, createdAt: -1 });

const User = mongoose.model("User", userSchema);
export default User;
