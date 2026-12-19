// src/services/verification-service.js
import User from "../models/user.model.js";
import VerificationRequest from "../models/verificationRequest.model.js";
import ApiError from "../utils/api-error.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "./cloudinary-service.js";
import {
  sendVerificationApprovedEmail,
  sendVerificationRejectedEmail,
} from "./email-service.js";
import { getMissingProfileFields } from "./user-service.js";

const DOCUMENTS_FOLDER = "verification-documents";

const toImage = (uploaded) => ({ url: uploaded.secure_url, publicId: uploaded.public_id });

const deleteUploads = (uploads) => {
  for (const u of uploads) if (u?.public_id) void deleteFromCloudinary(u.public_id);
};

/* ------------------------------------------------------------------ */
/* User side                                                           */
/* ------------------------------------------------------------------ */

export const submitVerification = async (user, { frontFile, backFile }) => {
  if (user.identityStatus === "PENDING") {
    throw new ApiError(409, "Your verification is already being reviewed.", [
      { code: "VERIFICATION_PENDING" },
    ]);
  }
  if (user.identityStatus === "APPROVED") {
    throw new ApiError(409, "Your account is already approved.", [{ code: "ALREADY_APPROVED" }]);
  }

  const missingFields = getMissingProfileFields(user);
  if (missingFields.length) {
    throw new ApiError(
      422,
      "Please complete your profile before submitting for verification.",
      missingFields.map((field) => ({ field, code: "PROFILE_INCOMPLETE" })),
    );
  }

  if (!frontFile) {
    throw new ApiError(422, "Please upload the front of your university ID card.", [
      { field: "documentFront", code: "FILE_REQUIRED" },
    ]);
  }

  // Upload both images; if either fails, remove whatever was uploaded
  const [front, back] = await Promise.all([
    uploadOnCloudinary(frontFile.path, DOCUMENTS_FOLDER),
    backFile ? uploadOnCloudinary(backFile.path, DOCUMENTS_FOLDER) : Promise.resolve(undefined),
  ]);

  if (!front || (backFile && !back)) {
    deleteUploads([front, back]);
    throw new ApiError(502, "Upload failed. Please try again.", [{ code: "UPLOAD_FAILED" }]);
  }

  let request;
  try {
    request = await VerificationRequest.create({
      user: user._id,
      documentFront: toImage(front),
      documentBack: back ? toImage(back) : undefined,
    });
  } catch (err) {
    deleteUploads([front, back]);
    // The partial unique index allows only one PENDING request per user
    if (err.code === 11000) {
      throw new ApiError(409, "Your verification is already being reviewed.", [
        { code: "VERIFICATION_PENDING" },
      ]);
    }
    throw err;
  }

  await User.updateOne({ _id: user._id }, { identityStatus: "PENDING" });
  user.identityStatus = "PENDING";

  return request;
};

export const getMyLatestRequest = (user) =>
  VerificationRequest.findOne({ user: user._id }).sort({ createdAt: -1 });

/* ------------------------------------------------------------------ */
/* Admin side                                                          */
/* ------------------------------------------------------------------ */

const USER_FIELDS_FOR_ADMIN =
  "userId email affiliation role emailVerified identityStatus accountStatus profile createdAt";
const REVIEWER_FIELDS = "userId email profile.fullName";

export const listRequests = async ({ status = "PENDING", page = 1, limit = 20 }) => {
  const filter = status === "ALL" ? {} : { status };
  // Pending: oldest first (a queue). Reviewed: most recently reviewed first.
  const sort = status === "PENDING" ? { createdAt: 1 } : { updatedAt: -1 };

  const [items, total] = await Promise.all([
    VerificationRequest.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", USER_FIELDS_FOR_ADMIN)
      .populate("reviewedBy", REVIEWER_FIELDS),
    VerificationRequest.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getRequestByRequestId = async (requestId) => {
  const request = await VerificationRequest.findOne({ requestId })
    .populate("user", USER_FIELDS_FOR_ADMIN)
    .populate("reviewedBy", REVIEWER_FIELDS);

  if (!request) {
    throw new ApiError(404, "Verification request not found.", [{ code: "REQUEST_NOT_FOUND" }]);
  }
  return request;
};

// Only a PENDING request can be reviewed. The status is part of the filter, so if two
// admins click at the same moment only one update matches.
const reviewRequest = async (requestId, admin, { status, rejectionReason }) => {
  const update =
    status === "APPROVED"
      ? { status, reviewedBy: admin._id, reviewedAt: new Date(), $unset: { rejectionReason: 1 } }
      : { status, reviewedBy: admin._id, reviewedAt: new Date(), rejectionReason };

  const request = await VerificationRequest.findOneAndUpdate(
    { requestId, status: "PENDING" },
    update,
    { returnDocument: "after" },
  );

  if (!request) {
    const exists = await VerificationRequest.exists({ requestId });
    if (!exists) {
      throw new ApiError(404, "Verification request not found.", [{ code: "REQUEST_NOT_FOUND" }]);
    }
    throw new ApiError(409, "This request has already been reviewed.", [
      { code: "ALREADY_REVIEWED" },
    ]);
  }

  const user = await User.findByIdAndUpdate(
    request.user,
    { identityStatus: status },
    { returnDocument: "after" },
  );

  // Notification emails never fail the admin's action (sendQuietly logs errors)
  if (user) {
    const fullName = user.profile?.fullName;
    if (status === "APPROVED") {
      void sendVerificationApprovedEmail({ to: user.email, fullName });
    } else {
      void sendVerificationRejectedEmail({ to: user.email, fullName, reason: rejectionReason });
    }
  }

  return getRequestByRequestId(requestId);
};

export const approveRequest = (requestId, admin) =>
  reviewRequest(requestId, admin, { status: "APPROVED" });

export const rejectRequest = (requestId, admin, reason) =>
  reviewRequest(requestId, admin, { status: "REJECTED", rejectionReason: reason });
