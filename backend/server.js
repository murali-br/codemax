import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, validateEnvironmentConfig } from './config/env.js';

const app = createApp({ serveStatic: !process.env.VERCEL });

let httpServer = null;

async function startServer() {
  try {
    validateEnvironmentConfig();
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

const isMainModule =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (!process.env.VERCEL && isMainModule) {
  process.on('SIGINT', () => shutdownGracefully('SIGINT'));
  process.on('SIGTERM', () => shutdownGracefully('SIGTERM'));
  startServer();
}

export default app;
