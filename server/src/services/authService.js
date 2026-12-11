import prisma from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { comparePassword, hashPassword } from '../utils/passwordUtils.js';

/**
 * Registers a new user after normalizing email and hashing password with bcrypt.
 */
export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const hashedPassword = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name: trimmedName,
        email: normalizedEmail,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return user;
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError('An account with this email already exists', 409);
    }
    throw error;
  }
}

/**
 * Authenticates a user by email and password, returning safe profile fields.
 */
export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      name: true,
      email: true,
      password: true,
    },
  });

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}
