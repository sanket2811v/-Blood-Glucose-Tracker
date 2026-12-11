import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_MAX = '10';

const { default: env } = await import('../src/config/env.js');
const { default: prisma } = await import('../src/config/prisma.js');
const { createApp } = await import('../src/app.js');
const { AUTH_COOKIE_NAME } = await import('../src/utils/generateToken.js');

const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const emailPrefix = `test_auth_${runId}_`;
const user1Email = `${emailPrefix}user1@example.com`;
const user2Email = `${emailPrefix}user2@example.com`;

let app;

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

function extractCookieValue(setCookieHeader, cookieName) {
  if (!Array.isArray(setCookieHeader)) return '';
  const match = setCookieHeader.find((c) => c.startsWith(`${cookieName}=`));
  return match || '';
}

describe('Phase 3 – Authentication System', () => {
  let user1Id;
  let user1Cookie;

  it('TEST 1 & 16: registers a new user, sets HttpOnly cookie, and omits password hash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '  Sanket Vaishya  ',
      email: user1Email.toUpperCase(),
      password: 'SecurePass123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Account created successfully');
    expect(res.body.user).toMatchObject({
      name: 'Sanket Vaishya',
      email: user1Email,
    });
    expect(res.body.user.id).toBeDefined();
    expect(res.body.user.password).toBeUndefined();

    const rawCookie = extractCookieValue(res.headers['set-cookie'], AUTH_COOKIE_NAME);
    expect(rawCookie).toContain('HttpOnly');
    expect(rawCookie).toContain('SameSite=Lax');
    expect(rawCookie).toContain('Path=/');

    user1Id = res.body.user.id;
    user1Cookie = rawCookie.split(';')[0];
  });

  it('TEST 2: rejects duplicate email registration with HTTP 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate User',
      email: user1Email,
      password: 'SecurePass123',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('TEST 3: rejects registration without name with HTTP 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '   ',
      email: `${emailPrefix}noname@example.com`,
      password: 'SecurePass123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('TEST 4: rejects registration with invalid email with HTTP 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad Email User',
      email: 'not-an-email',
      password: 'SecurePass123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('TEST 5: rejects registration with password shorter than 8 characters with HTTP 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Short Pass User',
      email: `${emailPrefix}shortpass@example.com`,
      password: '1234567',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('TEST 6: stores bcrypt-hashed password (never plain text) and verifies with bcrypt.compare()', async () => {
    const storedUser = await prisma.user.findUnique({
      where: { email: user1Email },
      select: { password: true },
    });

    expect(storedUser).not.toBeNull();
    expect(storedUser.password).not.toBe('SecurePass123');
    expect(storedUser.password.startsWith('$2')).toBe(true);

    const matches = await bcrypt.compare('SecurePass123', storedUser.password);
    expect(matches).toBe(true);
  });

  it('TEST 7 & 16: logs in with valid credentials, sets HttpOnly cookie, and omits password hash', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: user1Email,
      password: 'SecurePass123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toEqual({
      id: user1Id,
      name: 'Sanket Vaishya',
      email: user1Email,
    });
    expect(res.body.user.password).toBeUndefined();

    const rawCookie = extractCookieValue(res.headers['set-cookie'], AUTH_COOKIE_NAME);
    expect(rawCookie).toContain('HttpOnly');
    user1Cookie = rawCookie.split(';')[0];
  });

  it('TEST 8: rejects invalid login credentials with generic HTTP 401 message', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: user1Email,
      password: 'WrongPassword123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid email or password.');
  });

  it('TEST 9: rejects /api/auth/me without authentication cookie (HTTP 401)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('TEST 10 & 16: returns authenticated user profile from /api/auth/me with valid cookie', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [user1Cookie]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toEqual({
      id: user1Id,
      name: 'Sanket Vaishya',
      email: user1Email,
    });
    expect(res.body.user.password).toBeUndefined();
  });

  it('TEST 11: rejects /api/auth/me with invalid JWT (HTTP 401)', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${AUTH_COOKIE_NAME}=not.a.valid.jwt`]);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('TEST 12: rejects /api/auth/me with expired JWT (HTTP 401)', async () => {
    const expiredToken = jwt.sign({ userId: user1Id }, env.jwtSecret, {
      algorithm: 'HS256',
      expiresIn: -10,
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`${AUTH_COOKIE_NAME}=${expiredToken}`]);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('TEST 13 & 14: logs out, clears cookie, and subsequent /api/auth/me fails with 401', async () => {
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', [user1Cookie]);

    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body).toEqual({
      success: true,
      message: 'Logged out successfully',
    });

    const clearedCookie = extractCookieValue(
      logoutRes.headers['set-cookie'],
      AUTH_COOKIE_NAME
    );
    expect(clearedCookie).toContain(`${AUTH_COOKIE_NAME}=;`);

    const meAfterLogout = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [clearedCookie.split(';')[0]]);

    expect(meAfterLogout.status).toBe(401);
  });

  it('TEST 15: authenticates two distinct users independently with isolated identities', async () => {
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Second User',
      email: user2Email,
      password: 'AnotherPass123',
    });
    expect(reg2.status).toBe(201);

    const user2Cookie = extractCookieValue(
      reg2.headers['set-cookie'],
      AUTH_COOKIE_NAME
    ).split(';')[0];

    const me1 = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [user1Cookie]);
    const me2 = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [user2Cookie]);

    expect(me1.status).toBe(200);
    expect(me2.status).toBe(200);
    expect(me1.body.user.id).toBe(user1Id);
    expect(me2.body.user.id).toBe(reg2.body.user.id);
    expect(me1.body.user.id).not.toBe(me2.body.user.id);
  });

  it('TEST 19: enforces login rate limiting with HTTP 429', async () => {
    let lastRes;
    for (let i = 0; i < 12; i += 1) {
      lastRes = await request(app).post('/api/auth/login').send({
        email: user1Email,
        password: 'WrongPassword123',
      });
      if (lastRes.status === 429) break;
    }

    expect(lastRes.status).toBe(429);
    expect(lastRes.body.success).toBe(false);
  }, 15000);
});
