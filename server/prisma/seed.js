import prisma from '../src/config/prisma.js';
import { getTodayDateString, toUtcDate } from '../src/utils/dateUtils.js';
import { hashPassword } from '../src/utils/passwordUtils.js';

const DEMO_EMAIL = 'demo@example.com';
const DEMO_NAME = 'Sweety Demo User';

function shiftCalendarDate(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return dt.toISOString().slice(0, 10);
}

async function seed() {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword) {
    console.error(
      'SEED_DEMO_PASSWORD is not set in .env. Set a local demonstration password before running db:seed.'
    );
    process.exit(1);
  }

  const hashedPassword = await hashPassword(demoPassword);

  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      name: DEMO_NAME,
    },
    create: {
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const today = getTodayDateString();
  const yesterday = shiftCalendarDate(today, -1);
  const twoDaysAgo = shiftCalendarDate(today, -2);
  const prevMonthDate = shiftCalendarDate(today, -32);

  const sampleReadings = [
    { date: today, slot: 'MORNING_FASTING', value: 96 },
    { date: today, slot: 'AFTER_BREAKFAST', value: 132 },
    { date: yesterday, slot: 'MORNING_FASTING', value: 92 },
    { date: yesterday, slot: 'AFTER_BREAKFAST', value: 128 },
    { date: yesterday, slot: 'AFTER_LUNCH', value: 141 },
    { date: yesterday, slot: 'AFTER_DINNER', value: 135 },
    { date: twoDaysAgo, slot: 'MORNING_FASTING', value: 99 },
    { date: twoDaysAgo, slot: 'AFTER_LUNCH', value: 148 },
    { date: prevMonthDate, slot: 'MORNING_FASTING', value: 101 },
    { date: prevMonthDate, slot: 'AFTER_DINNER', value: 152 },
  ];

  let upsertedCount = 0;
  for (const item of sampleReadings) {
    const targetDate = toUtcDate(item.date);
    await prisma.glucoseReading.upsert({
      where: {
        userId_date_slot: {
          userId: demoUser.id,
          date: targetDate,
          slot: item.slot,
        },
      },
      update: {
        value: item.value,
      },
      create: {
        userId: demoUser.id,
        date: targetDate,
        slot: item.slot,
        value: item.value,
      },
    });
    upsertedCount += 1;
  }

  console.log(
    `Seed completed safely for ${demoUser.email} (${upsertedCount} deterministic readings upserted).`
  );
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
