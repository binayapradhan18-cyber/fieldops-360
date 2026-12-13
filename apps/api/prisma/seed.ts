import { hashPassword } from '../src/password.ts';
import { prisma } from '../src/prisma.ts';

const adminEmail = process.env.SEED_ADMIN_EMAIL;
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
if (!adminEmail || !adminPassword) {
  throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in apps/api/.env before seeding');
}

const permissions = [
  { key: 'user.manage', description: 'Create and change users' },
  { key: 'task.create', description: 'Create and assign tasks' },
  { key: 'task.approve', description: 'Approve or send back submitted tasks' },
];

for (const permission of permissions) {
  await prisma.permission.upsert({
    where: { key: permission.key },
    update: { description: permission.description },
    create: permission,
  });
}

const organization = await prisma.organization.upsert({
  where: { slug: 'demo' },
  update: {},
  create: { name: 'Demo Organization', slug: 'demo' },
});

const role = await prisma.role.upsert({
  where: { organizationId_name: { organizationId: organization.id, name: 'Admin' } },
  update: { permissions: { set: permissions.map((permission) => ({ key: permission.key })) } },
  create: {
    name: 'Admin',
    organizationId: organization.id,
    permissions: { connect: permissions.map((permission) => ({ key: permission.key })) },
  },
});

const user = await prisma.user.upsert({
  where: { organizationId_email: { organizationId: organization.id, email: adminEmail } },
  update: {},
  create: {
    email: adminEmail,
    name: 'Demo Admin',
    passwordHash: await hashPassword(adminPassword),
    organizationId: organization.id,
    roleId: role.id,
  },
});

console.log(`Seeded: organization "${organization.name}", role "${role.name}", user ${user.email}`);
await prisma.$disconnect();
