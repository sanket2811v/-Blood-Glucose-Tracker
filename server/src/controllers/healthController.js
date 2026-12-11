import env from '../config/env.js';

/**
 * Health check controller.
 * Responds with API status and current runtime environment.
 */
export const getHealthStatus = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Sweety API is running successfully',
    environment: env.nodeEnv,
  });
};
