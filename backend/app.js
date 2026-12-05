import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { csrfProtection, isAllowedOrigin } from './middleware/csrfMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const distDir = resolve(__dirname, '../dist');
const distIndexPath = resolve(distDir, 'index.html');

export function createApp({ serveStatic = false } = {}) {
  const app = express();

  // Trust reverse proxy headers (required for Vercel, Render, Railway, Nginx HTTPS cookies)
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    cors({
      origin(origin, callback) {
        if (isAllowedOrigin(origin, req)) {
          return callback(null, true);
        }
        const corsError = new Error('Origin not allowed by CORS');
        corsError.statusCode = 403;
        return callback(corsError);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    })(req, res, next);
  });

  app.use(express.json());
  app.use(cookieParser());
  app.use(csrfProtection);

  async function ensureDatabaseConnection(req, res, next) {
    if (mongoose.connection.readyState === 1) {
      return next();
    }
    try {
      await connectDatabase();
      return next();
    } catch (error) {
      return res.status(503).json({
        success: false,
        message: error?.message || 'Database service is not connected. Please try again shortly.',
      });
    }
  }

  // API health check route
  app.get('/api/health', async (req, res) => {
    let connectionError = '';
    if (mongoose.connection.readyState !== 1) {
      try {
        await connectDatabase();
      } catch (error) {
        connectionError = error?.message || 'Unable to connect to MongoDB.';
      }
    }

    const isDbConnected = mongoose.connection.readyState === 1;
    const isAtlasUri =
      env.mongodbUri.startsWith('mongodb+srv://') || env.mongodbUri.includes('.mongodb.net');
    const dbLabel = isAtlasUri ? 'MongoDB Atlas' : 'MongoDB';
    res.status(isDbConnected ? 200 : 503).json({
      success: isDbConnected,
      database: mongoose.connection.name || env.databaseName,
      configured: {
        hasMongoUri: Boolean(env.mongodbUri),
        isAtlasUri,
        hasJwtSecret: Boolean(env.jwtSecret),
        nodeEnv: env.nodeEnv,
      },
      message: isDbConnected
        ? `Blog Application backend server and ${dbLabel} are running.`
        : connectionError || `Blog Application backend is running, but ${dbLabel} is not connected.`,
    });
  });

  // REST API routes (guarded by DB readiness check)
  app.use('/api/auth', ensureDatabaseConnection, authRoutes);
  app.use('/api/blogs', ensureDatabaseConnection, blogRoutes);

  // Unknown /api routes always return JSON 404
  app.use('/api', notFoundHandler);

  // Serve built React frontend & SPA fallback when running unified server
  if (serveStatic && existsSync(distIndexPath)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(distIndexPath);
    });
  }

  // 404 and centralized error handling middleware
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp({ serveStatic: false });

export default app;
