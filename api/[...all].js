import { createApp } from '../backend/app.js';
import { connectDatabase } from '../backend/config/db.js';

const app = createApp({ serveStatic: false });

export default async function handler(req, res) {
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? req.url : `/${req.url}`}`;
  }

  try {
    await connectDatabase();
  } catch {
    // Allow app /api/health and error handlers to return clean JSON 503 if DB is unavailable
  }

  return app(req, res);
}
