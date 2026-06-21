import dotenv from 'dotenv';
import crypto from 'node:crypto';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

// In dev we generate a throwaway secret so the app never crashes for missing env.
// In production a real JWT_SECRET is mandatory.
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (isProd) {
    throw new Error('JWT_SECRET must be set in production. Refusing to start with an insecure default.');
  }
  jwtSecret = crypto.randomBytes(32).toString('hex');
  // eslint-disable-next-line no-console
  console.warn('[env] JWT_SECRET not set — using an ephemeral dev secret. Tokens reset on restart.');
}

export const env = {
  isProd,
  port: Number(process.env.PORT) || 5550,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mongoUri: process.env.MONGODB_URI || '',
  cryptoApiUrl: process.env.CRYPTO_API_URL || '',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};
