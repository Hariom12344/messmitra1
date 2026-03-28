const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/attendance/stats
router.get('/stats', auth, (req, res) => {
  try {
    let stats;
    if (req.user.role === 'student') {
      stats = db.prepare(`
        SELECT a.mess_id, mp.mess_name,
          SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
          SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_count
        FROM attendance a
        JOIN mess_profiles mp ON mp.id = a.mess_id
        WHERE a.student_id = ?
        GROUP BY a.mess_id
      `).all(req.user.id);
    } else if (req.user.role === 'mess_owner') {
      const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
      if (!mess) return res.json({ success: true, data: { present_count: 0, absent_count: 0 } });
      stats = db.prepare(`
        SELECT
          SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count,
          SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_count
        FROM attendance
        WHERE mess_id = ?
      `).get(mess.id);
    } else {
      stats = [];
    }
    return res.json({ success: true, data: stats });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/attendance
router.get('/', auth, (req, res) => {
  try {
    let records;
    if (req.user.role === 'student') {
      records = db.prepare(`
        SELECT a.*, mp.mess_name
        FROM attendance a
        JOIN mess_profiles mp ON mp.id = a.mess_id
        WHERE a.student_id = ?
        ORDER BY a.date DESC, a.meal_type
      `).all(req.user.id);
    } else if (req.user.role === 'mess_owner') {
      const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
      if (!mess) return res.json({ success: true, data: [] });
      records = db.prepare(`
        SELECT a.*, u.name as student_name, u.email as student_email
        FROM attendance a
        JOIN users u ON u.id = a.student_id
        WHERE a.mess_id = ?
        ORDER BY a.date DESC, a.meal_type
      `).all(mess.id);
    } else {
      records = [];
    }
    return res.json({ success: true, data: records });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/attendance
router.post('/', auth, (req, res) => {
  try {
    const { subscription_id, date, meal_type, status } = req.body;
    if (!subscription_id || !date || !meal_type) {
      return res.status(400).json({ success: false, message: 'subscription_id, date, and meal_type are required' });
    }

    const sub = db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(subscription_id);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    let marked_by = req.user.role;

    if (req.user.role === 'student' && sub.student_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (req.user.role === 'mess_owner') {
      const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
      if (!mess || mess.id !== sub.mess_id) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
    }

    const attendanceStatus = status || 'present';
    db.prepare(`
      INSERT OR REPLACE INTO attendance (subscription_id, student_id, mess_id, date, meal_type, status, marked_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(subscription_id, sub.student_id, sub.mess_id, date, meal_type, attendanceStatus, marked_by);

    return res.status(201).json({ success: true, message: 'Attendance marked' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
