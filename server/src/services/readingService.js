import prisma from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { formatDateOnly, toUtcDate } from '../utils/dateUtils.js';

const SLOT_ORDER = {
  MORNING_FASTING: 1,
  AFTER_BREAKFAST: 2,
  AFTER_LUNCH: 3,
  AFTER_DINNER: 4,
};

const MAX_DAILY_READINGS = 4;

function formatReading(reading) {
  return {
    id: reading.id,
    userId: reading.userId,
    date: formatDateOnly(reading.date),
    slot: reading.slot,
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

/**
 * Acquires a PostgreSQL transaction-scoped advisory lock for (userId, date).
 * Serializes concurrent writes for the same user and calendar day without
 * blocking other users or dates, and releases automatically on commit/rollback.
 */
async function acquireUserDateLock(tx, userId, dateStr) {
  const lockKey = `reading:${userId}:${dateStr}`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;
}

/**
 * Creates a glucose reading for the authenticated user inside a transaction
 * protected by a per-user/per-date advisory lock and DB unique constraint.
 */
export async function createReading(userId, { date, slot, value }) {
  const targetDate = toUtcDate(date);

  try {
    const created = await prisma.$transaction(async (tx) => {
      await acquireUserDateLock(tx, userId, date);

      const existingSlot = await tx.glucoseReading.findUnique({
        where: {
          userId_date_slot: {
            userId,
            date: targetDate,
            slot,
          },
        },
        select: { id: true },
      });

      if (existingSlot) {
        throw new AppError(
          'You already have a reading for this slot on the selected date.',
          409,
          'DUPLICATE_READING_SLOT',
          [
            {
              field: 'slot',
              code: 'DUPLICATE_READING_SLOT',
              message:
                'You already have a reading for this slot on the selected date.',
            },
          ]
        );
      }

      const dailyCount = await tx.glucoseReading.count({
        where: {
          userId,
          date: targetDate,
        },
      });

      if (dailyCount >= MAX_DAILY_READINGS) {
        throw new AppError(
          'Maximum of four readings per day reached for the selected date.',
          409,
          'DAILY_READING_LIMIT_EXCEEDED',
          [
            {
              field: 'date',
              code: 'DAILY_READING_LIMIT_EXCEEDED',
              message:
                'Maximum of four readings per day reached for the selected date.',
            },
          ]
        );
      }

      return tx.glucoseReading.create({
        data: {
          userId,
          date: targetDate,
          slot,
          value,
        },
      });
    });

    return formatReading(created);
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(
        'You already have a reading for this slot on the selected date.',
        409,
        'DUPLICATE_READING_SLOT',
        [
          {
            field: 'slot',
            code: 'DUPLICATE_READING_SLOT',
            message:
              'You already have a reading for this slot on the selected date.',
          },
        ]
      );
    }
    throw error;
  }
}

/**
 * Retrieves readings scoped strictly to userId with optional date/slot filters.
 * Sorted by date descending, then logical slot order ascending.
 */
export async function getReadings(
  userId,
  { date, startDate, endDate, slot } = {}
) {
  const where = { userId };

  if (date) {
    where.date = toUtcDate(date);
  } else if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = toUtcDate(startDate);
    if (endDate) where.date.lte = toUtcDate(endDate);
  }

  if (slot) {
    where.slot = slot;
  }

  const readings = await prisma.glucoseReading.findMany({
    where,
    orderBy: [{ date: 'desc' }, { createdAt: 'asc' }],
  });

  const formatted = readings.map(formatReading);

  formatted.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    return (SLOT_ORDER[a.slot] || 99) - (SLOT_ORDER[b.slot] || 99);
  });

  return formatted;
}

/**
 * Retrieves a single reading only if it belongs to userId.
 */
export async function getReadingById(userId, id) {
  const reading = await prisma.glucoseReading.findFirst({
    where: { id, userId },
  });

  if (!reading) {
    throw new AppError(
      'Glucose reading not found.',
      404,
      'READING_NOT_FOUND'
    );
  }

  return formatReading(reading);
}

/**
 * Updates a reading owned by userId inside a transaction protected by
 * per-user/per-date advisory lock(s), excluding the edited record from daily count.
 */
export async function updateReading(userId, id, { date, slot, value }) {
  const targetDate = toUtcDate(date);

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.glucoseReading.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        throw new AppError(
          'Glucose reading not found.',
          404,
          'READING_NOT_FOUND'
        );
      }

      const existingDateStr = formatDateOnly(existing.date);
      const datesToLock =
        existingDateStr === date
          ? [date]
          : [existingDateStr, date].sort();

      for (const lockDate of datesToLock) {
        await acquireUserDateLock(tx, userId, lockDate);
      }

      const conflictingSlot = await tx.glucoseReading.findFirst({
        where: {
          userId,
          date: targetDate,
          slot,
          id: { not: id },
        },
        select: { id: true },
      });

      if (conflictingSlot) {
        throw new AppError(
          'You already have a reading for this slot on the selected date.',
          409,
          'DUPLICATE_READING_SLOT',
          [
            {
              field: 'slot',
              code: 'DUPLICATE_READING_SLOT',
              message:
                'You already have a reading for this slot on the selected date.',
            },
          ]
        );
      }

      const targetDateCount = await tx.glucoseReading.count({
        where: {
          userId,
          date: targetDate,
          id: { not: id },
        },
      });

      if (targetDateCount >= MAX_DAILY_READINGS) {
        throw new AppError(
          'Maximum of four readings per day reached for the selected date.',
          409,
          'DAILY_READING_LIMIT_EXCEEDED',
          [
            {
              field: 'date',
              code: 'DAILY_READING_LIMIT_EXCEEDED',
              message:
                'Maximum of four readings per day reached for the selected date.',
            },
          ]
        );
      }

      return tx.glucoseReading.update({
        where: { id },
        data: {
          date: targetDate,
          slot,
          value,
        },
      });
    });

    return formatReading(updated);
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new AppError(
        'You already have a reading for this slot on the selected date.',
        409,
        'DUPLICATE_READING_SLOT',
        [
          {
            field: 'slot',
            code: 'DUPLICATE_READING_SLOT',
            message:
              'You already have a reading for this slot on the selected date.',
          },
        ]
      );
    }
    if (error?.code === 'P2025') {
      throw new AppError(
        'Glucose reading not found.',
        404,
        'READING_NOT_FOUND'
      );
    }
    throw error;
  }
}

/**
 * Deletes a reading owned by userId.
 */
export async function deleteReading(userId, id) {
  const existing = await prisma.glucoseReading.findFirst({
    where: { id, userId },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(
      'Glucose reading not found.',
      404,
      'READING_NOT_FOUND'
    );
  }

  try {
    await prisma.glucoseReading.delete({
      where: { id },
    });
  } catch (error) {
    if (error?.code === 'P2025') {
      throw new AppError(
        'Glucose reading not found.',
        404,
        'READING_NOT_FOUND'
      );
    }
    throw error;
  }
}
