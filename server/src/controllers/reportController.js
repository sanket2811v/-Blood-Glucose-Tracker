import {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} from '../services/reportService.js';

export const getDailyReportHandler = async (req, res, next) => {
  try {
    const result = await getDailyReport(req.user.id, req.validatedDate);
    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    return next(error);
  }
};

export const getMonthToDateReportHandler = async (req, res, next) => {
  try {
    const result = await getMonthToDateReport(req.user.id, req.validatedDate);
    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    return next(error);
  }
};

export const getPreviousMonthReportHandler = async (req, res, next) => {
  try {
    const result = await getPreviousMonthReport(req.user.id);
    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    return next(error);
  }
};
