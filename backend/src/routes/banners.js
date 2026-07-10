const express = require('express');
const multer = require('multer');
const path = require('path');
const { getDb } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'banner-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.get('/', (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC', [], (err, banners) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch banners.' });
    res.json({ banners });
  });
});

router.get('/all', authenticateToken, (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM banners ORDER BY sort_order ASC', [], (err, banners) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch banners.' });
    res.json({ banners });
  });
});

router.post('/', authenticateToken, upload.single('image'), (req, res) => {
  const { title_ar, title_en, subtitle_ar, subtitle_en, bg_color, link, sort_order } = req.body;
  if (!title_ar || !title_en) {
    return res.status(400).json({ error: 'Title (AR/EN) is required.' });
  }
  const image = req.file ? req.file.filename : '';
  const db = getDb();
  db.run(
    `INSERT INTO banners (title_ar, title_en, subtitle_ar, subtitle_en, bg_color, image, link, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title_ar, title_en, subtitle_ar || '', subtitle_en || '', bg_color || '#1a1a2e', image, link || '', sort_order || 0],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create banner.' });
      res.status(201).json({
        message: 'Banner created.',
        banner: {
          id: this.lastID,
          title_ar, title_en,
          subtitle_ar: subtitle_ar || '',
          subtitle_en: subtitle_en || '',
          bg_color: bg_color || '#1a1a2e',
          image,
          link: link || '',
          sort_order: sort_order || 0
        }
      });
    }
  );
});

router.put('/:id', authenticateToken, upload.single('image'), (req, res) => {
  const { title_ar, title_en, subtitle_ar, subtitle_en, bg_color, link, sort_order, is_active } = req.body;
  if (!title_ar || !title_en) {
    return res.status(400).json({ error: 'Title (AR/EN) is required.' });
  }
  const db = getDb();

  if (req.file) {
    const image = req.file.filename;
    db.run(
      `UPDATE banners SET title_ar = ?, title_en = ?, subtitle_ar = ?, subtitle_en = ?, bg_color = ?, image = ?, link = ?, sort_order = ?, is_active = ? WHERE id = ?`,
      [title_ar, title_en, subtitle_ar || '', subtitle_en || '', bg_color || '#1a1a2e', image, link || '', sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id],
      function (err) {
        if (err) return res.status(500).json({ error: 'Failed to update banner.' });
        if (this.changes === 0) return res.status(404).json({ error: 'Banner not found.' });
        res.json({ message: 'Banner updated.' });
      }
    );
  } else {
    db.run(
      `UPDATE banners SET title_ar = ?, title_en = ?, subtitle_ar = ?, subtitle_en = ?, bg_color = ?, link = ?, sort_order = ?, is_active = ? WHERE id = ?`,
      [title_ar, title_en, subtitle_ar || '', subtitle_en || '', bg_color || '#1a1a2e', link || '', sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id],
      function (err) {
        if (err) return res.status(500).json({ error: 'Failed to update banner.' });
        if (this.changes === 0) return res.status(404).json({ error: 'Banner not found.' });
        res.json({ message: 'Banner updated.' });
      }
    );
  }
});

router.delete('/:id', authenticateToken, (req, res) => {
  const db = getDb();
  db.run('DELETE FROM banners WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete banner.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Banner not found.' });
    res.json({ message: 'Banner deleted.' });
  });
});

module.exports = router;
