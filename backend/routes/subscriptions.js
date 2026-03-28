const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/subscriptions/messes - public
router.get('/messes', (req, res) => {
  try {
    const messes = db.prepare(`
      SELECT mp.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone
      FROM mess_profiles mp
      JOIN users u ON u.id = mp.owner_id
      WHERE mp.is_active = 1
    `).all();
    return res.json({ success: true, data: messes });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/subscriptions
router.get('/', auth, (req, res) => {
  try {
    let subs;
    if (req.user.role === 'student') {
      subs = db.prepare(`
        SELECT s.*, mp.mess_name, mp.address as mess_address, mp.monthly_price, mp.weekly_price, mp.daily_price
        FROM subscriptions s
        JOIN mess_profiles mp ON mp.id = s.mess_id
        WHERE s.student_id = ?
        ORDER BY s.created_at DESC
      `).all(req.user.id);
    } else if (req.user.role === 'mess_owner') {
      const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
      if (!mess) return res.json({ success: true, data: [] });
      subs = db.prepare(`
        SELECT s.*, u.name as student_name, u.email as student_email, u.phone as student_phone
        FROM subscriptions s
        JOIN users u ON u.id = s.student_id
        WHERE s.mess_id = ?
        ORDER BY s.created_at DESC
      `).all(mess.id);
    } else {
      subs = [];
    }
    return res.json({ success: true, data: subs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/subscriptions
router.post('/', auth, (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can subscribe' });
    }
    const { mess_id, plan_type, start_date } = req.body;
    if (!mess_id || !plan_type || !start_date) {
      return res.status(400).json({ success: false, message: 'mess_id, plan_type, and start_date are required' });
    }
    const mess = db.prepare('SELECT * FROM mess_profiles WHERE id = ? AND is_active = 1').get(mess_id);
    if (!mess) return res.status(404).json({ success: false, message: 'Mess not found' });

    let end_date;
    let total_amount;
    const start = new Date(start_date);
    if (plan_type === 'daily') {
      const end = new Date(start); end.setDate(end.getDate() + 1);
      end_date = end.toISOString().split('T')[0];
      total_amount = mess.daily_price;
    } else if (plan_type === 'weekly') {
      const end = new Date(start); end.setDate(end.getDate() + 7);
      end_date = end.toISOString().split('T')[0];
      total_amount = mess.weekly_price;
    } else if (plan_type === 'monthly') {
      const end = new Date(start); end.setMonth(end.getMonth() + 1);
      end_date = end.toISOString().split('T')[0];
      total_amount = mess.monthly_price;
    } else {
      return res.status(400).json({ success: false, message: 'Invalid plan_type' });
    }

    const result = db.prepare(`
      INSERT INTO subscriptions (student_id, mess_id, plan_type, start_date, end_date, total_amount)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.user.id, mess_id, plan_type, start_date, end_date, total_amount);

    const sub = db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json({ success: true, data: sub, message: 'Subscription created' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/subscriptions/:id/status
router.put('/:id/status', auth, (req, res) => {
  try {
    const { status } = req.body;
    const sub = db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(req.params.id);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    if (req.user.role === 'student' && sub.student_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (req.user.role === 'mess_owner') {
      const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
      if (!mess || mess.id !== sub.mess_id) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
    }

    db.prepare('UPDATE subscriptions SET status = ? WHERE id = ?').run(status, req.params.id);
    return res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
