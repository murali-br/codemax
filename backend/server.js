import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { csrfProtection, isAllowedOrigin } from './middleware/csrfMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const distDir = resolve(__dirname, '../dist');
const distIndexPath = resolve(distDir, 'index.html');

const app = express();

// Trust reverse proxy headers (required for Render, Railway, Heroku, Nginx HTTPS cookies)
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

function requireDatabaseConnection(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database service is not connected. Please try again shortly.',
    });
  }
  return next();
}

// API health check route
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const dbLabel = env.mongodbUri.startsWith('mongodb+srv://') ? 'MongoDB Atlas' : 'MongoDB';
  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    database: mongoose.connection.name || env.databaseName,
    message: isDbConnected
      ? `Blog Application backend server and ${dbLabel} are running.`
      : `Blog Application backend is running, but ${dbLabel} is not connected.`,
  });
});

// REST API routes (guarded by DB readiness check)
app.use('/api/auth', requireDatabaseConnection, authRoutes);
app.use('/api/blogs', requireDatabaseConnection, blogRoutes);

// Unknown /api routes always return JSON 404
app.use('/api', notFoundHandler);

// Serve built React frontend & SPA fallback when dist/ exists (unified production deployment)
if (existsSync(distIndexPath)) {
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

let httpServer = null;

async function startServer() {
  try {
    await connectDatabase();
    httpServer = app.listen(env.port, () => {
      console.log(`Blog backend server listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server due to database connection error:', error.message);
    process.exit(1);
  }
}

async function shutdownGracefully(signal) {
  console.log(`Received ${signal}. Shutting down server and database connection...`);
  try {
    if (httpServer) {
      await new Promise((resolveClose) => httpServer.close(resolveClose));
    }
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdownGracefully('SIGINT'));
process.on('SIGTERM', () => shutdownGracefully('SIGTERM'));

startServer();
