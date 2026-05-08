const errorHandler = (err, req, res, next) => {
  // Supabase errors come with a 'code' like 'PGRST125' — not a valid HTTP status
  // So we always compute a safe numeric statusCode first
  let statusCode = 500;
  let message    = err.message || 'Server error';

  // Only use err.statusCode if it's a valid HTTP status number
  if (err.statusCode && typeof err.statusCode === 'number' && err.statusCode >= 100 && err.statusCode < 600) {
    statusCode = err.statusCode;
  } else if (err.status && typeof err.status === 'number' && err.status >= 100 && err.status < 600) {
    statusCode = err.status;
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `${field} already exists`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(e => e.message).join(', ');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  // Supabase storage errors — log details for debugging
  if (err.error || err.statusCode === undefined) {
    console.error('Supabase/Storage error details:', JSON.stringify(err, null, 2));
    message = err.message || err.error || 'Storage upload failed';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;