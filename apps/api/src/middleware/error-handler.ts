import type { NextFunction, Request, Response } from 'express';

export function notFound(req: Request, res: Response) {
  res.status(404).json({
    error: 'not_found',
    message: `No route for ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  console.error(error);
  res.status(500).json({
    error: 'internal_error',
    message: 'Something went wrong on the server',
  });
}
