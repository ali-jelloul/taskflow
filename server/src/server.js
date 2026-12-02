import mongoose from 'mongoose';
import { config } from './config.js';
import { createApp } from './app.js';

async function start() {
  await mongoose.connect(config.mongoUri);
  // eslint-disable-next-line no-console
  console.log(`Connected to MongoDB at ${config.mongoUri}`);

  const app = createApp();
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`TaskFlow API listening on http://localhost:${config.port}`);
  });
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start TaskFlow API:', error);
  process.exit(1);
});
