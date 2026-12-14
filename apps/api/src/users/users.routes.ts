import { Router } from 'express';
import { authenticate, currentUser } from '../middleware/authenticate.ts';
import { requirePermission } from '../middleware/authorize.ts';
import { prisma } from '../prisma.ts';

export const usersRouter = Router();

usersRouter.get('/', authenticate, requirePermission('user.manage'), async (req, res) => {
  const { organizationId } = currentUser(req);

  const users = await prisma.user.findMany({
    where: { organizationId },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      role: { select: { name: true } },
    },
    orderBy: { id: 'asc' },
  });

  res.json({ users });
});
