const express = require('express');
const multer = require('multer');
const path = require('path');
const { getDb } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const TAX_RATE = 20;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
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

router.post('/', authenticateToken, upload.single('image'), (req, res) => {
  try {
    const { name_ar, name_en, description_ar, description_en, price, category_id } = req.body;

    if (!name_ar || !name_en || !price) {
      return res.status(400).json({ error: 'Product name (AR/EN) and price are required.' });
    }

    const parsedPrice = parseFloat(price);

    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: 'Invalid price.' });
    }

    const finalPrice = parsedPrice + (parsedPrice * TAX_RATE / 100);
    const image = req.file ? req.file.filename : '';
    const catId = category_id ? parseInt(category_id) : null;

    const db = getDb();

    db.run(
      `INSERT INTO products (name_ar, name_en, description_ar, description_en, price, tax_rate, final_price, image, user_id, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name_ar, name_en, description_ar || '', description_en || '', parsedPrice, TAX_RATE, finalPrice, image, req.user.id, catId],
      function (err) {
        if (err) {
          console.error('Insert error:', err);
          return res.status(500).json({ error: 'Failed to create product.' });
        }

        res.status(201).json({
          message: 'Product created successfully.',
          product: {
            id: this.lastID,
            name_ar, name_en,
            description_ar: description_ar || '',
            description_en: description_en || '',
            price: parsedPrice,
            tax_rate: TAX_RATE,
            final_price: finalPrice,
            image,
            user_id: req.user.id,
            category_id: catId
          }
        });
      }
    );
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

router.get('/', authenticateToken, (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM products WHERE user_id = ? ORDER BY created_at DESC', [req.user.id], (err, products) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch products.' });
    res.json({ products });
  });
});

router.get('/all', (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM products ORDER BY created_at DESC', [], (err, products) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch products.' });
    res.json({ products });
  });
});

router.get('/:id', (req, res) => {
  const db = getDb();
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, product) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch product.' });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product });
  });
});

router.delete('/:id', authenticateToken, (req, res) => {
  const db = getDb();
  db.run('DELETE FROM products WHERE id = ? AND user_id = ?', [req.params.id, req.user.id], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete product.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Product not found or unauthorized.' });
    res.json({ message: 'Product deleted successfully.' });
  });
});

module.exports = router;
