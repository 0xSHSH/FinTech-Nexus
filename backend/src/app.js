import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import { isMongoReady } from './config/db.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));

  // CORS from env-configured allow-list.
  app.use(
    cors({
      origin(origin, cb) {
        // allow same-origin / curl / mobile (no origin) and whitelisted origins
        if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
        return cb(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );

  if (!env.isProd) app.use(morgan('dev'));

  // Basic rate limiting on the API surface.
  app.use(
    '/api',
    rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false })
  );

  // Health check
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      mode: isMongoReady() ? 'mongodb' : 'in-memory-demo',
      demo: true,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/', (req, res) => {
    res.json({ name: 'FinTech Nexus API', docs: '/health', demo: true });
  });

  app.use('/api', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
