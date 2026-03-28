const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/delivery
router.get('/', auth, (req, res) => {
  try {
    let deliveries;
    if (req.user.role === 'delivery_partner') {
      deliveries = db.prepare(`
        SELECT d.*, u.name as student_name, u.address as student_address, u.phone as student_phone,
               mp.mess_name
        FROM deliveries d
        JOIN users u ON u.id = d.student_id
        JOIN mess_profiles mp ON mp.id = d.mess_id
        WHERE d.delivery_partner_id = ?
        ORDER BY d.date DESC
      `).all(req.user.id);
    } else if (req.user.role === 'mess_owner') {
      const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
      if (!mess) return res.json({ success: true, data: [] });
      deliveries = db.prepare(`
        SELECT d.*, u.name as student_name, u.address as student_address,
               dp.name as partner_name
        FROM deliveries d
        JOIN users u ON u.id = d.student_id
        LEFT JOIN users dp ON dp.id = d.delivery_partner_id
        WHERE d.mess_id = ?
        ORDER BY d.date DESC
      `).all(mess.id);
    } else if (req.user.role === 'student') {
      deliveries = db.prepare(`
        SELECT d.*, mp.mess_name, dp.name as partner_name
        FROM deliveries d
        JOIN mess_profiles mp ON mp.id = d.mess_id
        LEFT JOIN users dp ON dp.id = d.delivery_partner_id
        WHERE d.student_id = ?
        ORDER BY d.date DESC
      `).all(req.user.id);
    } else {
      deliveries = [];
    }
    return res.json({ success: true, data: deliveries });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/delivery - mess owner only
router.post('/', auth, (req, res) => {
  try {
    if (req.user.role !== 'mess_owner') {
      return res.status(403).json({ success: false, message: 'Only mess owners can create deliveries' });
    }
    const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
    if (!mess) return res.status(404).json({ success: false, message: 'Mess profile not found' });

    const { date, meal_type, subscription_ids } = req.body;
    if (!date || !meal_type || !subscription_ids || !subscription_ids.length) {
      return res.status(400).json({ success: false, message: 'date, meal_type, and subscription_ids are required' });
    }

    const created = [];
    const placeholders = subscription_ids.map(() => '?').join(',');
    const subs = db.prepare(`
      SELECT s.*, u.address FROM subscriptions s
      JOIN users u ON u.id = s.student_id
      WHERE s.id IN (${placeholders}) AND s.mess_id = ?
    `).all(...subscription_ids, mess.id);

    const insertDelivery = db.prepare(`
      INSERT INTO deliveries (subscription_id, student_id, mess_id, date, meal_type, delivery_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertMany = db.transaction((rows) => {
      for (const sub of rows) {
        const result = insertDelivery.run(sub.id, sub.student_id, mess.id, date, meal_type, sub.address);
        created.push(result.lastInsertRowid);
      }
    });
    insertMany(subs);
    return res.status(201).json({ success: true, data: { created_ids: created }, message: `${created.length} deliveries created` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/delivery/:id/assign - mess owner only
router.put('/:id/assign', auth, (req, res) => {
  try {
    if (req.user.role !== 'mess_owner') {
      return res.status(403).json({ success: false, message: 'Only mess owners can assign deliveries' });
    }
    const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
    if (!mess) return res.status(404).json({ success: false, message: 'Mess not found' });

    const delivery = db.prepare('SELECT * FROM deliveries WHERE id = ? AND mess_id = ?').get(req.params.id, mess.id);
    if (!delivery) return res.status(404).json({ success: false, message: 'Delivery not found' });

    const { delivery_partner_id } = req.body;
    db.prepare("UPDATE deliveries SET delivery_partner_id = ?, status = 'assigned' WHERE id = ?").run(delivery_partner_id, req.params.id);
    return res.json({ success: true, message: 'Delivery assigned' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/delivery/:id/status - delivery partner
router.put('/:id/status', auth, (req, res) => {
  try {
    if (req.user.role !== 'delivery_partner') {
      return res.status(403).json({ success: false, message: 'Only delivery partners can update delivery status' });
    }
    const delivery = db.prepare('SELECT * FROM deliveries WHERE id = ? AND delivery_partner_id = ?').get(req.params.id, req.user.id);
    if (!delivery) return res.status(404).json({ success: false, message: 'Delivery not found' });

    const { status, notes } = req.body;
    db.prepare('UPDATE deliveries SET status = ?, notes = ? WHERE id = ?').run(status, notes || null, req.params.id);
    return res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
