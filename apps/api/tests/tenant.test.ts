import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { app } from '../src/app.ts';
import { prisma } from '../src/prisma.ts';
import { closeConnections, createOrganization, loginAs, resetDatabase } from './helpers.ts';

let alphaAdminToken: string;
let alphaWorkerToken: string;
let betaAdminId: number;

beforeAll(async () => {
  await resetDatabase();
  await createOrganization('alpha');
  const beta = await createOrganization('beta');
  betaAdminId = beta.admin.id;

  alphaAdminToken = await loginAs('alpha', 'admin@alpha.test');
  alphaWorkerToken = await loginAs('alpha', 'worker@alpha.test');
});

afterAll(closeConnections);

describe('tenant isolation', () => {
  it('lists only the users of the caller organization', async () => {
    const response = await request(app)
      .get('/users')
      .set('Authorization', `Bearer ${alphaAdminToken}`);

    expect(response.status).toBe(200);
    const emails = response.body.users.map((user: { email: string }) => user.email);
    expect(emails).toEqual(['admin@alpha.test', 'worker@alpha.test']);
  });

  it('answers 404 when reading a user of another organization', async () => {
    const response = await request(app)
      .get(`/users/${betaAdminId}`)
      .set('Authorization', `Bearer ${alphaAdminToken}`);

    expect(response.status).toBe(404);
  });

  it('answers 404 and changes nothing when updating a user of another organization', async () => {
    const response = await request(app)
      .patch(`/users/${betaAdminId}`)
      .set('Authorization', `Bearer ${alphaAdminToken}`)
      .send({ isActive: false });

    expect(response.status).toBe(404);
    const betaAdmin = await prisma.user.findUniqueOrThrow({ where: { id: betaAdminId } });
    expect(betaAdmin.isActive).toBe(true);
  });

  it('refuses a login with the right password but the wrong organization', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ organization: 'alpha', email: 'admin@beta.test', password: 'test-password-1' });

    expect(response.status).toBe(401);
  });
});

describe('permissions', () => {
  it('answers 403 when the role lacks user.manage', async () => {
    const response = await request(app)
      .get('/users')
      .set('Authorization', `Bearer ${alphaWorkerToken}`);

    expect(response.status).toBe(403);
  });
});
