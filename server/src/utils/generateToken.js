import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const AUTH_COOKIE_NAME = 'sweety_token';

/**
 * Parses duration strings like "7d", "24h", "60m", "3600s" into milliseconds.
 */
function parseDurationToMs(duration) {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }
  const match = String(duration || '7d')
    .trim()
    .match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * multipliers[unit];
}

function getJwtSecret() {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }
  return env.jwtSecret;
}

/**
 * Generates a signed HS256 JWT containing only the userId.
 */
export function generateToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * Verifies a JWT signature and expiration using HS256.
 */
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
  });
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: parseDurationToMs(env.jwtExpiresIn),
  };
}

export function getClearAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
  };
}
