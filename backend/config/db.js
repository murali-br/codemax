import mongoose from 'mongoose';
import { env, validateEnvironmentConfig } from './env.js';

// Global cache prevents duplicate connections across Vercel serverless invocations
const mongooseCache =
  globalThis.__inklineMongooseCache ||
  (globalThis.__inklineMongooseCache = {
    conn: null,
    promise: null,
    listenersRegistered: false,
  });

function registerConnectionListeners() {
  if (mongooseCache.listenersRegistered) return;
  mongooseCache.listenersRegistered = true;

  mongoose.connection.on('error', (error) => {
    console.error('[MongoDB Runtime Error]', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    mongooseCache.conn = null;
    mongooseCache.promise = null;
    console.warn('[MongoDB Disconnected] Connection to MongoDB was interrupted.');
  });

  mongoose.connection.on('reconnected', () => {
    mongooseCache.conn = mongoose.connection;
    console.log('[MongoDB Reconnected] Connection to MongoDB restored.');
  });
}

function classifyConnectionError(error) {
  const message = error?.message || '';
  const lower = message.toLowerCase();

  if (
    message.startsWith('Missing required environment variable:') ||
    message.includes('placeholder') ||
    message.includes('MONGODB_URI must be')
  ) {
    return message;
  }

  if (error?.name === 'MongoParseError' || lower.includes('invalid scheme') || lower.includes('unescaped')) {
    return 'Invalid MONGODB_URI format. Ensure special characters in your password (like @, :, /, ?, #, %) are URL-encoded.';
  }

  if (
    error?.code === 8000 ||
    lower.includes('authentication failed') ||
    lower.includes('bad auth')
  ) {
    return 'MongoDB Atlas authentication failed. Verify the database username and password in MONGODB_URI (remove < > brackets and URL-encode special characters).';
  }

  if (
    error?.name === 'MongooseServerSelectionError' ||
    lower.includes('whitelist') ||
    lower.includes('timed out') ||
    lower.includes('enotfound') ||
    lower.includes('econnrefused')
  ) {
    return 'Unable to reach MongoDB Atlas. Allow 0.0.0.0/0 in Atlas Network Access and verify MONGODB_URI.';
  }

  return 'Failed to connect to MongoDB.';
}

export async function connectDatabase() {
  validateEnvironmentConfig();

  if (mongoose.connection.readyState === 1) {
    mongooseCache.conn = mongoose.connection;
    return mongoose.connection;
  }

  if (mongooseCache.promise) {
    return mongooseCache.promise;
  }

  registerConnectionListeners();

  mongooseCache.promise = mongoose
    .connect(env.mongodbUri, {
      dbName: env.databaseName,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      maxPoolSize: 10,
    })
    .then((connection) => {
      mongooseCache.conn = connection.connection;
      const dbLabel =
        env.mongodbUri.startsWith('mongodb+srv://') || env.mongodbUri.includes('.mongodb.net')
          ? 'MongoDB Atlas'
          : 'MongoDB';
      console.log(
        `${dbLabel} connected: ${connection.connection.host}/${connection.connection.name}`
      );
      return connection.connection;
    })
    .catch((error) => {
      mongooseCache.conn = null;
      mongooseCache.promise = null;
      const safeReason = classifyConnectionError(error);
      console.error('[MongoDB Connection Error]', safeReason);
      throw new Error(safeReason);
    });

  return mongooseCache.promise;
}

export async function disconnectDatabase() {
  mongooseCache.conn = null;
  mongooseCache.promise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
