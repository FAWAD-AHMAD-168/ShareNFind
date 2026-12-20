// src/services/user-service.js
import ApiError from "../utils/api-error.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "./cloudinary-service.js";

// Checked by the admin against the ID card, so they are locked while PENDING or APPROVED
export const IDENTITY_FIELDS = [
  "fullName",
  "department",
  "universityIdNumber",
  "program",
  "semester",
  "designation",
];

const LOCKED_STATUSES = ["PENDING", "APPROVED"];

const STUDENT_ONLY_FIELDS = ["program", "semester"];
const EMPLOYEE_ONLY_FIELDS = ["designation"];

const REQUIRED_FIELDS = {
  STUDENT: ["fullName", "department", "universityIdNumber", "program", "semester"],
  EMPLOYEE: ["fullName", "department", "universityIdNumber", "designation"],
};

const isEmpty = (value) => value === undefined || value === null || value === "";

// Fields the user still has to fill in before submitting for verification
export const getMissingProfileFields = (user) =>
  (REQUIRED_FIELDS[user.affiliation] ?? []).filter((field) => isEmpty(user.profile?.[field]));

export const canSubmitVerification = (user) =>
  ["NOT_SUBMITTED", "REJECTED"].includes(user.identityStatus) &&
  getMissingProfileFields(user).length === 0;

// `updates` only contains validated fields (matchedData in the controller)
export const updateProfile = async (user, updates) => {
  const fields = Object.keys(updates);

  if (fields.length === 0) {
    throw new ApiError(400, "Nothing to update.", [{ code: "NO_FIELDS" }]);
  }

  // Identity fields can't change while the admin is reviewing them or after approval
  if (LOCKED_STATUSES.includes(user.identityStatus)) {
    const lockedFields = fields.filter((field) => IDENTITY_FIELDS.includes(field));
    if (lockedFields.length) {
      throw new ApiError(
        409,
        user.identityStatus === "PENDING"
          ? "These details can't be changed while your verification is being reviewed."
          : "These details can't be changed after your account is approved.",
        lockedFields.map((field) => ({ field, code: "PROFILE_LOCKED" })),
      );
    }
  }

  // Students don't have a designation; employees don't have a program or semester
  const wrongFields =
    user.affiliation === "STUDENT"
      ? fields.filter((f) => EMPLOYEE_ONLY_FIELDS.includes(f))
      : fields.filter((f) => STUDENT_ONLY_FIELDS.includes(f));

  if (wrongFields.length) {
    throw new ApiError(
      422,
      "Validation failed",
      wrongFields.map((field) => ({
        field,
        message: `Not used for ${user.affiliation.toLowerCase()} accounts`,
      })),
    );
  }

  for (const field of fields) {
    // An empty string clears an optional field (phone, bio)
    user.profile[field] = updates[field] === "" ? undefined : updates[field];
  }

  await user.save();
  return user;
};

export const updateAvatar = async (user, file) => {
  if (!file) {
    throw new ApiError(422, "Please choose an image.", [{ field: "avatar", code: "FILE_REQUIRED" }]);
  }

  const uploaded = await uploadOnCloudinary(file.path, "avatars");
  if (!uploaded) {
    throw new ApiError(502, "Upload failed. Please try again.", [{ code: "UPLOAD_FAILED" }]);
  }

  const oldPublicId = user.profile?.avatar?.publicId;

  user.profile.avatar = { url: uploaded.secure_url, publicId: uploaded.public_id };
  await user.save();

  // Remove the old image after the new one is saved (errors are logged, not thrown)
  if (oldPublicId) void deleteFromCloudinary(oldPublicId);

  return user;
};

export const removeAvatar = async (user) => {
  const oldPublicId = user.profile?.avatar?.publicId;
  if (!oldPublicId) return user;

  user.profile.avatar = undefined;
  await user.save();

  void deleteFromCloudinary(oldPublicId);
  return user;
};
