import { env } from '../config/env.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function isAllowedOrigin(origin, req) {
  if (!origin) return true;
  if (env.clientOrigins.includes(origin)) return true;

  if (req) {
    const host = req.get('host');
    if (host && origin === `${req.protocol}://${host}`) {
      return true;
    }
  }

  return false;
}

export function csrfProtection(req, res, next) {
  if (!MUTATING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && !isAllowedOrigin(origin, req)) {
    return res.status(403).json({
      success: false,
      message: 'Request origin is not permitted.',
    });
  }

  // Enforce double-submit CSRF token check for cookie-authenticated browser requests
  const hasAuthCookie = Boolean(req.cookies?.[env.cookieName]);
  if (origin && hasAuthCookie) {
    const csrfCookie = req.cookies?.[env.csrfCookieName];
    const csrfHeader = req.headers['x-csrf-token'];

    if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or missing CSRF token.',
      });
    }
  }

  return next();
}
