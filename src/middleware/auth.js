const jwt = require('jsonwebtoken');
const { queryGet } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_nexusops_jwt_key_2026_hackathon_agentic_ai';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }

    const user = queryGet('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User no longer exists' });
    }

    req.user = user;
    next();
  });
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = { id: 'usr_guest', name: 'Demo Guest Operator', email: 'guest@nexusops.ai', role: 'operator' };
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      req.user = { id: 'usr_guest', name: 'Demo Guest Operator', email: 'guest@nexusops.ai', role: 'operator' };
      return next();
    }
    const user = queryGet('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);
    req.user = user || { id: 'usr_guest', name: 'Demo Guest Operator', email: 'guest@nexusops.ai', role: 'operator' };
    next();
  });
}

module.exports = {
  authenticateToken,
  optionalAuth,
  JWT_SECRET
};
