import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { csrfProtection } from './middleware/csrfMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., Postman, curl) and configured frontend origins
      if (!origin || env.clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error('Origin not allowed by CORS');
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);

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

// 404 and error handling middleware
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
      await new Promise((resolve) => httpServer.close(resolve));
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
