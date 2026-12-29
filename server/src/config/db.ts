import mongoose from 'mongoose';
import { MongoClient, Db } from 'mongodb';
import { env } from './env.js';

let mongoClient: MongoClient | null = null;
let nativeDb: Db | null = null;
let connected = false;

export async function connectDatabase(): Promise<{ mongooseReady: boolean; db: Db | null }> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoClient = new MongoClient(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    await mongoClient.connect();
    nativeDb = mongoClient.db();
    connected = true;
    console.log('MongoDB connected (Mongoose + Better Auth native driver).');
    return { mongooseReady: true, db: nativeDb };
  } catch (err: any) {
    console.warn('MongoDB unavailable — running in graceful seed fallback mode:', err?.message || err);
    connected = false;
    return { mongooseReady: false, db: null };
  }
}

export function isDbConnected() {
  return connected && mongoose.connection.readyState === 1;
}

export function getNativeDb(): Db | null {
  return nativeDb;
}
