const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const { pool } = require('../db');

// Register
router.post('/register', async (req, res) => {
  const { name, phone, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO Users (name, phone, email, password) VALUES (?, ?, ?, ?)',
      [name, phone, email, hash]
    );
    const token = jwt.sign({ user_id: result.insertId, email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { user_id: result.insertId, name, email, phone } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Email already registered' });
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ user_id: user.user_id, email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { user_id: user.user_id, name: user.name, email: user.email, phone: user.phone } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get profile
router.get('/profile', auth, async (req, res) => {
  const [rows] = await pool.query(
    'SELECT user_id, name, phone, email, created_at FROM Users WHERE user_id = ?',
    [req.user.user_id]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0]);
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  const { name, phone } = req.body;
  await pool.query('UPDATE Users SET name = ?, phone = ? WHERE user_id = ?', [name, phone, req.user.user_id]);
  res.json({ message: 'Profile updated' });
});

module.exports = router;
