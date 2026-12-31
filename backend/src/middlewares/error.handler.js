import multer from "multer";
import ApiError from "../utils/http/api-error.js";
import logger from "../config/logger.js";
import { removeLocalFiles } from "../utils/files/file-cleanup.js";
import { MAX_IMAGE_SIZE_MB } from "./upload.js";

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: `Each image must be ${MAX_IMAGE_SIZE_MB} MB or smaller.`,
  LIMIT_FILE_COUNT: "Too many files.",
  LIMIT_UNEXPECTED_FILE: "Unexpected file field.",
};

const toApiError = (err) => {
  if (err instanceof ApiError) return err;

  // Upload errors (file too large, wrong field name, too many files)
  if (err instanceof multer.MulterError) {
    const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return new ApiError(status, MULTER_MESSAGES[err.code] ?? err.message, [{ field: err.field, code: err.code }]);
  }

  // NEW: two people saved the same document at the same moment (optimisticConcurrency).
  // Example: the owner edits an item while an admin approves it; the second save is refused.
  if (err.name === "VersionError") {
    return new ApiError(409, "This was changed by someone else at the same time. Please reload and try again.", [
      { code: "CONFLICTING_UPDATE" },
    ]);
  }

  // Mongoose schema validation
  if (err.name === "ValidationError" && err.errors) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(422, "Validation failed", errors);
  }

  // Unique index violation
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0];
    return new ApiError(409, `${field ?? "Value"} already exists`, [{ field, code: "DUPLICATE" }]);
  }

  // Invalid ObjectId or wrong type in a query
  if (err.name === "CastError") {
    return new ApiError(400, `Invalid value for ${err.path}`);
  }

  // Malformed JSON body
  if (err.type === "entity.parse.failed") {
    return new ApiError(400, "Request body is not valid JSON");
  }

  return new ApiError(500, "Internal server error");
};

export const errorHandler = (err, req, res, _next) => {
  // Don't leave uploaded files on disk when a request fails
  removeLocalFiles(req);

  const apiError = toApiError(err);
  const isProd = process.env.NODE_ENV === "production";

  if (apiError.statusCode >= 500) {
    logger.error({ err, method: req.method, url: req.originalUrl }, "Request error occurred");
  }

  res.status(apiError.statusCode).json({
    statusCode: apiError.statusCode,
    data: null,
    message: apiError.message,
    success: false,
    errors: apiError.errors,
    ...(isProd ? {} : { stack: err.stack }),
  });
};
