import { Router } from 'express';
import { getMe, login, logout, register } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { originCheckMiddleware } from '../middleware/originCheckMiddleware.js';
import {
  loginLimiter,
  registerLimiter,
} from '../middleware/rateLimitMiddleware.js';
import {
  handleValidationErrors,
  loginValidation,
  registerValidation,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.post(
  '/register',
  originCheckMiddleware,
  registerLimiter,
  registerValidation,
  handleValidationErrors,
  register
);

router.post(
  '/login',
  originCheckMiddleware,
  loginLimiter,
  loginValidation,
  handleValidationErrors,
  login
);

router.post('/logout', originCheckMiddleware, logout);

router.get('/me', authMiddleware, getMe);

export default router;
