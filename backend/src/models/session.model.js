// src/models/session.model.js
import mongoose from "mongoose";
import { generateUid } from "../utils/format/id.js";

const sessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, default: () => generateUid(), unique: true }, // used for "log out this device"
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    refreshTokenHash: { type: String, required: true, unique: true },
    previousRefreshTokenHash: { type: String, index: true }, // detects reuse of a stolen token
    userAgent: { type: String },
    ip: { type: String },
    lastUsedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session = mongoose.model("Session", sessionSchema);
export default Session;
