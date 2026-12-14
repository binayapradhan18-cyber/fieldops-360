import type { NextFunction, Request, Response } from 'express';
import type { PermissionKey } from '@fieldops/shared';

export function requirePermission(permission: PermissionKey) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'unauthenticated', message: 'Log in to continue' });
      return;
    }

    if (!req.user.permissions.includes(permission)) {
      res.status(403).json({
        error: 'forbidden',
        message: `You need the permission ${permission}`,
      });
      return;
    }

    next();
  };
}
