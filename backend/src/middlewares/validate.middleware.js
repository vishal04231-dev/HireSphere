import { validationResult } from 'express-validator';
import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

/**
 * Collects express-validator errors and forwards a standardized 400 ApiError.
 */
export const validateRequest = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new ApiError(400, errors[0]?.message || 'Validation error', errors));
};

/**
 * Validates that a route parameter is a valid MongoDB ObjectId before hitting the controller.
 * @param {...string} paramNames
 */
export const validateObjectIds = (...paramNames) => (req, _res, next) => {
  for (const name of paramNames) {
    const value = req.params[name];
    if (value && !mongoose.Types.ObjectId.isValid(value)) {
      return next(new ApiError(400, `Invalid ObjectId parameter: ${name}`));
    }
  }
  return next();
};
