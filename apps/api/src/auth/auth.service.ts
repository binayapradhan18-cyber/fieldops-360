import { verifyPassword } from '../password.ts';
import { prisma } from '../prisma.ts';
import type { LoginInput } from './auth.schemas.ts';
import { createRefreshToken, hashRefreshToken, signAccessToken } from './tokens.ts';

const withRole = { role: { include: { permissions: true } } };

type UserWithRole = {
  id: number;
  email: string;
  name: string;
  organizationId: number;
  role: { name: string; permissions: { key: string }[] };
};

async function startSession(user: UserWithRole) {
  const sessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    organizationId: user.organizationId,
    role: user.role.name,
    permissions: user.role.permissions.map((permission) => permission.key),
  };

  const refreshToken = createRefreshToken();
  await prisma.refreshToken.create({
    data: {
      tokenHash: refreshToken.tokenHash,
      expiresAt: refreshToken.expiresAt,
      userId: user.id,
    },
  });

  return {
    user: sessionUser,
    accessToken: await signAccessToken(sessionUser),
    refreshToken: refreshToken.token,
  };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findFirst({
    where: { email: input.email, organization: { slug: input.organization } },
    include: withRole,
  });
  if (!user || !user.isActive) {
    return null;
  }

  const passwordMatches = await verifyPassword(input.password, user.passwordHash);
  if (!passwordMatches) {
    return null;
  }

  return startSession(user);
}

export async function refresh(refreshToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(refreshToken) },
    include: { user: { include: withRole } },
  });
  if (!stored) {
    return null;
  }

  const removed = await prisma.refreshToken.deleteMany({ where: { id: stored.id } });
  if (removed.count === 0 || stored.expiresAt < new Date() || !stored.user.isActive) {
    return null;
  }

  return startSession(stored.user);
}

export async function logout(refreshToken: string) {
  await prisma.refreshToken.deleteMany({
    where: { tokenHash: hashRefreshToken(refreshToken) },
  });
}
