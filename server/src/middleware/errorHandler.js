// Centralized error handler — every error in the API flows through here
// and is returned as a consistent JSON payload.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err.status || 500;
  const payload = { error: { message: err.message || 'Internal server error' } };

  if (err.details) payload.error.details = err.details;
  if (process.env.NODE_ENV !== 'production' && status === 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  return res.status(status).json(payload);
}

export function notFoundHandler(req, res) {
  return res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}
