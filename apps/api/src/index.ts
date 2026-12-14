import express from 'express';
import { APP_NAME } from '@fieldops/shared';
import { requestLogger } from './middleware/request-logger.ts';
import { errorHandler, notFound } from './middleware/error-handler.ts';
import { isDatabaseUp } from './db.ts';
import { authRouter } from './auth/auth.routes.ts';
import { usersRouter } from './users/users.routes.ts';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(requestLogger);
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
app.use('/auth', authRouter);
app.use('/users', usersRouter);
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start the API: ${error.message}`);
    process.exit(1);
  }
  console.log(`${APP_NAME} API is listening on http://localhost:${PORT}`);
});
