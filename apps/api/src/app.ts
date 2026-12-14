import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { APP_NAME } from '@fieldops/shared';
import { requestLogger } from './middleware/request-logger.ts';
import { errorHandler, notFound } from './middleware/error-handler.ts';
import { isDatabaseUp } from './db.ts';
import { authRouter } from './auth/auth.routes.ts';
import { usersRouter } from './users/users.routes.ts';
import { openApiDocument } from './openapi.ts';

export const app = express();

if (process.env.NODE_ENV !== 'test') {
  app.use(requestLogger);
}
app.use(express.json());

app.get('/health', async (req, res) => {
  const databaseUp = await isDatabaseUp();
  res.status(databaseUp ? 200 : 503).json({
    status: databaseUp ? 'ok' : 'degraded',
    app: APP_NAME,
    database: databaseUp ? 'up' : 'down',
    time: new Date().toISOString(),
  });
});

app.get('/docs.json', (req, res) => {
  res.json(openApiDocument);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use('/auth', authRouter);
app.use('/users', usersRouter);
app.use(notFound);
app.use(errorHandler);
