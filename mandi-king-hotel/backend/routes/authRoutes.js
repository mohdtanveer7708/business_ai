const express = require('express');
const { signAdminToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD || 'mandiking';

  if (username === expectedUser && password === expectedPass) {
    const token = signAdminToken(username);
    return res.json({
      message: 'Admin login successful.',
      token,
      admin: { username, role: 'admin' },
    });
  }

  return res.status(401).json({ error: 'Invalid admin username or password.' });
});

router.get('/me', requireAdmin, (req, res) => {
  return res.json({ admin: req.admin });
});

module.exports = router;
