import { validateReadingDate } from './readingValidationUtils.js';

/**
 * Validates required non-future YYYY-MM-DD `date` query parameter
 * for daily and month-to-date report endpoints.
 */
export const validateReportDateQuery = (req, res, next) => {
  const rawDate = req.query?.date;
  const result = validateReadingDate(rawDate, { allowFuture: false });

  if (!result.valid) {
    return res.status(400).json({
      success: false,
      message: result.message,
      errors: [
        {
          field: 'date',
          code: result.code,
          message: result.message,
        },
      ],
    });
  }

  req.validatedDate = result.value;
  return next();
};
