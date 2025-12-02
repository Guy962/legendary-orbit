const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'no auth header' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'malformed auth header' });
  const token = parts[1];
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    req.user = data;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'invalid token' });
  }
}

router.post('/', authMiddleware, (req, res) => {
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message required' });
  // Stubbed AI response — this will call GPT-5.x or other provider in next iterations
  const reply = `Jarvis (prototype) — reçu: "${message}". Réponse stub.`;
  res.json({ reply, user: req.user });
});

module.exports = router;
