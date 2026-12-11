import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '50';

const { default: prisma } = await import('../src/config/prisma.js');
const { createApp } = await import('../src/app.js');
const { AUTH_COOKIE_NAME } = await import('../src/utils/generateToken.js');
const { getTodayDateString } = await import('../src/utils/dateUtils.js');

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPrefix = `test_qa_edge_${runId}_`;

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

describe('Phase 9 – QA Edge Cases, Security & Failure Modes', () => {
  const today = getTodayDateString();

  it('rejects JWT signed with an invalid/wrong secret with HTTP 401', async () => {
    const forged = jwt.sign(
      { userId: '11111111-1111-4111-8111-111111111111' },
      'wrong-secret-key',
      { algorithm: 'HS256', expiresIn: '1h' }
    );

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${AUTH_COOKIE_NAME}=${forged}`]);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects a previously valid JWT after the user account is deleted (HTTP 401)', async () => {
    const email = `${emailPrefix}deleted@example.com`;
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Temp User',
      email,
      password: 'SecurePass123',
    });
    expect(reg.status).toBe(201);
    const cookie = extractCookiePair(
      reg.headers['set-cookie'],
      AUTH_COOKIE_NAME
    );

    await prisma.user.delete({ where: { id: reg.body.user.id } });

    const meAfterDelete = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [cookie]);
    expect(meAfterDelete.status).toBe(401);
    expect(meAfterDelete.body.success).toBe(false);
  });

  it('rejects malformed JSON payloads with HTTP 400 and no stack trace', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "bad-json"');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.stack).toBeUndefined();
  });

  it('returns 404 JSON for unknown /api routes', async () => {
    const res = await request(app).get('/api/nonexistent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('handles invalid UUIDs (400) and repeated delete (200 then 404)', async () => {
    const email = `${emailPrefix}crud_edge@example.com`;
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Edge User',
      email,
      password: 'SecurePass123',
    });
    const cookie = extractCookiePair(
      reg.headers['set-cookie'],
      AUTH_COOKIE_NAME
    );

    const badGet = await request(app)
      .get('/api/readings/not-a-uuid')
      .set('Cookie', [cookie]);
    const badPut = await request(app)
      .put('/api/readings/not-a-uuid')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'MORNING_FASTING', value: 100 });
    const badDel = await request(app)
      .delete('/api/readings/not-a-uuid')
      .set('Cookie', [cookie]);

    expect(badGet.status).toBe(400);
    expect(badPut.status).toBe(400);
    expect(badDel.status).toBe(400);

    const created = await request(app)
      .post('/api/readings')
      .set('Cookie', [cookie])
      .send({ date: today, slot: 'MORNING_FASTING', value: 105 });
    expect(created.status).toBe(201);
    const id = created.body.reading.id;

    const del1 = await request(app)
      .delete(`/api/readings/${id}`)
      .set('Cookie', [cookie]);
    const del2 = await request(app)
      .delete(`/api/readings/${id}`)
      .set('Cookie', [cookie]);

    expect(del1.status).toBe(200);
    expect(del2.status).toBe(404);
  });
});
