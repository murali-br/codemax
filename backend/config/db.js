import mongoose from 'mongoose';
import { env, validateEnvironmentConfig } from './env.js';

let listenersRegistered = false;
let connectionPromise = null;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (error) => {
    console.error('[MongoDB Runtime Error]', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB Disconnected] Connection to MongoDB was interrupted.');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[MongoDB Reconnected] Connection to MongoDB restored.');
  });
}

function classifyConnectionError(error) {
  const message = error?.message || '';
  if (error?.name === 'MongoParseError' || message.includes('Invalid scheme')) {
    return 'Invalid MongoDB connection URI format.';
  }
  if (error?.code === 8000 || message.toLowerCase().includes('authentication failed')) {
    return 'MongoDB Atlas authentication failed. Verify the database username and password.';
  }
  if (
    error?.name === 'MongooseServerSelectionError' ||
    message.toLowerCase().includes('whitelist') ||
    message.toLowerCase().includes('timed out')
  ) {
    return 'Unable to reach MongoDB cluster. Verify Network Access (IP allowlist) and connectivity.';
  }
  return 'Failed to connect to MongoDB.';
}

export async function connectDatabase() {
  validateEnvironmentConfig();

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  registerConnectionListeners();

  connectionPromise = mongoose
    .connect(env.mongodbUri, {
      dbName: env.databaseName,
      serverSelectionTimeoutMS: 10000,
    })
    .then((connection) => {
      const dbLabel = env.mongodbUri.startsWith('mongodb+srv://') ? 'MongoDB Atlas' : 'MongoDB';
      console.log(
        `${dbLabel} connected: ${connection.connection.host}/${connection.connection.name}`
      );
      return connection;
    })
    .catch((error) => {
      connectionPromise = null;
      const safeReason = classifyConnectionError(error);
      console.error('[MongoDB Connection Error]', safeReason);
      throw new Error(safeReason);
    });

  return connectionPromise;
}

export async function disconnectDatabase() {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
