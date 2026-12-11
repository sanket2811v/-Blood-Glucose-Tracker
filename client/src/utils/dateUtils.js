export const SLOT_OPTIONS = [
  { value: 'MORNING_FASTING', label: 'Morning (Fasting)' },
  { value: 'AFTER_BREAKFAST', label: 'After Breakfast' },
  { value: 'AFTER_LUNCH', label: 'After Lunch' },
  { value: 'AFTER_DINNER', label: 'After Dinner' },
];

const SLOT_LABEL_MAP = Object.fromEntries(
  SLOT_OPTIONS.map((opt) => [opt.value, opt.label])
);

export function getSlotLabel(slot) {
  return SLOT_LABEL_MAP[slot] || slot;
}

/**
 * Returns today's calendar date in YYYY-MM-DD using the application's
 * canonical Asia/Kolkata timezone policy (matching backend validation).
 */
export function getLocalTodayDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Formats a YYYY-MM-DD calendar date string for display without timezone shift.
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const localDate = new Date(year, month - 1, day);
  return localDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
