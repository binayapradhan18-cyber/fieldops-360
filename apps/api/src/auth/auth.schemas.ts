import { z } from 'zod';

export const loginSchema = z.object({
  organization: z.string().trim().min(1, 'Organization is required'),
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
