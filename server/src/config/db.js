import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

/**
 * Connects to a real MongoDB when MONGODB_URI is provided.
 * Otherwise boots a managed in-memory MongoDB instance so the project
 * runs out of the box without any local database installation.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (uri) {
    await mongoose.connect(uri);
    console.log(`[db] Connected to MongoDB at ${uri.replace(/\/\/.*@/, '//***@')}`);
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI is required when NODE_ENV=production.');
  }

  console.log('[db] No MONGODB_URI found — starting in-memory MongoDB...');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'swiftroute' },
  });
  await mongoose.connect(memoryServer.getUri(), { dbName: 'swiftroute' });
  console.log('[db] In-memory MongoDB ready. Demo data will reset on restart.');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
