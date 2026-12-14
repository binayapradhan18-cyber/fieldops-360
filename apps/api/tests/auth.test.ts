import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app.ts';
import { PASSWORD, closeConnections, createOrganization, resetDatabase } from './helpers.ts';

const credentials = { organization: 'alpha', email: 'admin@alpha.test', password: PASSWORD };

beforeAll(async () => {
  await resetDatabase();
  await createOrganization('alpha');
});

afterAll(closeConnections);

describe('POST /auth/login', () => {
  it('returns the user and both tokens for the right password', async () => {
    const response = await request(app).post('/auth/login').send(credentials);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('admin@alpha.test');
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.refreshToken).toEqual(expect.any(String));
    expect(JSON.stringify(response.body)).not.toContain('passwordHash');
  });

  it('answers 401 for a wrong password', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ ...credentials, password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('invalid_credentials');
  });

  it('answers 400 for input that is not valid', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ organization: 'alpha', email: 'not-an-email', password: '' });

    expect(response.status).toBe(400);
    expect(response.body.fields).toHaveProperty('email');
    expect(response.body.fields).toHaveProperty('password');
  });
});

describe('GET /auth/me', () => {
  it('answers 401 without a token', async () => {
    const response = await request(app).get('/auth/me');

    expect(response.status).toBe(401);
  });

  it('returns the user for a valid token', async () => {
    const login = await request(app).post('/auth/login').send(credentials);
    const response = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe('Admin');
  });
});

describe('POST /auth/refresh', () => {
  it('gives a new refresh token and rejects the old one afterwards', async () => {
    const login = await request(app).post('/auth/login').send(credentials);
    const oldToken = login.body.refreshToken;

    const first = await request(app).post('/auth/refresh').send({ refreshToken: oldToken });
    expect(first.status).toBe(200);
    expect(first.body.refreshToken).not.toBe(oldToken);

    const second = await request(app).post('/auth/refresh').send({ refreshToken: oldToken });
    expect(second.status).toBe(401);
  });

  it('rejects a refresh token after logout', async () => {
    const login = await request(app).post('/auth/login').send(credentials);
    const refreshToken = login.body.refreshToken;

    const logout = await request(app).post('/auth/logout').send({ refreshToken });
    expect(logout.status).toBe(204);

    const response = await request(app).post('/auth/refresh').send({ refreshToken });
    expect(response.status).toBe(401);
  });
});
