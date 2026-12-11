import env from '../config/env.js';

/**
 * Enforces same-origin checks on state-changing authentication requests
 * when an Origin or Referer header is sent by a browser.
 */
export const originCheckMiddleware = (req, res, next) => {
  const origin = req.get('origin');
  if (origin && origin !== env.clientUrl) {
    return res.status(403).json({
      success: false,
      message: 'Cross-origin request rejected',
    });
  }
  return next();
};
