import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI.
 * In development, if no local MongoDB instance is reachable, seamlessly falls back
 * to an in-process MongoMemoryServer so the full app works out of the box.
 */
export async function connectDB(uri = process.env.MONGODB_URI, { allowFallback = true } = {}) {
  mongoose.set('strictQuery', true);

  if (uri) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return { conn, isInMemory: false };
    } catch (err) {
      const isRemoteUri = uri.startsWith('mongodb+srv://');
      if (process.env.NODE_ENV === 'production' || !allowFallback || isRemoteUri) {
        throw err;
      }
      console.warn(
        `Local MongoDB unavailable (${err.message}). Starting embedded MongoMemoryServer for development...`
      );
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri('letsconnect');
  const conn = await mongoose.connect(memUri);
  console.log(`Embedded MongoDB ready: ${memUri}`);
  return { conn, isInMemory: true };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
