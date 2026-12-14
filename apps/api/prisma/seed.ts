import { hashPassword } from '../src/password.ts';
import { prisma } from '../src/prisma.ts';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Set ${name} in apps/api/.env before seeding`);
  }
  return value;
}

const permissions = [
  { key: 'user.manage', description: 'Create and change users' },
  { key: 'task.create', description: 'Create and assign tasks' },
  { key: 'task.approve', description: 'Approve or send back submitted tasks' },
  { key: 'task.view', description: 'See tasks' },
];

const roles = [
  { name: 'Admin', permissions: permissions.map((permission) => permission.key) },
  { name: 'Field Worker', permissions: ['task.view'] },
];

const organizations = [
  {
    name: 'Demo Organization',
    slug: 'demo',
    users: [
      {
        email: requireEnv('SEED_ADMIN_EMAIL'),
        password: requireEnv('SEED_ADMIN_PASSWORD'),
        name: 'Demo Admin',
        role: 'Admin',
      },
      {
        email: requireEnv('SEED_WORKER_EMAIL'),
        password: requireEnv('SEED_WORKER_PASSWORD'),
        name: 'Demo Worker',
        role: 'Field Worker',
      },
    ],
  },
  {
    name: 'Acme Builders',
    slug: 'acme',
    users: [
      {
        email: requireEnv('SEED_ACME_ADMIN_EMAIL'),
        password: requireEnv('SEED_ACME_ADMIN_PASSWORD'),
        name: 'Acme Admin',
        role: 'Admin',
      },
    ],
  },
];

for (const permission of permissions) {
  await prisma.permission.upsert({
    where: { key: permission.key },
    update: { description: permission.description },
    create: permission,
  });
}

for (const item of organizations) {
  const organization = await prisma.organization.upsert({
    where: { slug: item.slug },
    update: {},
    create: { name: item.name, slug: item.slug },
  });

  for (const role of roles) {
    const keys = role.permissions.map((key) => ({ key }));
    await prisma.role.upsert({
      where: { organizationId_name: { organizationId: organization.id, name: role.name } },
      update: { permissions: { set: keys } },
      create: { name: role.name, organizationId: organization.id, permissions: { connect: keys } },
    });
  }

  for (const user of item.users) {
    const role = await prisma.role.findUniqueOrThrow({
      where: { organizationId_name: { organizationId: organization.id, name: user.role } },
    });
    await prisma.user.upsert({
      where: { organizationId_email: { organizationId: organization.id, email: user.email } },
      update: { roleId: role.id },
      create: {
        email: user.email,
        name: user.name,
        passwordHash: await hashPassword(user.password),
        organizationId: organization.id,
        roleId: role.id,
      },
    });
  }

  console.log(
    `Seeded: "${organization.name}" with ${roles.length} roles and ${item.users.length} users`,
  );
}

await prisma.$disconnect();
