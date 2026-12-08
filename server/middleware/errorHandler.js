function errorHandler(err, req, res, next) {
  // Handle malformed JSON payloads produced by express.json()
  if (
    err.type === 'entity.parse.failed' ||
    (err instanceof SyntaxError && err.status === 400 && 'body' in err)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
    });
  }

  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; ') || 'Validation failed.',
    });
  }

  // Handle MongoDB duplicate key errors (e.g., duplicate email or trackingId)
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({
      success: false,
      message: duplicateField
        ? `An account or record with that ${duplicateField} already exists.`
        : 'Duplicate field value already exists.',
    });
  }

  // Handle Mongoose ObjectId / type cast failures
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}`,
    });
  }

  // Log unexpected internal errors only on the server
  console.error('Unhandled server error:', err);

  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
}

module.exports = errorHandler;
