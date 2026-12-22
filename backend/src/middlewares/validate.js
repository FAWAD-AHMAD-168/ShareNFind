import { validationResult } from "express-validator";
import ApiError from "../utils/http/api-error.js";

export const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array({ onlyFirstError: true }).map((err) => ({ field: err.path, message: err.msg }));

  next(new ApiError(422, "Validation failed", errors));
};
