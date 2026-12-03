/**
 * Wraps async Express route handlers to forward rejected promises to error middleware.
 * @param {Function} requestHandler
 * @returns {Function}
 */
const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};

export default asyncHandler;
