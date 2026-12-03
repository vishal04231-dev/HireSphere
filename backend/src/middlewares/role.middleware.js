import ApiError from '../utils/ApiError.js';

/**
 * Restricts route access to specified user roles.
 * @param {...string} allowedRoles
 * @returns {Function}
 */
export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Unauthorized: User context missing'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(
        403,
        `Forbidden: Role '${req.user.role}' is not authorized to access this resource`
      )
    );
  }

  return next();
};
