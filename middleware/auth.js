import { verifyToken, extractToken } from '../utils/jwt.js';

/**
 * Middleware to verify JWT token
 * Required for all protected routes
 */
export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Token manquant',
      });
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: error.message,
    });
  }
};

/**
 * Middleware to check if request is from mobile app
 * Enforces stricter security for mobile endpoints
 */
export const mobileMiddleware = (req, res, next) => {
  const userAgent = req.headers['user-agent'] || '';
  const isMobile = /mobile|android|ios|iphone/i.test(userAgent);

  if (!isMobile) {
    return res.status(403).json({
      success: false,
      error: 'Accès mobile uniquement',
    });
  }

  next();
};

/**
 * Middleware to check service access
 * Ensures employee can only access their assigned service
 */
export const serviceAccessMiddleware = (allowedServices = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentification requise',
      });
    }

    if (
      allowedServices.length > 0 &&
      !allowedServices.includes(req.user.service)
    ) {
      return res.status(403).json({
        success: false,
        error: 'Accès non autorisé à ce service',
      });
    }

    next();
  };
};

/**
 * Middleware to check if request is from ERP (Desktop)
 * Only ERP can perform administrative tasks
 */
export const erpOnlyMiddleware = (req, res, next) => {
  const userAgent = req.headers['user-agent'] || '';
  const isERP = /windows|mac|linux|desktop/i.test(userAgent);

  if (!isERP) {
    return res.status(403).json({
      success: false,
      error: 'Accès ERP uniquement. Les opérations admin ne sont pas disponibles sur mobile.',
    });
  }

  next();
};

/**
 * Error handling middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Données invalides',
      details: Object.values(err.errors).map((e) => e.message),
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      error: `${field} existe déjà`,
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    error: err.message || 'Erreur serveur',
  });
};

export default {
  authMiddleware,
  mobileMiddleware,
  serviceAccessMiddleware,
  erpOnlyMiddleware,
  errorHandler,
};
