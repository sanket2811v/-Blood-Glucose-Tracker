import env from '../config/env.js';

/**
 * Centralized Express error handling middleware.
 * Never exposes stack traces, database credentials, or JWT secrets to clients.
 */
export const errorHandler = (err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Invalid JSON request body',
    });
  }

  if (err?.code === 'P2002') {
    return res.status(409).json({
      success: false,
      code: 'DUPLICATE_READING_SLOT',
      message: 'A record with this value already exists',
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      code: 'READING_NOT_FOUND',
      message: 'Requested record was not found',
    });
  }

  if (err?.code === 'P2003') {
    return res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Invalid reference in request',
    });
  }

  if (err?.code === 'P1000' || err?.code === 'P1001' || err?.code === 'P1003') {
    return res.status(503).json({
      success: false,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Database service unavailable. Please try again later.',
    });
  }

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError && env.nodeEnv !== 'test') {
    console.error(`[API Error ${statusCode}]:`, err.message);
  }

  const payload = {
    success: false,
    code: isServerError
      ? 'INTERNAL_SERVER_ERROR'
      : err.code || 'VALIDATION_ERROR',
    message: isServerError
      ? 'An unexpected server error occurred'
      : err.message || 'Request failed',
  };

  if (Array.isArray(err.errors) && err.errors.length > 0) {
    payload.errors = err.errors;
  }

  return res.status(statusCode).json(payload);
};
