import prisma from '../config/prisma.js';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/generateToken.js';

/**
 * Verifies the HttpOnly JWT cookie and attaches req.user = { id, name, email }.
 * Rejects missing, malformed, expired, or orphaned user tokens with HTTP 401.
 */
export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists',
      });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }
};
