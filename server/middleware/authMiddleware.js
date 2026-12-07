const jwt = require('jsonwebtoken');

/**
 * Verifies the Bearer JWT from the Authorization header and attaches
 * the decoded user identity (id, role, email) to req.user.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided',
      data: null,
    });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Malformed authorization header',
      data: null,
    });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET is not configured'));
  }

  try {
    // Pin expected signing algorithm to HS256 to reject 'none' or key-confusion attacks
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      data: null,
    });
  }
};

/**
 * Restricts route access to users whose role matches one of the allowed roles.
 */
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to access this resource',
        data: null,
      });
    }
    return next();
  };
};

module.exports = {
  verifyToken,
  authorizeRole,
};
