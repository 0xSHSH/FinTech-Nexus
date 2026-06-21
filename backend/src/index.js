import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { seedDemo } from './data/store.js';
import { createApp } from './app.js';

async function bootstrap() {
  const mongoReady = await connectDB();

  // Seed the in-memory demo store only when no database is connected.
  if (!mongoReady) await seedDemo();

  const app = createApp();

  app.listen(env.port, () => {
    console.log(`\n  FinTech Nexus API running on http://localhost:${env.port}`);
    console.log(`  Mode: ${mongoReady ? 'MongoDB' : 'in-memory DEMO'}`);
    console.log(`  Health: http://localhost:${env.port}/health`);
    if (!mongoReady) console.log('  Demo login: demo@fintechnexus.app / demo1234\n');
  });
}

bootstrap().catch((err) => {
  console.error('[fatal] Failed to start server:', err);
  process.exit(1);
});

// Don't let an unhandled rejection take the whole process down silently.
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});
