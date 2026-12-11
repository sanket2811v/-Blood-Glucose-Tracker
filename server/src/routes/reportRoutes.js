import { Router } from 'express';
import {
  getDailyReportHandler,
  getMonthToDateReportHandler,
  getPreviousMonthReportHandler,
} from '../controllers/reportController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateReportDateQuery } from '../validators/reportValidator.js';

const router = Router();

router.use(authMiddleware);

router.get('/daily', validateReportDateQuery, getDailyReportHandler);
router.get(
  '/month-to-date',
  validateReportDateQuery,
  getMonthToDateReportHandler
);
router.get('/previous-month', getPreviousMonthReportHandler);

export default router;
