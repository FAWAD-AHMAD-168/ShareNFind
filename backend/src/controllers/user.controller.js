// src/controllers/user-controller.js
import { matchedData } from "express-validator";
import asyncHandler from "../utils/http/async-handler.js";
import ApiResponse from "../utils/http/api-response.js";
import { toPublicUser } from "../utils/format/serializers.js";
import {
  updateProfile,
  updateAvatar,
  removeAvatar,
  getMissingProfileFields,
  canSubmitVerification,
} from "../services/user.service.js";

// Everything the frontend needs for the profile / onboarding screen
const profilePayload = (user) => ({
  user: toPublicUser(user),
  missingProfileFields: getMissingProfileFields(user),
  canSubmitVerification: canSubmitVerification(user),
});

// GET /api/users/me
export const getMyProfile = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, profilePayload(req.user), "Profile"));
});

// PATCH /api/users/me/profile
export const updateMyProfile = asyncHandler(async (req, res) => {
  // Only validated fields; anything else in the body is ignored
  const updates = matchedData(req, { locations: ["body"] });
  const user = await updateProfile(req.user, updates);

  res.status(200).json(new ApiResponse(200, profilePayload(user), "Profile updated."));
});

// PATCH /api/users/me/avatar   (multipart/form-data, field "avatar")
export const updateMyAvatar = asyncHandler(async (req, res) => {
  const user = await updateAvatar(req.user, req.file);
  res.status(200).json(new ApiResponse(200, profilePayload(user), "Profile picture updated."));
});

// DELETE /api/users/me/avatar
export const removeMyAvatar = asyncHandler(async (req, res) => {
  const user = await removeAvatar(req.user);
  res.status(200).json(new ApiResponse(200, profilePayload(user), "Profile picture removed."));
});
