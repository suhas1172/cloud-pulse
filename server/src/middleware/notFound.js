import { ApiError } from '../utils/ApiError.js';

/**
 * Catches requests to undefined routes and forwards a 404 ApiError.
 */
export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};
