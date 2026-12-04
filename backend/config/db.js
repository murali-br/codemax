import mongoose from 'mongoose';
import { env } from './env.js';

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (error) => {
    console.error('[MongoDB Runtime Error]', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB Disconnected] Connection to MongoDB Atlas was interrupted.');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[MongoDB Reconnected] Connection to MongoDB Atlas restored.');
  });
}

function classifyConnectionError(error) {
  const message = error?.message || '';
  if (error?.name === 'MongoParseError' || message.includes('Invalid scheme')) {
    return 'Invalid MongoDB connection URI format.';
  }
  if (error?.code === 8000 || message.toLowerCase().includes('authentication failed')) {
    return 'MongoDB Atlas authentication failed. Verify the database username and password in backend/.env.';
  }
  if (
    error?.name === 'MongooseServerSelectionError' ||
    message.toLowerCase().includes('whitelist') ||
    message.toLowerCase().includes('timed out')
  ) {
    return 'Unable to reach MongoDB Atlas cluster. Verify Atlas Network Access (IP allowlist) and network connectivity.';
  }
  return 'Failed to connect to MongoDB Atlas.';
}

export async function connectDatabase() {
  // Prevent duplicate connections if already connected or connecting
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return mongoose.connection;
  }

  registerConnectionListeners();

  try {
    const connection = await mongoose.connect(env.mongodbUri, {
      dbName: env.databaseName,
      serverSelectionTimeoutMS: 10000,
    });

    const dbLabel = env.mongodbUri.startsWith('mongodb+srv://') ? 'MongoDB Atlas' : 'MongoDB';

    console.log(
      `${dbLabel} connected: ${connection.connection.host}/${connection.connection.name}`
    );

    return connection;
  } catch (error) {
    const safeReason = classifyConnectionError(error);
    console.error('[MongoDB Connection Error]', safeReason);
    throw new Error(safeReason);
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
