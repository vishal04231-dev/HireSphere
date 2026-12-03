import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Verifies Bearer JWT token, attaches req.user, and rejects suspended/inactive accounts.
 */
export const verifyJWT = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    throw new ApiError(401, 'Unauthorized: Authentication token is missing');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Unauthorized: Session expired, please sign in again');
    }
    throw new ApiError(401, 'Unauthorized: Invalid authentication token');
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    throw new ApiError(401, 'Unauthorized: User account no longer exists');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account suspended. Please contact platform support.');
  }

  req.user = user;
  next();
});

/**
 * Optionally parses Bearer JWT if present without failing unauthenticated requests.
 */
export const optionalJWT = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens on public endpoints
  }

  return next();
});
