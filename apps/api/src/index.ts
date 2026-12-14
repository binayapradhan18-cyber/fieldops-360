import { APP_NAME } from '@fieldops/shared';
import { app } from './app.ts';

const PORT = Number(process.env.PORT ?? 4000);

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start the API: ${error.message}`);
    process.exit(1);
  }
  console.log(`${APP_NAME} API is listening on http://localhost:${PORT}`);
});
