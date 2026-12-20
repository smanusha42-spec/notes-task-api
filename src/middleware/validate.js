import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

// Runs after a list of express-validator rules and turns failures into a 400.
export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  next(new ApiError(400, 'Validation failed', errors));
};
