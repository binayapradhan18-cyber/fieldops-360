import { Router } from 'express';
import { z } from 'zod';
import { authenticate, currentUser } from '../middleware/authenticate.ts';
import { requirePermission } from '../middleware/authorize.ts';
import { sendValidationError } from '../validation.ts';
import { usersIn } from './users.repository.ts';

export const usersRouter = Router();

const idParamSchema = z.object({ id: z.coerce.number().int().positive() });
const updateUserSchema = z.object({ isActive: z.boolean() });

usersRouter.use(authenticate, requirePermission('user.manage'));

usersRouter.get('/', async (req, res) => {
  const users = await usersIn(currentUser(req).organizationId).list();
  res.json({ users });
});

usersRouter.get('/:id', async (req, res) => {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) {
    sendValidationError(res, params.error);
    return;
  }

  const user = await usersIn(currentUser(req).organizationId).findById(params.data.id);
  if (!user) {
    res.status(404).json({ error: 'not_found', message: 'User not found' });
    return;
  }

  res.json({ user });
});

usersRouter.patch('/:id', async (req, res) => {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) {
    sendValidationError(res, params.error);
    return;
  }
  const body = updateUserSchema.safeParse(req.body);
  if (!body.success) {
    sendValidationError(res, body.error);
    return;
  }

  const users = usersIn(currentUser(req).organizationId);
  const changed = await users.setActive(params.data.id, body.data.isActive);
  if (!changed) {
    res.status(404).json({ error: 'not_found', message: 'User not found' });
    return;
  }

  res.json({ user: await users.findById(params.data.id) });
});
