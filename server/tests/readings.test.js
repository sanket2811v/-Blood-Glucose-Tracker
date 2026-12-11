import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '50';

const { default: prisma } = await import('../src/config/prisma.js');
const { createApp } = await import('../src/app.js');
const { AUTH_COOKIE_NAME } = await import('../src/utils/generateToken.js');

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPrefix = `test_readings_${runId}_`;
const userAEmail = `${emailPrefix}usera@example.com`;
const userBEmail = `${emailPrefix}userb@example.com`;

let app;
let userACookie;
let userBCookie;
let userAId;
let userBId;

function extractCookiePair(setCookieHeader, cookieName) {
  if (!Array.isArray(setCookieHeader)) return '';
  const match = setCookieHeader.find((c) => c.startsWith(`${cookieName}=`));
  return match ? match.split(';')[0] : '';
}

beforeAll(async () => {
  app = await createApp();

  const regA = await request(app).post('/api/auth/register').send({
    name: 'User A',
    email: userAEmail,
    password: 'SecurePass123',
  });
  userAId = regA.body.user.id;
  userACookie = extractCookiePair(regA.headers['set-cookie'], AUTH_COOKIE_NAME);

  const regB = await request(app).post('/api/auth/register').send({
    name: 'User B',
    email: userBEmail,
    password: 'SecurePass123',
  });
  userBId = regB.body.user.id;
  userBCookie = extractCookiePair(regB.headers['set-cookie'], AUTH_COOKIE_NAME);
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

describe('Phase 4 – Glucose Reading Management (CRUD, Validation & Ownership)', () => {
  let createdReadingId;
  let userBReadingId;

  it('TEST 26: rejects unauthenticated requests across all /api/readings endpoints with HTTP 401', async () => {
    const r1 = await request(app).get('/api/readings');
    const r2 = await request(app).post('/api/readings').send({
      date: '2026-12-10',
      slot: 'MORNING_FASTING',
      value: 100,
    });
    const r3 = await request(app).get(
      '/api/readings/11111111-1111-4111-8111-111111111111'
    );
    const r4 = await request(app)
      .put('/api/readings/11111111-1111-4111-8111-111111111111')
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 100 });
    const r5 = await request(app).delete(
      '/api/readings/11111111-1111-4111-8111-111111111111'
    );

    expect(r1.status).toBe(401);
    expect(r2.status).toBe(401);
    expect(r3.status).toBe(401);
    expect(r4.status).toBe(401);
    expect(r5.status).toBe(401);
  });

  it('TEST 1 & Date/Timezone: creates a valid reading and preserves exact YYYY-MM-DD calendar date', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({
        userId: userBId, // Attempted spoofing must be ignored
        date: '2026-12-10',
        slot: 'AFTER_LUNCH',
        value: 128,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.reading).toMatchObject({
      userId: userAId,
      date: '2026-12-10',
      slot: 'AFTER_LUNCH',
      value: 128,
    });
    createdReadingId = res.body.reading.id;
  });

  it('TEST 2–5: rejects missing date, missing slot, missing value, and invalid calendar date (400)', async () => {
    const noDate = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ slot: 'MORNING_FASTING', value: 100 });
    expect(noDate.status).toBe(400);

    const noSlot = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', value: 100 });
    expect(noSlot.status).toBe(400);

    const noValue = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING' });
    expect(noValue.status).toBe(400);

    const badDate = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-02-30', slot: 'MORNING_FASTING', value: 100 });
    expect(badDate.status).toBe(400);
  });

  it('TEST 6: rejects future dates with HTTP 400', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2099-01-01', slot: 'MORNING_FASTING', value: 100 });
    expect(res.status).toBe(400);
  });

  it('TEST 7–9 & 12: rejects decimals, < 40, > 600, and invalid slot (400)', async () => {
    const decimal = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 105.5 });
    expect(decimal.status).toBe(400);

    const below40 = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 39 });
    expect(below40.status).toBe(400);

    const above600 = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 601 });
    expect(above600.status).toBe(400);

    const badSlot = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MIDNIGHT_SNACK', value: 110 });
    expect(badSlot.status).toBe(400);
  });

  it('TEST 10–11: accepts valid boundary values 40 and 600', async () => {
    const minRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 40 });
    expect(minRes.status).toBe(201);
    expect(minRes.body.reading.value).toBe(40);

    const maxRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'AFTER_DINNER', value: 600 });
    expect(maxRes.status).toBe(201);
    expect(maxRes.body.reading.value).toBe(600);
  });

  it('TEST 13–15: rejects duplicate slot on same date (409) and enforces max 4 readings per day', async () => {
    const dupRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 95 });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.message).toBe(
      'You already have a reading for this slot on the selected date.'
    );

    const fourthRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'AFTER_BREAKFAST', value: 142 });
    expect(fourthRes.status).toBe(201);

    // 5th reading on 2026-12-10 (already has all 4 slots)
    const fifthRes = await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'AFTER_LUNCH', value: 150 });
    expect(fifthRes.status).toBe(409);
  });

  it('TEST 16–18: retrieves sorted history and filters by specific date & date range', async () => {
    await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-08', slot: 'MORNING_FASTING', value: 92 });

    await request(app)
      .post('/api/readings')
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-11', slot: 'MORNING_FASTING', value: 99 });

    const allRes = await request(app)
      .get('/api/readings')
      .set('Cookie', [userACookie]);
    expect(allRes.status).toBe(200);
    expect(allRes.body.readings.length).toBe(6);
    expect(allRes.body.readings[0].date).toBe('2026-12-11');
    // Verify logical slot ordering within 2026-12-10
    const dec10Slots = allRes.body.readings
      .filter((r) => r.date === '2026-12-10')
      .map((r) => r.slot);
    expect(dec10Slots).toEqual([
      'MORNING_FASTING',
      'AFTER_BREAKFAST',
      'AFTER_LUNCH',
      'AFTER_DINNER',
    ]);

    const specificDateRes = await request(app)
      .get('/api/readings?date=2026-12-08')
      .set('Cookie', [userACookie]);
    expect(specificDateRes.status).toBe(200);
    expect(specificDateRes.body.readings).toHaveLength(1);
    expect(specificDateRes.body.readings[0].date).toBe('2026-12-08');

    const rangeRes = await request(app)
      .get('/api/readings?startDate=2026-12-10&endDate=2026-12-11')
      .set('Cookie', [userACookie]);
    expect(rangeRes.status).toBe(200);
    expect(rangeRes.body.readings).toHaveLength(5);
  });

  it('TEST 19–20: updates a reading and rejects updates causing duplicate date+slot (409)', async () => {
    const updateRes = await request(app)
      .put(`/api/readings/${createdReadingId}`)
      .set('Cookie', [userACookie])
      .send({
        date: '2026-12-09',
        slot: 'AFTER_LUNCH',
        value: 135,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.reading).toMatchObject({
      id: createdReadingId,
      date: '2026-12-09',
      slot: 'AFTER_LUNCH',
      value: 135,
    });

    const dupUpdateRes = await request(app)
      .put(`/api/readings/${createdReadingId}`)
      .set('Cookie', [userACookie])
      .send({
        date: '2026-12-11',
        slot: 'MORNING_FASTING',
        value: 100,
      });
    expect(dupUpdateRes.status).toBe(409);
  });

  it('TEST 22–25: enforces strict two-user ownership isolation & 404 on nonexistent/other user reading', async () => {
    const regBReading = await request(app)
      .post('/api/readings')
      .set('Cookie', [userBCookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 112 });
    expect(regBReading.status).toBe(201);
    userBReadingId = regBReading.body.reading.id;

    // User A list must not include User B reading
    const listA = await request(app)
      .get('/api/readings')
      .set('Cookie', [userACookie]);
    expect(listA.body.readings.some((r) => r.id === userBReadingId)).toBe(false);

    // User A cannot get, update, or delete User B's reading (returns 404)
    const getOther = await request(app)
      .get(`/api/readings/${userBReadingId}`)
      .set('Cookie', [userACookie]);
    expect(getOther.status).toBe(404);

    const putOther = await request(app)
      .put(`/api/readings/${userBReadingId}`)
      .set('Cookie', [userACookie])
      .send({ date: '2026-12-10', slot: 'MORNING_FASTING', value: 115 });
    expect(putOther.status).toBe(404);

    const delOther = await request(app)
      .delete(`/api/readings/${userBReadingId}`)
      .set('Cookie', [userACookie]);
    expect(delOther.status).toBe(404);

    // Nonexistent UUID returns 404
    const getMissing = await request(app)
      .get('/api/readings/11111111-1111-4111-8111-111111111111')
      .set('Cookie', [userACookie]);
    expect(getMissing.status).toBe(404);
  });

  it('TEST 21: deletes own reading and confirms it is gone', async () => {
    const delRes = await request(app)
      .delete(`/api/readings/${createdReadingId}`)
      .set('Cookie', [userACookie]);
    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);

    const getAfter = await request(app)
      .get(`/api/readings/${createdReadingId}`)
      .set('Cookie', [userACookie]);
    expect(getAfter.status).toBe(404);
  });
});
