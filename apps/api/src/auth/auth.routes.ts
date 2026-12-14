import { Router } from 'express';
import { loginSchema, refreshSchema } from './auth.schemas.ts';
import { login, logout, refresh } from './auth.service.ts';
import { authenticate } from '../middleware/authenticate.ts';
import { sendValidationError } from '../validation.ts';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    sendValidationError(res, result.error);
    return;
  }

  const session = await login(result.data);
  if (!session) {
    res.status(401).json({
      error: 'invalid_credentials',
      message: 'Invalid organization, email or password',
    });
    return;
  }

  res.json(session);
});

authRouter.post('/refresh', async (req, res) => {
  const result = refreshSchema.safeParse(req.body);
  if (!result.success) {
    sendValidationError(res, result.error);
    return;
  }

  const session = await refresh(result.data.refreshToken);
  if (!session) {
    res.status(401).json({
      error: 'invalid_refresh_token',
      message: 'Log in again',
    });
    return;
  }

  res.json(session);
});

authRouter.post('/logout', async (req, res) => {
  const result = refreshSchema.safeParse(req.body);
  if (!result.success) {
    sendValidationError(res, result.error);
    return;
  }

  await logout(result.data.refreshToken);
  res.status(204).end();
});

authRouter.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});
