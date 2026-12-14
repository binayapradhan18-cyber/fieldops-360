import type { NextFunction, Request, Response } from 'express';

export function notFound(req: Request, res: Response) {
  res.status(404).json({
    error: 'not_found',
    message: `No route for ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    res.status(400).json({ error: 'invalid_json', message: 'The request body is not valid JSON' });
    return;
  }
  console.error(error);
  res.status(500).json({
    error: 'internal_error',
    message: 'Something went wrong on the server',
  });
}
