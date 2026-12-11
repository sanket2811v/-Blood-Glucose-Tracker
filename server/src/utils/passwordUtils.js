import bcrypt from 'bcrypt';

const BCRYPT_SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password using bcrypt with work factor 12.
 */
export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}

/**
 * Compares a plain-text password against a stored bcrypt hash.
 */
export async function comparePassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}
