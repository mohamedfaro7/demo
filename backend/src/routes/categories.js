const express = require('express');
const { getDb } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM categories ORDER BY sort_order ASC', [], (err, categories) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch categories.' });
    res.json({ categories });
  });
});

router.get('/all', authenticateToken, (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM categories ORDER BY sort_order ASC', [], (err, categories) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch categories.' });
    res.json({ categories });
  });
});

router.post('/', authenticateToken, (req, res) => {
  const { name_ar, name_en, icon, sort_order, is_active } = req.body;
  if (!name_ar || !name_en) {
    return res.status(400).json({ error: 'Category name (AR/EN) is required.' });
  }
  const db = getDb();
  db.run(
    `INSERT INTO categories (name_ar, name_en, icon, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?)`,
    [name_ar, name_en, icon || '📦', sort_order || 0, is_active !== undefined ? is_active : 1],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create category.' });
      res.status(201).json({ message: 'Category created.', id: this.lastID });
    }
  );
});

router.put('/:id', authenticateToken, (req, res) => {
  const { name_ar, name_en, icon, sort_order, is_active } = req.body;
  if (!name_ar || !name_en) {
    return res.status(400).json({ error: 'Category name (AR/EN) is required.' });
  }
  const db = getDb();
  db.run(
    `UPDATE categories SET name_ar = ?, name_en = ?, icon = ?, sort_order = ?, is_active = ? WHERE id = ?`,
    [name_ar, name_en, icon || '📦', sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update category.' });
      if (this.changes === 0) return res.status(404).json({ error: 'Category not found.' });
      res.json({ message: 'Category updated.' });
    }
  );
});

router.delete('/:id', authenticateToken, (req, res) => {
  const db = getDb();
  db.run('DELETE FROM categories WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete category.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Category not found.' });
    res.json({ message: 'Category deleted.' });
  });
});

module.exports = router;