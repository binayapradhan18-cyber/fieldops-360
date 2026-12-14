import type { Response } from 'express';
import { z } from 'zod';

export function sendValidationError(res: Response, error: z.ZodError) {
  res.status(400).json({
    error: 'validation_failed',
    message: 'Check the fields and try again',
    fields: z.flattenError(error).fieldErrors,
  });
}
