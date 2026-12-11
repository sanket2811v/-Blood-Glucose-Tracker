import { rateLimit } from 'express-rate-limit';

function createAuthRateLimiter(maxRequests, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });
}

export const loginLimiter = createAuthRateLimiter(
  Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  'Too many login attempts. Please try again later.'
);

export const registerLimiter = createAuthRateLimiter(
  Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  'Too many registration attempts. Please try again later.'
);
