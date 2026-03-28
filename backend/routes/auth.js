const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const auth = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'messmitra_jwt_secret_key_2024';

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { name, email, password, role, phone, address, mess_name } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and role are required' });
    }
    const validRoles = ['student', 'mess_owner', 'delivery_partner'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    const hashedPassword = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (name, email, password, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)');
    const result = stmt.run(name, email, hashedPassword, role, phone || null, address || null);
    const userId = result.lastInsertRowid;

    if (role === 'mess_owner') {
      if (!mess_name) {
        return res.status(400).json({ success: false, message: 'mess_name is required for mess_owner' });
      }
      db.prepare('INSERT INTO mess_profiles (owner_id, mess_name, address) VALUES (?, ?, ?)').run(userId, mess_name, address || null);
    }

    const token = jwt.sign({ id: userId, name, email, role }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ success: true, data: { token, user: { id: userId, name, email, role, phone, address } }, message: 'Registration successful' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address } }, message: 'Login successful' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  try {
    const user = db.prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/delivery-partners
router.get('/delivery-partners', auth, (req, res) => {
  try {
    const partners = db.prepare("SELECT id, name, email, phone FROM users WHERE role = 'delivery_partner'").all();
    return res.json({ success: true, data: partners });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
