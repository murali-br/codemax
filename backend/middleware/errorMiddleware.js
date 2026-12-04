export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request payload.',
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email address is already registered.',
      errors: {
        email: 'This email address is already registered.',
      },
    });
  }

  if (err?.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      errors[field] = detail.message;
    }
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier format.',
    });
  }

  if (
    err?.name === 'MongooseServerSelectionError' ||
    err?.name === 'MongoNetworkError' ||
    err?.name === 'MongoTimeoutError'
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database service is temporarily unavailable. Please try again shortly.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 ? 'Internal server error. Please try again later.' : err.message;

  if (statusCode >= 500) {
    console.error('[Server Error]', err.message);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
