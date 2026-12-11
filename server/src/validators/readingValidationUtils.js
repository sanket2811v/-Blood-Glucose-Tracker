import { getTodayDateString, isValidCalendarDate } from '../utils/dateUtils.js';

export const ALLOWED_SLOTS = [
  'MORNING_FASTING',
  'AFTER_BREAKFAST',
  'AFTER_LUNCH',
  'AFTER_DINNER',
];

export const MIN_GLUCOSE_VALUE = 40;
export const MAX_GLUCOSE_VALUE = 600;

/**
 * Validates required fields (date, slot, value) on a reading payload.
 */
export function validateRequiredReadingFields(payload = {}) {
  const errors = [];

  if (
    payload.date === undefined ||
    payload.date === null ||
    (typeof payload.date === 'string' && payload.date.trim() === '')
  ) {
    errors.push({
      field: 'date',
      code: 'REQUIRED_FIELD_MISSING',
      message: 'Date is required.',
    });
  }

  if (
    payload.slot === undefined ||
    payload.slot === null ||
    (typeof payload.slot === 'string' && payload.slot.trim() === '')
  ) {
    errors.push({
      field: 'slot',
      code: 'REQUIRED_FIELD_MISSING',
      message: 'Reading slot is required.',
    });
  }

  if (
    payload.value === undefined ||
    payload.value === null ||
    (typeof payload.value === 'string' && payload.value.trim() === '')
  ) {
    errors.push({
      field: 'value',
      code: 'REQUIRED_FIELD_MISSING',
      message: 'Glucose value is required.',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a glucose reading value:
 * Must be an integer (or complete base-10 integer string) between 40 and 600 inclusive.
 * Rejects booleans, decimals, partially numeric strings (e.g. "105abc"), negatives, and NaN.
 */
export function validateGlucoseValue(rawValue) {
  if (rawValue === undefined || rawValue === null) {
    return {
      valid: false,
      field: 'value',
      code: 'REQUIRED_FIELD_MISSING',
      message: 'Glucose value is required.',
    };
  }

  if (typeof rawValue === 'boolean' || Array.isArray(rawValue) || typeof rawValue === 'object') {
    return {
      valid: false,
      field: 'value',
      code: 'GLUCOSE_VALUE_NOT_INTEGER',
      message: 'Glucose value must be a whole number (no decimals).',
    };
  }

  let normalized;
  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue) || !Number.isInteger(rawValue)) {
      return {
        valid: false,
        field: 'value',
        code: 'GLUCOSE_VALUE_NOT_INTEGER',
        message: 'Glucose value must be a whole number (no decimals).',
      };
    }
    normalized = rawValue;
  } else if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      return {
        valid: false,
        field: 'value',
        code: 'REQUIRED_FIELD_MISSING',
        message: 'Glucose value is required.',
      };
    }
    if (!/^-?\d+$/.test(trimmed)) {
      return {
        valid: false,
        field: 'value',
        code: 'GLUCOSE_VALUE_NOT_INTEGER',
        message: 'Glucose value must be a whole number (no decimals).',
      };
    }
    normalized = Number(trimmed);
  } else {
    return {
      valid: false,
      field: 'value',
      code: 'GLUCOSE_VALUE_NOT_INTEGER',
      message: 'Glucose value must be a whole number (no decimals).',
    };
  }

  if (normalized < MIN_GLUCOSE_VALUE || normalized > MAX_GLUCOSE_VALUE) {
    return {
      valid: false,
      field: 'value',
      code: 'GLUCOSE_OUT_OF_RANGE',
      message: `Glucose value must be between ${MIN_GLUCOSE_VALUE} and ${MAX_GLUCOSE_VALUE} mg/dL.`,
    };
  }

  return {
    valid: true,
    value: normalized,
  };
}

/**
 * Validates that slot is one of the four permitted ReadingSlot enum values.
 */
export function validateReadingSlot(rawSlot) {
  if (rawSlot === undefined || rawSlot === null || String(rawSlot).trim() === '') {
    return {
      valid: false,
      field: 'slot',
      code: 'REQUIRED_FIELD_MISSING',
      message: 'Reading slot is required.',
    };
  }

  if (typeof rawSlot !== 'string' || !ALLOWED_SLOTS.includes(rawSlot.trim())) {
    return {
      valid: false,
      field: 'slot',
      code: 'INVALID_READING_SLOT',
      message:
        'Slot must be one of MORNING_FASTING, AFTER_BREAKFAST, AFTER_LUNCH, AFTER_DINNER.',
    };
  }

  return {
    valid: true,
    value: rawSlot.trim(),
  };
}

/**
 * Validates a reading calendar date (YYYY-MM-DD, real calendar date, not in the future).
 */
export function validateReadingDate(rawDate, { allowFuture = false } = {}) {
  if (rawDate === undefined || rawDate === null || String(rawDate).trim() === '') {
    return {
      valid: false,
      field: 'date',
      code: 'REQUIRED_FIELD_MISSING',
      message: 'Date is required.',
    };
  }

  if (typeof rawDate !== 'string') {
    return {
      valid: false,
      field: 'date',
      code: 'INVALID_DATE_FORMAT',
      message: 'Please provide a valid calendar date (YYYY-MM-DD).',
    };
  }

  const trimmed = rawDate.trim();
  if (!isValidCalendarDate(trimmed)) {
    return {
      valid: false,
      field: 'date',
      code: 'INVALID_DATE_FORMAT',
      message: 'Please provide a valid calendar date (YYYY-MM-DD).',
    };
  }

  if (!allowFuture && trimmed > getTodayDateString()) {
    return {
      valid: false,
      field: 'date',
      code: 'FUTURE_DATE_NOT_ALLOWED',
      message: 'Future dates are not allowed.',
    };
  }

  return {
    valid: true,
    value: trimmed,
  };
}

/**
 * Validates optional date filter parameters (date, startDate, endDate).
 */
export function validateDateRange({ date, startDate, endDate } = {}) {
  const errors = [];

  if (date !== undefined) {
    const res = validateReadingDate(date, { allowFuture: false });
    if (!res.valid) {
      errors.push({ field: 'date', code: res.code, message: res.message });
    }
  }

  if (startDate !== undefined) {
    const res = validateReadingDate(startDate, { allowFuture: false });
    if (!res.valid) {
      errors.push({ field: 'startDate', code: res.code, message: res.message });
    }
  }

  if (endDate !== undefined) {
    const res = validateReadingDate(endDate, { allowFuture: false });
    if (!res.valid) {
      errors.push({ field: 'endDate', code: res.code, message: res.message });
    }
  }

  if (
    startDate &&
    endDate &&
    isValidCalendarDate(startDate.trim()) &&
    isValidCalendarDate(endDate.trim()) &&
    endDate.trim() < startDate.trim()
  ) {
    errors.push({
      field: 'endDate',
      code: 'INVALID_DATE_RANGE',
      message: 'End date cannot be earlier than start date.',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
