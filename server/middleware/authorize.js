/**
 * Role-Based Access Control (RBAC) middleware factory.
 * Restricts route access to users whose req.user.role matches one of the allowed roles.
 */
function authorize(...roles) {
  return function roleMiddleware(req, res, next) {
    // authGuard must run first to populate req.user; reject if role is missing or unauthorized.
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to access this resource.',
      });
    }

    return next();
  };
}

module.exports = authorize;
