export class HttpError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message)
    this.statusCode = statusCode
    this.details = details
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    })
  }

  // Invalid JSON body
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ message: 'Invalid JSON request body.' })
  }

  // Mongoose validation error
  if (err?.name === 'ValidationError') {
    const errors = {}
    for (const [key, val] of Object.entries(err.errors || {})) {
      errors[key] = val.message
    }
    return res.status(400).json({
      message: 'Validation failed.',
      errors,
    })
  }

  // Mongoose cast error
  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier format.' })
  }

  // MongoDB duplicate key error
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'A duplicate record already exists.' })
  }

  console.error('Unhandled API error:', err)
  return res.status(500).json({
    message:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error.'
        : err?.message || 'Internal server error.',
  })
}
