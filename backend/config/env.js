import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../.env') });

function stripWrappingQuotes(value) {
  return String(value || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');
}

function parseExpiresInMs(expiresIn) {
  const match = /^(\d+)([smhd])$/i.exec(String(expiresIn || '1d').trim());
  if (!match) {
    return 24 * 60 * 60 * 1000;
  }
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

const rawMongoUri = stripWrappingQuotes(process.env.MONGODB_URI);
const jwtSecret = stripWrappingQuotes(process.env.JWT_SECRET);
const jwtExpiresIn = stripWrappingQuotes(process.env.JWT_EXPIRES_IN) || '1d';

const vercelOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '',
].filter(Boolean);

const configuredOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

export function validateEnvironmentConfig() {
  if (!rawMongoUri) {
    throw new Error('Missing required environment variable: MONGODB_URI');
  }

  if (rawMongoUri.includes('<db_password>') || rawMongoUri.includes('<YOUR_ATLAS_PASSWORD>')) {
    throw new Error(
      'MONGODB_URI still contains a password placeholder. Replace it with your actual MongoDB Atlas password (without < > brackets).'
    );
  }

  if (!rawMongoUri.startsWith('mongodb+srv://') && !rawMongoUri.startsWith('mongodb://')) {
    throw new Error('MONGODB_URI must be a valid MongoDB connection string.');
  }

  if (!jwtSecret) {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }

  if (
    jwtSecret === 'your_secure_random_secret' ||
    jwtSecret === 'replace_with_a_secure_random_secret'
  ) {
    throw new Error(
      'JWT_SECRET still contains a placeholder value. Set a strong random secret.'
    );
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: rawMongoUri,
  databaseName: stripWrappingQuotes(process.env.DATABASE_NAME) || 'inkline_blog',
  clientOrigins: Array.from(new Set([...configuredOrigins, ...vercelOrigins])),
  jwtSecret,
  jwtExpiresIn,
  cookieMaxAgeMs: parseExpiresInMs(jwtExpiresIn),
  cookieName: stripWrappingQuotes(process.env.COOKIE_NAME) || 'inkline_token',
  csrfCookieName: stripWrappingQuotes(process.env.CSRF_COOKIE_NAME) || 'inkline_csrf',
};
