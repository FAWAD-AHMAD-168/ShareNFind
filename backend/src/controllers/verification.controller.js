// src/controllers/verification-controller.js
import { matchedData } from "express-validator";
import asyncHandler from "../utils/http/async-handler.js";
import ApiResponse from "../utils/http/api-response.js";
import { toVerificationRequest } from "../utils/format/serializers.js";
import {
  submitVerification,
  getMyLatestRequest,
  listRequests,
  getRequestByRequestId,
  approveRequest,
  rejectRequest,
} from "../services/verification.service.js";
import { getMissingProfileFields, canSubmitVerification } from "../services/user.service.js";

/* ---------------- User side ---------------- */

// POST /api/verification   (multipart/form-data: documentFront required, documentBack optional)
export const submitMyVerification = asyncHandler(async (req, res) => {
  const request = await submitVerification(req.user, {
    frontFile: req.files?.documentFront?.[0],
    backFile: req.files?.documentBack?.[0],
  });

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { identityStatus: req.user.identityStatus, verification: toVerificationRequest(request) },
        "Submitted for verification. An admin will review it soon.",
      ),
    );
});

// GET /api/verification/me
export const getMyVerification = asyncHandler(async (req, res) => {
  const request = await getMyLatestRequest(req.user);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        identityStatus: req.user.identityStatus,
        missingProfileFields: getMissingProfileFields(req.user),
        canSubmitVerification: canSubmitVerification(req.user),
        latestRequest: request ? toVerificationRequest(request) : null,
      },
      "Verification status",
    ),
  );
});

/* ---------------- Admin side ---------------- */

// GET /api/admin/verifications?status=PENDING&page=1&limit=20
export const listVerificationRequests = asyncHandler(async (req, res) => {
  const { status, page, limit } = matchedData(req, { locations: ["query"] });
  const result = await listRequests({ status, page, limit });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        items: result.items.map((r) => toVerificationRequest(r, { includeUser: true })),
        pagination: result.pagination,
      },
      "Verification requests",
    ),
  );
});

// GET /api/admin/verifications/:requestId
export const getVerificationRequest = asyncHandler(async (req, res) => {
  const request = await getRequestByRequestId(req.params.requestId);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { verification: toVerificationRequest(request, { includeUser: true }) },
        "Verification request",
      ),
    );
});

// PATCH /api/admin/verifications/:requestId/approve
export const approveVerificationRequest = asyncHandler(async (req, res) => {
  const request = await approveRequest(req.params.requestId, req.user);

  res
    .status(200)
    .json(
      new ApiResponse(200, { verification: toVerificationRequest(request, { includeUser: true }) }, "User approved."),
    );
});

// PATCH /api/admin/verifications/:requestId/reject   body: { reason }
export const rejectVerificationRequest = asyncHandler(async (req, res) => {
  const request = await rejectRequest(req.params.requestId, req.user, req.body.reason);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { verification: toVerificationRequest(request, { includeUser: true }) },
        "Verification rejected.",
      ),
    );
});
