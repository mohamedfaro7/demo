const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
let db;

function getDb() {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Database connection error:', err.message);
        process.exit(1);
      }
    });
  }
  return db;
}

function initializeDb() {
  const database = getDb();

  return new Promise((resolve, reject) => {
    database.serialize(() => {
      database.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name_ar TEXT NOT NULL,
          name_en TEXT NOT NULL,
          icon TEXT DEFAULT '📦',
          sort_order INTEGER DEFAULT 0,
          is_active INTEGER DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name_ar TEXT NOT NULL,
          name_en TEXT NOT NULL,
          description_ar TEXT DEFAULT '',
          description_en TEXT DEFAULT '',
          price REAL NOT NULL,
          tax_rate REAL NOT NULL DEFAULT 20.0,
          final_price REAL NOT NULL,
          image TEXT DEFAULT '',
          user_id INTEGER NOT NULL,
          category_id INTEGER DEFAULT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          FOREIGN KEY (category_id) REFERENCES categories(id)
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS banners (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title_ar TEXT NOT NULL,
          title_en TEXT NOT NULL,
          subtitle_ar TEXT DEFAULT '',
          subtitle_en TEXT DEFAULT '',
          bg_color TEXT DEFAULT '#1a1a2e',
          image TEXT DEFAULT '',
          link TEXT DEFAULT '',
          is_active INTEGER DEFAULT 1,
          sort_order INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      database.run('PRAGMA foreign_keys = ON');
    });

    database.all("PRAGMA table_info(products)", [], (err, columns) => {
      if (err) return resolve();
      if (columns && !columns.some(c => c.name === 'category_id')) {
        database.run("ALTER TABLE products ADD COLUMN category_id INTEGER DEFAULT NULL", [], () => {
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
}

module.exports = { getDb, initializeDb };
