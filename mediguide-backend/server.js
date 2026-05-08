import dotenv from 'dotenv';
import { createApp } from './src/app.js';
import { connectDatabase } from './config/database.js';

dotenv.config();

const port = process.env.PORT || 5000;
const app = createApp();

async function bootstrap() {
  await connectDatabase();

  app.listen(port, () => {
    console.log(`MediGuide API running on port ${port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start MediGuide API:', error);
  process.exit(1);
});
