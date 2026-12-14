import { z } from 'zod';
import { APP_NAME } from '@fieldops/shared';
import { loginSchema, refreshSchema } from './auth/auth.schemas.ts';

const errorSchema = {
  type: 'object',
  properties: { error: { type: 'string' }, message: { type: 'string' } },
};

const userSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    email: { type: 'string' },
    name: { type: 'string' },
    organizationId: { type: 'integer' },
    role: { type: 'string' },
    permissions: { type: 'array', items: { type: 'string' } },
  },
};

const sessionSchema = {
  type: 'object',
  properties: {
    user: userSchema,
    accessToken: { type: 'string', description: 'A JWT that is valid for 15 minutes' },
    refreshToken: { type: 'string', description: 'Valid for 7 days and for one use' },
  },
};

function body(schema: z.ZodType) {
  return { required: true, content: { 'application/json': { schema: z.toJSONSchema(schema) } } };
}

function json(description: string, schema: object) {
  return { description, content: { 'application/json': { schema } } };
}

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: `${APP_NAME} API`,
    version: '0.1.0',
    description: 'Authentication endpoints. More sections are added as the phases are built.',
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in with organization, email and password',
        requestBody: body(loginSchema),
        responses: {
          200: json('The user, an access token and a refresh token', sessionSchema),
          400: json('The input is not valid', errorSchema),
          401: json('Wrong organization, email or password', errorSchema),
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Exchange a refresh token for a new pair of tokens',
        requestBody: body(refreshSchema),
        responses: {
          200: json('A new access token and a new refresh token', sessionSchema),
          400: json('The input is not valid', errorSchema),
          401: json('The refresh token is unknown, used, expired or logged out', errorSchema),
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Cancel a refresh token',
        requestBody: body(refreshSchema),
        responses: {
          204: { description: 'Done. There is no body.' },
          400: json('The input is not valid', errorSchema),
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'The user that the access token belongs to',
        security: [{ bearerAuth: [] }],
        responses: {
          200: json('The user from the token', {
            type: 'object',
            properties: { user: userSchema },
          }),
          401: json('The token is missing, changed or expired', errorSchema),
        },
      },
    },
  },
};
