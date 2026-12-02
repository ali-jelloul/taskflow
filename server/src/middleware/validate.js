import { validationResult } from 'express-validator';

// Runs express-validator chains and returns a 400 with field errors when invalid.
export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const error = new Error('Validation failed');
    error.status = 400;
    error.details = result.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(error);
  }
  return next();
}

// Wraps async route handlers so rejected promises reach the error handler.
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
