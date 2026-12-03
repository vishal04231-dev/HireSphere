import multer from 'multer';
import ApiError from '../utils/ApiError.js';

/**
 * Centralized Express error handler returning standardized JSON format:
 * { success: false, message: "...", errors: [] }
 */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // MongoDB duplicate key error (e.g., duplicate application or email)
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {});
    if (fields.includes('job') && fields.includes('candidate')) {
      message = 'You have already applied to this job.';
    } else if (fields.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (fields.includes('owner')) {
      message = 'You have already registered a company profile.';
    } else {
      message = `Duplicate value for field(s): ${fields.join(', ')}`;
    }
  }

  // Multer upload limits/errors
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File size exceeds the 5MB maximum limit.';
    } else {
      message = err.message;
    }
  }

  // Wrap unexpected errors cleanly without leaking stack in production
  if (!(err instanceof ApiError) && statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal Server Error';
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};
