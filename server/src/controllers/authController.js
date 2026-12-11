import { loginUser, registerUser } from '../services/authService.js';
import {
  AUTH_COOKIE_NAME,
  generateToken,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from '../utils/generateToken.js';

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    const token = generateToken(user.id);

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user,
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const user = await loginUser(req.body);
    const token = generateToken(user.id);

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      user,
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
    },
  });
};
