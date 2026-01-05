import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'gzl_secret_key_change_in_production';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '8h';

/**
 * Generate JWT token for authenticated employee
 * @param {Object} employee - Employee document
 * @returns {string} JWT token
 */
export const generateToken = (employee) => {
  const payload = {
    employee_id: employee.id,
    code: employee.code_employe,
    nom: employee.nom,
    prenom: employee.prenom,
    service: employee.service,
    email: employee.email,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
    issuer: 'gzl-auth-system',
    subject: employee.id,
  });
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {Object} Decoded token
 * @throws {Error} If token is invalid or expired
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expiré. Reconnexion requise.');
    }
    throw new Error('Token invalide');
  }
};

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header value
 * @returns {string|null} Token or null
 */
export const extractToken = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
};

/**
 * Check if token will expire soon (< 1 hour)
 * @param {Object} decoded - Decoded JWT payload
 * @returns {boolean}
 */
export const willExpireSoon = (decoded) => {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = decoded.exp - now;
  return expiresIn < 3600; // 1 hour
};

export default {
  generateToken,
  verifyToken,
  extractToken,
  willExpireSoon,
};
