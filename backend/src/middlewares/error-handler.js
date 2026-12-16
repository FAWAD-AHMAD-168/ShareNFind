import ApiError from "../utils/api-error.js";

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const toApiError = (err) => {
  if (err instanceof ApiError) return err;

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

  if (err.type === "entity.parse.failed") {
    return new ApiError(400, "Request body is not valid JSON");
  }

  return new ApiError(500, "Internal server error");
};

// Express needs all four parameters to recognise this as an error handler
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  const apiError = toApiError(err);
  const isProd = process.env.NODE_ENV === "production";

  if (apiError.statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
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
