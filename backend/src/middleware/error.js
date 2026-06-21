// Wraps async route handlers so thrown errors reach the error middleware.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Centralized error handler. Never leaks stack traces in production.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const payload = { message: err.message || 'Internal server error.' };

  if (process.env.NODE_ENV !== 'production') {
    payload.stack = err.stack;
  }
  if (status >= 500) {
    console.error('[error]', err.message);
  }
  res.status(status).json(payload);
}
