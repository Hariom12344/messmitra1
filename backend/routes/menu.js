const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/menu/:mess_id - public
router.get('/:mess_id', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM menu_items WHERE mess_id = ? ORDER BY day_of_week, meal_type').all(req.params.mess_id);
    return res.json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/menu - mess owner only
router.post('/', auth, (req, res) => {
  try {
    if (req.user.role !== 'mess_owner') {
      return res.status(403).json({ success: false, message: 'Only mess owners can add menu items' });
    }
    const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
    if (!mess) return res.status(404).json({ success: false, message: 'Mess profile not found' });

    const { day_of_week, meal_type, items } = req.body;
    if (!day_of_week || !meal_type || !items) {
      return res.status(400).json({ success: false, message: 'day_of_week, meal_type, and items are required' });
    }

    const result = db.prepare(`
      INSERT OR REPLACE INTO menu_items (mess_id, day_of_week, meal_type, items)
      VALUES (?, ?, ?, ?)
    `).run(mess.id, day_of_week, meal_type, items);

    const item = db.prepare('SELECT * FROM menu_items WHERE mess_id = ? AND day_of_week = ? AND meal_type = ?').get(mess.id, day_of_week, meal_type);
    return res.status(201).json({ success: true, data: item, message: 'Menu item added' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/menu/:id - mess owner only
router.put('/:id', auth, (req, res) => {
  try {
    if (req.user.role !== 'mess_owner') {
      return res.status(403).json({ success: false, message: 'Only mess owners can update menu items' });
    }
    const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
    if (!mess) return res.status(404).json({ success: false, message: 'Mess profile not found' });

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ? AND mess_id = ?').get(req.params.id, mess.id);
    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });

    const { items } = req.body;
    db.prepare('UPDATE menu_items SET items = ? WHERE id = ?').run(items, req.params.id);
    return res.json({ success: true, message: 'Menu item updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/menu/:id - mess owner only
router.delete('/:id', auth, (req, res) => {
  try {
    if (req.user.role !== 'mess_owner') {
      return res.status(403).json({ success: false, message: 'Only mess owners can delete menu items' });
    }
    const mess = db.prepare('SELECT id FROM mess_profiles WHERE owner_id = ?').get(req.user.id);
    if (!mess) return res.status(404).json({ success: false, message: 'Mess profile not found' });

    const item = db.prepare('SELECT * FROM menu_items WHERE id = ? AND mess_id = ?').get(req.params.id, mess.id);
    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });

    db.prepare('DELETE FROM menu_items WHERE id = ?').run(req.params.id);
    return res.json({ success: true, message: 'Menu item deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
