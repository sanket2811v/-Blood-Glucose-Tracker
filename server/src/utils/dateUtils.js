/**
 * Centralized application calendar-date & timezone policy.
 * Uses Asia/Kolkata as the canonical user-facing timezone for "today".
 */
export const APP_TIMEZONE = process.env.APP_TIMEZONE || 'Asia/Kolkata';

/**
 * Returns today's calendar date (YYYY-MM-DD) in the configured application timezone.
 */
export function getTodayDateString(timeZone = APP_TIMEZONE) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Checks whether a value is a strict YYYY-MM-DD string representing a real calendar date.
 */
export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Converts a validated YYYY-MM-DD string to a UTC midnight Date for PostgreSQL DATE storage.
 */
export function toUtcDate(dateStr) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

/**
 * Formats a Prisma Date (@db.Date) back to YYYY-MM-DD without timezone shift.
 */
export function formatDateOnly(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}
