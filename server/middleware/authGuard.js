const jwt = require('jsonwebtoken');

/**
 * Verifies the Bearer JWT from the Authorization header and attaches req.user.
 */
function authGuard(req, res, next) {
  // 1. Read the Authorization header sent by the client.
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authorization header is missing.',
    });
  }

  // 2. Ensure the header follows the exact "Bearer <token>" scheme.
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({
      success: false,
      message: 'Authorization header is malformed. Expected Bearer <token>.',
    });
  }

  const token = parts[1];

  try {
    // 3. Verify token signature and expiration using the server JWT_SECRET.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach only identity and role to req.user for downstream authorization checks.
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication token has expired.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }
}

module.exports = authGuard;
