import { Router } from 'express';
import {
  createReadingHandler,
  deleteReadingHandler,
  getReadingByIdHandler,
  getReadingsHandler,
  updateReadingHandler,
} from '../controllers/readingController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { originCheckMiddleware } from '../middleware/originCheckMiddleware.js';
import {
  createReadingValidation,
  getReadingsQueryValidation,
  handleReadingValidationErrors,
  readingIdParamValidation,
  updateReadingValidation,
} from '../validators/readingValidator.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  getReadingsQueryValidation,
  handleReadingValidationErrors,
  getReadingsHandler
);

router.post(
  '/',
  originCheckMiddleware,
  createReadingValidation,
  handleReadingValidationErrors,
  createReadingHandler
);

router.get(
  '/:id',
  readingIdParamValidation,
  handleReadingValidationErrors,
  getReadingByIdHandler
);

router.put(
  '/:id',
  originCheckMiddleware,
  updateReadingValidation,
  handleReadingValidationErrors,
  updateReadingHandler
);

router.delete(
  '/:id',
  originCheckMiddleware,
  readingIdParamValidation,
  handleReadingValidationErrors,
  deleteReadingHandler
);

export default router;
