import { getTodayDateString } from './dateUtils.js';

/**
 * Given a validated YYYY-MM-DD date, returns the month-to-date range:
 * from the 1st of that month through the selected date (inclusive).
 */
export function getMonthToDateRange(dateStr) {
  const [yearStr, monthStr] = dateStr.split('-');
  return {
    startDate: `${yearStr}-${monthStr}-01`,
    endDate: dateStr,
  };
}

/**
 * Given a reference YYYY-MM-DD date (defaults to today in APP_TIMEZONE),
 * returns the complete previous calendar month's range, handling January->December
 * year transitions and leap-year Februarys accurately.
 */
export function getPreviousMonthRange(referenceDateStr = getTodayDateString()) {
  const [yearStr, monthStr] = referenceDateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr); // 1-12

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;

  // Day 0 of (prevMonth) in 0-indexed month args is the last day of prevMonth
  const lastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  const paddedMonth = String(prevMonth).padStart(2, '0');
  const paddedLastDay = String(lastDay).padStart(2, '0');

  return {
    month: prevMonth,
    year: prevYear,
    startDate: `${prevYear}-${paddedMonth}-01`,
    endDate: `${prevYear}-${paddedMonth}-${paddedLastDay}`,
  };
}
