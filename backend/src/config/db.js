import mongoose from 'mongoose';
import { env } from './env.js';

// Tracks whether a real MongoDB connection is live.
// The app is fully functional without it (in-memory demo store).
let mongoReady = false;

export const isMongoReady = () => mongoReady;

export async function connectDB() {
  if (!env.mongoUri) {
    console.warn(
      '[db] No MONGODB_URI provided — running in in-memory DEMO mode. ' +
        'Data resets on restart. Set MONGODB_URI to enable persistence.'
    );
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
    mongoReady = true;
    console.log('[db] Connected to MongoDB.');

    mongoose.connection.on('disconnected', () => {
      mongoReady = false;
      console.warn('[db] MongoDB disconnected — falling back to in-memory store.');
    });
    return true;
  } catch (err) {
    mongoReady = false;
    console.error(
      `[db] MongoDB connection failed (${err.message}). ` +
        'Continuing in in-memory DEMO mode so the app stays available.'
    );
    return false;
  }
}
