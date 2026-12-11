import { param, query, validationResult } from 'express-validator';
import {
  ALLOWED_SLOTS,
  validateDateRange,
  validateGlucoseValue,
  validateReadingDate,
  validateReadingSlot,
} from './readingValidationUtils.js';

export { ALLOWED_SLOTS };

export const readingIdParamValidation = [
  param('id').isUUID().withMessage('Invalid reading ID format.'),
];

/**
 * Middleware that validates and normalizes reading body fields using the
 * centralized business validation utilities.
 */
export const validateReadingBody = (req, res, next) => {
  const { date, slot, value } = req.body || {};
  const errors = [];

  const dateRes = validateReadingDate(date, { allowFuture: false });
  if (!dateRes.valid) {
    errors.push({
      field: dateRes.field,
      code: dateRes.code,
      message: dateRes.message,
    });
  }

  const slotRes = validateReadingSlot(slot);
  if (!slotRes.valid) {
    errors.push({
      field: slotRes.field,
      code: slotRes.code,
      message: slotRes.message,
    });
  }

  const valueRes = validateGlucoseValue(value);
  if (!valueRes.valid) {
    errors.push({
      field: valueRes.field,
      code: valueRes.code,
      message: valueRes.message,
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0].message,
      errors,
    });
  }

  // Normalize validated values; never trust client-supplied userId
  req.body = {
    date: dateRes.value,
    slot: slotRes.value,
    value: valueRes.value,
  };

  return next();
};

export const createReadingValidation = [validateReadingBody];

export const updateReadingValidation = [
  ...readingIdParamValidation,
  (req, res, next) => {
    const paramErrors = validationResult(req);
    if (!paramErrors.isEmpty()) {
      const first = paramErrors.array()[0];
      return res.status(400).json({
        success: false,
        message: first.msg,
        errors: [
          {
            field: first.path,
            code: 'VALIDATION_ERROR',
            message: first.msg,
          },
        ],
      });
    }
    return next();
  },
  validateReadingBody,
];

export const getReadingsQueryValidation = [
  query('slot')
    .optional()
    .isIn(ALLOWED_SLOTS)
    .withMessage('Invalid slot filter.'),
  (req, res, next) => {
    const slotErrors = validationResult(req);
    const errors = [];

    if (!slotErrors.isEmpty()) {
      for (const err of slotErrors.array()) {
        errors.push({
          field: err.path,
          code: 'INVALID_READING_SLOT',
          message: err.msg,
        });
      }
    }

    const rangeRes = validateDateRange({
      date: req.query?.date,
      startDate: req.query?.startDate,
      endDate: req.query?.endDate,
    });

    if (!rangeRes.valid) {
      errors.push(...rangeRes.errors);
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0].message,
        errors,
      });
    }

    return next();
  },
];

export const handleReadingValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      code: 'VALIDATION_ERROR',
      message: err.msg,
    }));
    return res.status(400).json({
      success: false,
      message: formattedErrors[0].message,
      errors: formattedErrors,
    });
  }
  return next();
};
