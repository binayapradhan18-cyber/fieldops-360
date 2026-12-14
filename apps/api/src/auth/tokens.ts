import { createHash, randomBytes } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { z } from 'zod';

const secretText = process.env.JWT_SECRET;
if (!secretText || secretText.length < 32) {
  throw new Error('Set JWT_SECRET in apps/api/.env to a random text of at least 32 characters');
}
const secret = new TextEncoder().encode(secretText);

export const ACCESS_TOKEN_MINUTES = 15;
export const REFRESH_TOKEN_DAYS = 7;

export type TokenUser = {
  id: number;
  organizationId: number;
  role: string;
  permissions: string[];
};

export async function signAccessToken(user: TokenUser): Promise<string> {
  return new SignJWT({
    organizationId: user.organizationId,
    role: user.role,
    permissions: user.permissions,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_MINUTES}m`)
    .sign(secret);
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createRefreshToken() {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
  return { token, tokenHash: hashRefreshToken(token), expiresAt };
}

const claimsSchema = z.object({
  sub: z.string(),
  organizationId: z.number(),
  role: z.string(),
  permissions: z.array(z.string()),
});

export async function verifyAccessToken(token: string): Promise<TokenUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    const claims = claimsSchema.parse(payload);
    return {
      id: Number(claims.sub),
      organizationId: claims.organizationId,
      role: claims.role,
      permissions: claims.permissions,
    };
  } catch {
    return null;
  }
}
