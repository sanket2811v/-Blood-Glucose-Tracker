import prisma from '../config/prisma.js';
import { formatDateOnly, getTodayDateString, toUtcDate } from '../utils/dateUtils.js';
import {
  getMonthToDateRange,
  getPreviousMonthRange,
} from '../utils/reportDateUtils.js';

const SLOT_ORDER = {
  MORNING_FASTING: 1,
  AFTER_BREAKFAST: 2,
  AFTER_LUNCH: 3,
  AFTER_DINNER: 4,
};

function formatReading(reading) {
  return {
    id: reading.id,
    date: formatDateOnly(reading.date),
    slot: reading.slot,
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

function sortReadingsForReport(readings) {
  return readings
    .map(formatReading)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return a.date < b.date ? -1 : 1;
      }
      return (SLOT_ORDER[a.slot] || 99) - (SLOT_ORDER[b.slot] || 99);
    });
}

/**
 * Computes exact statistics over the filtered readings array.
 * Returns null for min/max/average when totalReadings === 0.
 */
export function computeStatistics(readings) {
  const totalReadings = readings.length;
  if (totalReadings === 0) {
    return {
      totalReadings: 0,
      highestReading: null,
      lowestReading: null,
      averageReading: null,
    };
  }

  let sum = 0;
  let highestReading = readings[0].value;
  let lowestReading = readings[0].value;

  for (const r of readings) {
    sum += r.value;
    if (r.value > highestReading) highestReading = r.value;
    if (r.value < lowestReading) lowestReading = r.value;
  }

  const averageReading = Math.round((sum / totalReadings) * 10) / 10;

  return {
    totalReadings,
    highestReading,
    lowestReading,
    averageReading,
  };
}

/**
 * Daily report for the authenticated user on a single calendar date.
 */
export async function getDailyReport(userId, dateStr) {
  const rows = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: toUtcDate(dateStr),
    },
  });

  const readings = sortReadingsForReport(rows);
  const stats = computeStatistics(readings);

  return {
    message:
      stats.totalReadings === 0
        ? 'No glucose readings found for the selected date.'
        : 'Daily report retrieved successfully',
    data: {
      reportType: 'DAILY',
      date: dateStr,
      ...stats,
      readings,
    },
  };
}

/**
 * Month-to-date report for the authenticated user from the 1st of the
 * selected date's month through the selected date (inclusive).
 */
export async function getMonthToDateReport(userId, dateStr) {
  const { startDate, endDate } = getMonthToDateRange(dateStr);

  const rows = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: {
        gte: toUtcDate(startDate),
        lte: toUtcDate(endDate),
      },
    },
  });

  const readings = sortReadingsForReport(rows);
  const stats = computeStatistics(readings);

  return {
    message:
      stats.totalReadings === 0
        ? 'No glucose readings found for the month-to-date period.'
        : 'Month-to-date report retrieved successfully',
    data: {
      reportType: 'MONTH_TO_DATE',
      startDate,
      endDate,
      ...stats,
      readings,
    },
  };
}

/**
 * Previous-month report for the authenticated user, automatically resolving
 * the previous calendar month using the centralized application timezone.
 */
export async function getPreviousMonthReport(
  userId,
  referenceDateStr = getTodayDateString()
) {
  const { month, year, startDate, endDate } =
    getPreviousMonthRange(referenceDateStr);

  const rows = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: {
        gte: toUtcDate(startDate),
        lte: toUtcDate(endDate),
      },
    },
  });

  const readings = sortReadingsForReport(rows);
  const stats = computeStatistics(readings);

  return {
    message:
      stats.totalReadings === 0
        ? 'No glucose readings found for the previous month.'
        : 'Previous-month report retrieved successfully',
    data: {
      reportType: 'PREVIOUS_MONTH',
      month,
      year,
      startDate,
      endDate,
      ...stats,
      readings,
    },
  };
}
