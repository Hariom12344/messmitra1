const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../messmitra.db'));

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('student', 'mess_owner', 'delivery_partner')),
  phone TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mess_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id INTEGER UNIQUE NOT NULL REFERENCES users(id),
  mess_name TEXT NOT NULL,
  description TEXT,
  monthly_price REAL DEFAULT 0,
  weekly_price REAL DEFAULT 0,
  daily_price REAL DEFAULT 0,
  address TEXT,
  is_active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES users(id),
  mess_id INTEGER NOT NULL REFERENCES mess_profiles(id),
  plan_type TEXT NOT NULL CHECK(plan_type IN ('daily', 'weekly', 'monthly')),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'paused', 'cancelled', 'expired')),
  total_amount REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mess_id INTEGER NOT NULL REFERENCES mess_profiles(id),
  day_of_week TEXT NOT NULL CHECK(day_of_week IN ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  meal_type TEXT NOT NULL CHECK(meal_type IN ('breakfast', 'lunch', 'dinner')),
  items TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(mess_id, day_of_week, meal_type)
);

CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subscription_id INTEGER NOT NULL REFERENCES subscriptions(id),
  student_id INTEGER NOT NULL REFERENCES users(id),
  mess_id INTEGER NOT NULL REFERENCES mess_profiles(id),
  date TEXT NOT NULL,
  meal_type TEXT NOT NULL CHECK(meal_type IN ('breakfast', 'lunch', 'dinner')),
  status TEXT DEFAULT 'present' CHECK(status IN ('present', 'absent')),
  marked_by TEXT DEFAULT 'student',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, mess_id, date, meal_type)
);

CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subscription_id INTEGER NOT NULL REFERENCES subscriptions(id),
  student_id INTEGER NOT NULL REFERENCES users(id),
  mess_id INTEGER NOT NULL REFERENCES mess_profiles(id),
  delivery_partner_id INTEGER REFERENCES users(id),
  date TEXT NOT NULL,
  meal_type TEXT NOT NULL CHECK(meal_type IN ('breakfast', 'lunch', 'dinner')),
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'assigned', 'picked_up', 'delivered', 'failed')),
  delivery_address TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

module.exports = db;
