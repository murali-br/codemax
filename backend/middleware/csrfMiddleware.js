import { env } from '../config/env.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function csrfProtection(req, res, next) {
  if (!MUTATING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && !env.clientOrigins.includes(origin)) {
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
