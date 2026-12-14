import request from 'supertest';
import { app } from '../src/app.ts';
import { pool } from '../src/db.ts';
import { hashPassword } from '../src/password.ts';
import { prisma } from '../src/prisma.ts';

export const PASSWORD = 'test-password-1';

export async function resetDatabase() {
  if (!process.env.DATABASE_URL?.endsWith('/fieldops_test')) {
    throw new Error('Refusing to wipe a database that is not fieldops_test');
  }
  await prisma.$executeRaw`TRUNCATE "RefreshToken", "User", "Role", "Permission", "Organization" RESTART IDENTITY CASCADE`;
}

async function createUser(
  organizationId: number,
  email: string,
  roleName: string,
  permissionKeys: string[],
) {
  const role = await prisma.role.create({
    data: {
      name: roleName,
      organizationId,
      permissions: {
        connectOrCreate: permissionKeys.map((key) => ({
          where: { key },
          create: { key, description: key },
        })),
      },
    },
  });

  return prisma.user.create({
    data: {
      email,
      name: email,
      passwordHash: await hashPassword(PASSWORD),
      organizationId,
      roleId: role.id,
    },
  });
}

export async function createOrganization(slug: string) {
  const organization = await prisma.organization.create({ data: { name: slug, slug } });
  const admin = await createUser(organization.id, `admin@${slug}.test`, 'Admin', ['user.manage']);
  const worker = await createUser(organization.id, `worker@${slug}.test`, 'Field Worker', []);
  return { organization, admin, worker };
}

export async function loginAs(organization: string, email: string): Promise<string> {
  const response = await request(app)
    .post('/auth/login')
    .send({ organization, email, password: PASSWORD });
  return response.body.accessToken;
}

export async function closeConnections() {
  await prisma.$disconnect();
  await pool.end();
}
