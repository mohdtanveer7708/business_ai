const jwt = require('jsonwebtoken');

function getSecret() {
  return process.env.JWT_SECRET || 'mandi-king-hotel-dev-secret';
}

function signAdminToken(username) {
  return jwt.sign({ username, role: 'admin' }, getSecret(), { expiresIn: '7d' });
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getSecret());
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired admin session.' });
  }
}

module.exports = { signAdminToken, requireAdmin };
