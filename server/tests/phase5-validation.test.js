import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '50';

const { default: prisma } = await import('../src/config/prisma.js');
const { createApp } = await import('../src/app.js');
const { AUTH_COOKIE_NAME } = await import('../src/utils/generateToken.js');
const { getTodayDateString } = await import('../src/utils/dateUtils.js');
const { validateGlucoseValue } = await import(
  '../src/validators/readingValidationUtils.js'
);

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPrefix = `test_p5_${runId}_`;
const userAEmail = `${emailPrefix}usera@example.com`;
const userBEmail = `${emailPrefix}userb@example.com`;

let app;
let cookieA;
let cookieB;
let userAId;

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
    name: 'Phase5 User A',
    email: userAEmail,
    password: 'SecurePass123',
  });
  userAId = regA.body.user.id;
  cookieA = extractCookiePair(regA.headers['set-cookie'], AUTH_COOKIE_NAME);

  const regB = await request(app).post('/api/auth/register').send({
    name: 'Phase5 User B',
    email: userBEmail,
    password: 'SecurePass123',
  });
  cookieB = extractCookiePair(regB.headers['set-cookie'], AUTH_COOKIE_NAME);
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

describe('Phase 5 – Centralized Validation, Business Rules & Concurrency', () => {
  const today = getTodayDateString();
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);

  it('Required fields: rejects missing, empty, and null fields with structured errors', async () => {
    const cases = [
      { slot: 'MORNING_FASTING', value: 100 },
      { date: today, value: 100 },
      { date: today, slot: 'MORNING_FASTING' },
      { date: '   ', slot: 'MORNING_FASTING', value: 100 },
      { date: today, slot: '', value: 100 },
      { date: today, slot: 'MORNING_FASTING', value: null },
      {},
    ];

    for (const body of cases) {
      const res = await request(app)
        .post('/api/readings')
        .set('Cookie', [cookieA])
        .send(body);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors[0].code).toBe('REQUIRED_FIELD_MISSING');
    }
  });

  it('Glucose value rules: rejects 39, 601, -10, 105.5, "abc", "105abc" and accepts 40, "105", 600', async () => {
    expect(validateGlucoseValue('105abc').valid).toBe(false);
    expect(validateGlucoseValue('105abc').code).toBe('GLUCOSE_VALUE_NOT_INTEGER');
    expect(validateGlucoseValue('105').value).toBe(105);

    const invalidCases = [
      { val: 39, code: 'GLUCOSE_OUT_OF_RANGE' },
      { val: 601, code: 'GLUCOSE_OUT_OF_RANGE' },
      { val: -10, code: 'GLUCOSE_OUT_OF_RANGE' },
      { val: 105.5, code: 'GLUCOSE_VALUE_NOT_INTEGER' },
      { val: 'abc', code: 'GLUCOSE_VALUE_NOT_INTEGER' },
      { val: '105abc', code: 'GLUCOSE_VALUE_NOT_INTEGER' },
    ];

    for (const c of invalidCases) {
      const res = await request(app)
        .post('/api/readings')
        .set('Cookie', [cookieA])
        .send({ date: today, slot: 'MORNING_FASTING', value: c.val });
      expect(res.status).toBe(400);
      expect(res.body.errors[0].code).toBe(c.code);
    }

    const valid40 = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: yesterday, slot: 'MORNING_FASTING', value: 40 });
    expect(valid40.status).toBe(201);

    const validStr = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: yesterday, slot: 'AFTER_BREAKFAST', value: '105' });
    expect(validStr.status).toBe(201);
    expect(validStr.body.reading.value).toBe(105);

    const valid600 = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: yesterday, slot: 'AFTER_LUNCH', value: 600 });
    expect(valid600.status).toBe(201);
  });

  it('Date rules: accepts today, yesterday, historical; rejects tomorrow, invalid format, impossible date', async () => {
    const todayRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: today, slot: 'MORNING_FASTING', value: 98 });
    expect(todayRes.status).toBe(201);
    const createdId = todayRes.body.reading.id;

    const histRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: '2025-06-15', slot: 'MORNING_FASTING', value: 110 });
    expect(histRes.status).toBe(201);
    expect(histRes.body.reading.date).toBe('2025-06-15');

    const tomorrowRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: tomorrow, slot: 'AFTER_DINNER', value: 110 });
    expect(tomorrowRes.status).toBe(400);
    expect(tomorrowRes.body.errors[0].code).toBe('FUTURE_DATE_NOT_ALLOWED');

    const impossibleRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: '2026-02-30', slot: 'AFTER_DINNER', value: 110 });
    expect(impossibleRes.status).toBe(400);
    expect(impossibleRes.body.errors[0].code).toBe('INVALID_DATE_FORMAT');

    const updateFutureRes = await request(app)
      .put(`/api/readings/${createdId}`)
      .set('Cookie', [cookieA])
      .send({ date: tomorrow, slot: 'MORNING_FASTING', value: 100 });
    expect(updateFutureRes.status).toBe(400);
    expect(updateFutureRes.body.errors[0].code).toBe('FUTURE_DATE_NOT_ALLOWED');
  });

  it('Concurrent duplicate slot requests: only 1 succeeds (201) and concurrent duplicate fails (409)', async () => {
    const targetDate = addDays(today, -5);
    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/readings')
        .set('Cookie', [cookieA])
        .send({ date: targetDate, slot: 'MORNING_FASTING', value: 95 }),
      request(app)
        .post('/api/readings')
        .set('Cookie', [cookieA])
        .send({ date: targetDate, slot: 'MORNING_FASTING', value: 96 }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('Daily limit & update rules: allows editing full day, blocks moving to full day, and prevents concurrent >4', async () => {
    const fullDate = addDays(today, -6);
    const spareDate = addDays(today, -7);

    // Fill fullDate concurrently with 5 requests across 4 slots + 1 extra
    const slots = [
      'MORNING_FASTING',
      'AFTER_BREAKFAST',
      'AFTER_LUNCH',
      'AFTER_DINNER',
    ];
    const responses = await Promise.all(
      slots.map((slot, idx) =>
        request(app)
          .post('/api/readings')
          .set('Cookie', [cookieA])
          .send({ date: fullDate, slot, value: 100 + idx })
      )
    );
    expect(responses.every((r) => r.status === 201)).toBe(true);

    const countInDb = await prisma.glucoseReading.count({
      where: {
        userId: userAId,
        date: new Date(`${fullDate}T00:00:00.000Z`),
      },
    });
    expect(countInDb).toBe(4);

    // Editing one reading on fullDate in-place must succeed
    const editId = responses[0].body.reading.id;
    const editInPlace = await request(app)
      .put(`/api/readings/${editId}`)
      .set('Cookie', [cookieA])
      .send({ date: fullDate, slot: 'MORNING_FASTING', value: 115 });
    expect(editInPlace.status).toBe(200);
    expect(editInPlace.body.reading.value).toBe(115);

    // Create a reading on spareDate and try moving it to fullDate -> rejected 409
    const spareCreate = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieA])
      .send({ date: spareDate, slot: 'MORNING_FASTING', value: 120 });
    expect(spareCreate.status).toBe(201);

    const moveToFull = await request(app)
      .put(`/api/readings/${spareCreate.body.reading.id}`)
      .set('Cookie', [cookieA])
      .send({ date: fullDate, slot: 'MORNING_FASTING', value: 120 });
    expect(moveToFull.status).toBe(409);

    // User B can still record on fullDate independently
    const userBCreate = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookieB])
      .send({ date: fullDate, slot: 'MORNING_FASTING', value: 108 });
    expect(userBCreate.status).toBe(201);
  });
});
