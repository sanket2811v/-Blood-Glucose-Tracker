import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '50';

const { default: prisma } = await import('../src/config/prisma.js');
const { createApp } = await import('../src/app.js');
const { AUTH_COOKIE_NAME } = await import('../src/utils/generateToken.js');
const { getTodayDateString } = await import('../src/utils/dateUtils.js');

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPrefix = `test_e2e_p8_${runId}_`;
const userEmail = `${emailPrefix}user@example.com`;
const otherEmail = `${emailPrefix}other@example.com`;

let app;

function extractCookiePair(setCookieHeader, cookieName) {
  if (!Array.isArray(setCookieHeader)) return '';
  const match = setCookieHeader.find((c) => c.startsWith(`${cookieName}=`));
  return match ? match.split(';')[0] : '';
}

beforeAll(async () => {
  app = await createApp();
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

describe('Phase 8 – Full-Stack End-to-End Integration', () => {
  const today = getTodayDateString();
  let cookie;
  let otherCookie;
  let readingId1;
  let readingId2;

  it('1. Registers user, restores session via /api/auth/me, and starts with empty MTD dashboard', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Integration User',
      email: userEmail,
      password: 'SecurePass123',
    });
    expect(reg.status).toBe(201);
    cookie = extractCookiePair(reg.headers['set-cookie'], AUTH_COOKIE_NAME);
    expect(cookie).toContain(`${AUTH_COOKIE_NAME}=`);

    const me = await request(app).get('/api/auth/me').set('Cookie', [cookie]);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(userEmail);

    const mtdEmpty = await request(app)
      .get(`/api/reports/month-to-date?date=${today}`)
      .set('Cookie', [cookie]);
    expect(mtdEmpty.status).toBe(200);
    expect(mtdEmpty.body.data).toMatchObject({
      totalReadings: 0,
      highestReading: null,
      lowestReading: null,
      averageReading: null,
      readings: [],
    });
  });

  it('2. Creates readings and verifies Dashboard MTD, Daily, and History reflect them immediately', async () => {
    const c1 = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'MORNING_FASTING', value: 90 });
    expect(c1.status).toBe(201);
    readingId1 = c1.body.reading.id;

    const c2 = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'AFTER_LUNCH', value: 140 });
    expect(c2.status).toBe(201);
    readingId2 = c2.body.reading.id;

    const history = await request(app)
      .get('/api/readings')
      .set('Cookie', [cookie]);
    expect(history.status).toBe(200);
    expect(history.body.count).toBe(2);

    const daily = await request(app)
      .get(`/api/reports/daily?date=${today}`)
      .set('Cookie', [cookie]);
    expect(daily.status).toBe(200);
    expect(daily.body.data).toMatchObject({
      totalReadings: 2,
      highestReading: 140,
      lowestReading: 90,
      averageReading: 115,
    });

    const mtd = await request(app)
      .get(`/api/reports/month-to-date?date=${today}`)
      .set('Cookie', [cookie]);
    expect(mtd.status).toBe(200);
    expect(mtd.body.data).toMatchObject({
      totalReadings: 2,
      highestReading: 140,
      lowestReading: 90,
      averageReading: 115,
    });
  });

  it('3. Updates & deletes readings and verifies reports & history update consistently', async () => {
    const upd = await request(app)
      .put(`/api/readings/${readingId2}`)
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'AFTER_LUNCH', value: 160 });
    expect(upd.status).toBe(200);

    const mtdAfterEdit = await request(app)
      .get(`/api/reports/month-to-date?date=${today}`)
      .set('Cookie', [cookie]);
    expect(mtdAfterEdit.body.data).toMatchObject({
      totalReadings: 2,
      highestReading: 160,
      lowestReading: 90,
      averageReading: 125,
    });

    const del = await request(app)
      .delete(`/api/readings/${readingId1}`)
      .set('Cookie', [cookie]);
    expect(del.status).toBe(200);

    const mtdAfterDelete = await request(app)
      .get(`/api/reports/month-to-date?date=${today}`)
      .set('Cookie', [cookie]);
    expect(mtdAfterDelete.body.data).toMatchObject({
      totalReadings: 1,
      highestReading: 160,
      lowestReading: 160,
      averageReading: 160,
    });
  });

  it('4. Verifies HTTP 400, 401, 403, 404, 409 error contracts and two-user isolation', async () => {
    const regOther = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: otherEmail,
      password: 'SecurePass123',
    });
    otherCookie = extractCookiePair(
      regOther.headers['set-cookie'],
      AUTH_COOKIE_NAME
    );

    // 400 validation
    const err400 = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'MORNING_FASTING', value: 700 });
    expect(err400.status).toBe(400);
    expect(err400.body.errors[0]).toMatchObject({
      field: 'value',
      code: 'GLUCOSE_OUT_OF_RANGE',
    });

    // 403 cross-origin
    const err403 = await request(app)
      .post('/api/readings')
      .set('Origin', 'http://evil.example.com')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'MORNING_FASTING', value: 100 });
    expect(err403.status).toBe(403);

    // 404 cross-user isolation
    const err404 = await request(app)
      .get(`/api/readings/${readingId2}`)
      .set('Cookie', [otherCookie]);
    expect(err404.status).toBe(404);

    // 409 duplicate slot
    const err409 = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'AFTER_LUNCH', value: 130 });
    expect(err409.status).toBe(409);
    expect(err409.body.code).toBe('DUPLICATE_READING_SLOT');
  });

  it('5. Logs out, rejects protected calls with 401, then logs back in cleanly', async () => {
    const out = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', [cookie]);
    expect(out.status).toBe(200);
    const cleared = extractCookiePair(out.headers['set-cookie'], AUTH_COOKIE_NAME);

    const afterLogout = await request(app)
      .get('/api/readings')
      .set('Cookie', [cleared]);
    expect(afterLogout.status).toBe(401);

    const login = await request(app).post('/api/auth/login').send({
      email: userEmail,
      password: 'SecurePass123',
    });
    expect(login.status).toBe(200);
    const newCookie = extractCookiePair(
      login.headers['set-cookie'],
      AUTH_COOKIE_NAME
    );

    const prevMonth = await request(app)
      .get('/api/reports/previous-month')
      .set('Cookie', [newCookie]);
    expect(prevMonth.status).toBe(200);
    expect(prevMonth.body.data.reportType).toBe('PREVIOUS_MONTH');
  });
});
