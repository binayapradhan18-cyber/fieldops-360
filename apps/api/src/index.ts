import express from 'express';
import { APP_NAME } from '@fieldops/shared';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: APP_NAME, time: new Date().toISOString() });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start the API: ${error.message}`);
    process.exit(1);
  }
  console.log(`${APP_NAME} API is listening on http://localhost:${PORT}`);
});
