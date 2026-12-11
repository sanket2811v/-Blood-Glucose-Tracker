import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '50';

const { default: prisma } = await import('../src/config/prisma.js');
const { createApp } = await import('../src/app.js');
const { AUTH_COOKIE_NAME } = await import('../src/utils/generateToken.js');
const { getTodayDateString } = await import('../src/utils/dateUtils.js');
const { getMonthToDateRange, getPreviousMonthRange } = await import(
  '../src/utils/reportDateUtils.js'
);
const { computeStatistics, getPreviousMonthReport } = await import(
  '../src/services/reportService.js'
);

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPrefix = `test_reports_${runId}_`;
const userAEmail = `${emailPrefix}usera@example.com`;
const userBEmail = `${emailPrefix}userb@example.com`;

let app;
let cookieA;
let cookieB;
let userAId;
let userBId;

function extractCookiePair(setCookieHeader, cookieName) {
  if (!Array.isArray(setCookieHeader)) return '';
  const match = setCookieHeader.find((c) => c.startsWith(`${cookieName}=`));
  return match ? match.split(';')[0] : '';
}

function addDays(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

beforeAll(async () => {
  app = await createApp();

  const regA = await request(app).post('/api/auth/register').send({
    name: 'Report User A',
    email: userAEmail,
    password: 'SecurePass123',
  });
  userAId = regA.body.user.id;
  cookieA = extractCookiePair(regA.headers['set-cookie'], AUTH_COOKIE_NAME);

  const regB = await request(app).post('/api/auth/register').send({
    name: 'Report User B',
    email: userBEmail,
    password: 'SecurePass123',
  });
  userBId = regB.body.user.id;
  cookieB = extractCookiePair(regB.headers['set-cookie'], AUTH_COOKIE_NAME);

  // Seed User A readings across Oct, Nov, Dec 2026 (using safe historical dates relative to 2026-12-11)
  const postA = (date, slot, value) =>
    request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date, slot, value });

  // 2026-11-10: 4 readings inserted out of slot order -> 100, 120, 130, 150 (avg 125.0)
  await postA('2026-11-10', 'AFTER_DINNER', 150);
  await postA('2026-11-10', 'MORNING_FASTING', 100);
  await postA('2026-11-10', 'AFTER_LUNCH', 130);
  await postA('2026-11-10', 'AFTER_BREAKFAST', 120);

  // 2026-11-01 & 2026-11-15 & 2026-11-30 for Month-to-date boundary checks
  await postA('2026-11-01', 'MORNING_FASTING', 80);
  await postA('2026-11-15', 'MORNING_FASTING', 200);
  await postA('2026-11-30', 'AFTER_DINNER', 220);

  // 2026-10-31 (before Nov) & 2026-12-01 (after Nov)
  await postA('2026-10-31', 'MORNING_FASTING', 300);
  await postA('2026-12-01', 'MORNING_FASTING', 310);

  // User B reading on 2026-11-10 (must never leak into User A's reports)
  await request(app)
    .post('/api/readings')
    .set('Cookie', [cookieB])
    .send({ date: '2026-11-10', slot: 'MORNING_FASTING', value: 450 });
});

afterAll(async () => {
  await prisma.user.deleteMany({
    where: {
      email: {
        startsWith: emailPrefix,
      },
    },
  });
  await prisma.$disconnect();
});

describe('Phase 6 – Reports & Analytics APIs', () => {
  const today = getTodayDateString();
  const tomorrow = addDays(today, 1);

  it('Security: rejects unauthenticated report requests with HTTP 401', async () => {
    const r1 = await request(app).get('/api/reports/daily?date=2026-11-10');
    const r2 = await request(app).get(
      '/api/reports/month-to-date?date=2026-11-15'
    );
    const r3 = await request(app).get('/api/reports/previous-month');

    expect(r1.status).toBe(401);
    expect(r2.status).toBe(401);
    expect(r3.status).toBe(401);
  });

  it('Date utilities: handles MTD, Jan->Dec transition, 28-day Feb, and 29-day leap Feb', () => {
    expect(getMonthToDateRange('2026-12-11')).toEqual({
      startDate: '2026-12-01',
      endDate: '2026-12-11',
    });

    expect(getPreviousMonthRange('2026-12-11')).toEqual({
      month: 11,
      year: 2026,
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    });

    expect(getPreviousMonthRange('2027-01-05')).toEqual({
      month: 12,
      year: 2026,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });

    expect(getPreviousMonthRange('2025-03-10')).toEqual({
      month: 2,
      year: 2025,
      startDate: '2025-02-01',
      endDate: '2025-02-28',
    });

    expect(getPreviousMonthRange('2024-03-10')).toEqual({
      month: 2,
      year: 2024,
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    });
  });

  it('Statistics: computes whole-number average, 1-decimal rounding, and null on empty set', () => {
    expect(computeStatistics([])).toEqual({
      totalReadings: 0,
      highestReading: null,
      lowestReading: null,
      averageReading: null,
    });

    expect(
      computeStatistics([{ value: 100 }, { value: 120 }, { value: 121 }])
    ).toEqual({
      totalReadings: 3,
      highestReading: 121,
      lowestReading: 100,
      averageReading: 113.7,
    });
  });

  it('Daily Report: returns accurate stats, slot order, empty state, validation, and user isolation', async () => {
    const res = await request(app)
      .get(`/api/reports/daily?date=2026-11-10&userId=${userBId}`)
      .set('Cookie', [cookieA]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      reportType: 'DAILY',
      date: '2026-11-10',
      totalReadings: 4,
      highestReading: 150,
      lowestReading: 100,
      averageReading: 125,
    });
    expect(res.body.data.readings.map((r) => r.slot)).toEqual([
      'MORNING_FASTING',
      'AFTER_BREAKFAST',
      'AFTER_LUNCH',
      'AFTER_DINNER',
    ]);

    // Empty date
    const emptyRes = await request(app)
      .get('/api/reports/daily?date=2026-11-02')
      .set('Cookie', [cookieA]);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.data).toMatchObject({
      reportType: 'DAILY',
      date: '2026-11-02',
      totalReadings: 0,
      highestReading: null,
      lowestReading: null,
      averageReading: null,
      readings: [],
    });

    // Validation errors
    const missingDate = await request(app)
      .get('/api/reports/daily')
      .set('Cookie', [cookieA]);
    expect(missingDate.status).toBe(400);

    const invalidDate = await request(app)
      .get('/api/reports/daily?date=2026-02-30')
      .set('Cookie', [cookieA]);
    expect(invalidDate.status).toBe(400);

    const futureDate = await request(app)
      .get(`/api/reports/daily?date=${tomorrow}`)
      .set('Cookie', [cookieA]);
    expect(futureDate.status).toBe(400);
  });

  it('Month-to-Date Report: handles 1st day, mid-month, last day, exclusions, empty, and future date', async () => {
    // 1st day of month
    const firstDay = await request(app)
      .get('/api/reports/month-to-date?date=2026-11-01')
      .set('Cookie', [cookieA]);
    expect(firstDay.status).toBe(200);
    expect(firstDay.body.data).toMatchObject({
      reportType: 'MONTH_TO_DATE',
      startDate: '2026-11-01',
      endDate: '2026-11-01',
      totalReadings: 1,
      highestReading: 80,
      lowestReading: 80,
      averageReading: 80,
    });

    // Mid-month (2026-11-01 .. 2026-11-15 -> 80, 100, 120, 130, 150, 200 => sum=780, avg=130.0)
    const midMonth = await request(app)
      .get('/api/reports/month-to-date?date=2026-11-15')
      .set('Cookie', [cookieA]);
    expect(midMonth.status).toBe(200);
    expect(midMonth.body.data).toMatchObject({
      startDate: '2026-11-01',
      endDate: '2026-11-15',
      totalReadings: 6,
      highestReading: 200,
      lowestReading: 80,
      averageReading: 130,
    });

    // Last day of month (adds 220 -> sum=1000, count=7, avg=142.9)
    const lastDay = await request(app)
      .get('/api/reports/month-to-date?date=2026-11-30')
      .set('Cookie', [cookieA]);
    expect(lastDay.status).toBe(200);
    expect(lastDay.body.data).toMatchObject({
      startDate: '2026-11-01',
      endDate: '2026-11-30',
      totalReadings: 7,
      highestReading: 220,
      lowestReading: 80,
      averageReading: 142.9,
    });

    // Empty month
    const emptyMtd = await request(app)
      .get('/api/reports/month-to-date?date=2025-05-15')
      .set('Cookie', [cookieA]);
    expect(emptyMtd.status).toBe(200);
    expect(emptyMtd.body.data.totalReadings).toBe(0);
    expect(emptyMtd.body.data.averageReading).toBeNull();

    // Future date rejected
    const futureMtd = await request(app)
      .get(`/api/reports/month-to-date?date=${tomorrow}`)
      .set('Cookie', [cookieA]);
    expect(futureMtd.status).toBe(400);
  });

  it('Previous-Month Report: resolves previous month, isolates users, and returns null stats when empty', async () => {
    const resA = await request(app)
      .get('/api/reports/previous-month')
      .set('Cookie', [cookieA]);

    expect(resA.status).toBe(200);
    expect(resA.body.success).toBe(true);
    expect(resA.body.data.reportType).toBe('PREVIOUS_MONTH');

    const expectedRange = getPreviousMonthRange(today);
    expect(resA.body.data.month).toBe(expectedRange.month);
    expect(resA.body.data.year).toBe(expectedRange.year);
    expect(resA.body.data.startDate).toBe(expectedRange.startDate);
    expect(resA.body.data.endDate).toBe(expectedRange.endDate);

    // If current month is Dec 2026, Nov 2026 has 7 readings for User A and 1 reading (450) for User B
    const resB = await request(app)
      .get('/api/reports/previous-month')
      .set('Cookie', [cookieB]);
    expect(resB.status).toBe(200);

    // Verify Jan -> Dec transition against seeded 2026-12-01 reading
    const janTransition = await getPreviousMonthReport(userAId, '2027-01-05');
    expect(janTransition.data).toMatchObject({
      month: 12,
      year: 2026,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      totalReadings: 1,
      highestReading: 310,
      lowestReading: 310,
      averageReading: 310,
    });

    // Empty previous month for User B in Jan->Dec transition
    const emptyPrev = await getPreviousMonthReport(userBId, '2027-01-05');
    expect(emptyPrev.data).toMatchObject({
      totalReadings: 0,
      highestReading: null,
      lowestReading: null,
      averageReading: null,
      readings: [],
    });
  });
});
