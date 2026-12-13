import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const argon2Async = promisify(argon2);
const SETTINGS = { parallelism: 1, tagLength: 32, memory: 19456, passes: 2 };

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await argon2Async('argon2id', { message: password, nonce: salt, ...SETTINGS });
  return `argon2id$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, saltText, hashText] = stored.split('$');
  if (algorithm !== 'argon2id' || !saltText || !hashText) {
    return false;
  }
  const expected = Buffer.from(hashText, 'base64');
  const actual = await argon2Async('argon2id', {
    message: password,
    nonce: Buffer.from(saltText, 'base64'),
    ...SETTINGS,
  });
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
