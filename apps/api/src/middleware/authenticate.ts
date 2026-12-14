import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../auth/tokens.ts';
import type { TokenUser } from '../auth/tokens.ts';

declare module 'express-serve-static-core' {
  interface Request {
    user?: TokenUser;
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
  const user = token ? await verifyAccessToken(token) : null;

  if (!user) {
    res.status(401).json({ error: 'unauthenticated', message: 'Log in to continue' });
    return;
  }

  req.user = user;
  next();
}

export function currentUser(req: Request): TokenUser {
  if (!req.user) {
    throw new Error('currentUser was used on a route that has no authenticate middleware');
  }
  return req.user;
}
