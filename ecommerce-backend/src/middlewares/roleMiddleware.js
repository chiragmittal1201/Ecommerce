const AppError = require('../utils/AppError');

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Insufficient permissions.',
          yourRole: req.user.role,
          allowedRoles: roles,
        });
      }

      next();
    } catch (error) {
      return next(new AppError(500, 'Internal server error'));
    }
  };
};

module.exports = authorizeRoles;
