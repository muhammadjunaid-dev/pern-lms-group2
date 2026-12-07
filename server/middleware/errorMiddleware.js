// Centralized error handling middleware matching the locked API response format
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;

  // Log diagnostic details server-side without exposing sensitive payloads
  console.error(`[Error] ${req.method} ${req.originalUrl} -> ${statusCode}: ${err.message}`);

  // Never expose raw SQL or internal server error details to clients
  const message =
    statusCode >= 500
      ? 'Internal server error'
      : err.message || 'Request failed';

  res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};

module.exports = errorHandler;
