import Database from 'better-sqlite3';

export const initializeDatabase = (db: Database.Database) => {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      profile_picture TEXT,
      monthly_income REAL DEFAULT 0,
      currency_preference TEXT DEFAULT 'NPR',
      date_format_preference TEXT DEFAULT 'gregorian',
      language_preference TEXT DEFAULT 'en',
      theme_preference TEXT DEFAULT 'light',
      onboarding_completed INTEGER DEFAULT 0,
      email_verified INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Email verification tokens table
  db.exec(`
    CREATE TABLE IF NOT EXISTS email_verification_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      token TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Index for token lookups
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_email_verification_token
    ON email_verification_tokens(token);
  `);

  // Transactions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      payment_method TEXT,
      receipt_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Create index for faster queries
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_transactions_user_date
    ON transactions(user_id, date);
  `);

  // Budgets table
  db.exec(`
    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL,
      rollover_enabled INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, category, month, year)
    );
  `);

  // Savings Goals table
  db.exec(`
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      target_amount REAL NOT NULL,
      current_amount REAL DEFAULT 0,
      deadline TEXT,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'cancelled')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Goal Contributions table (to track individual contributions)
  db.exec(`
    CREATE TABLE IF NOT EXISTS goal_contributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      goal_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
    );
  `);

  // Bills/Reminders table
  db.exec(`
    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      frequency TEXT NOT NULL CHECK(frequency IN ('once', 'weekly', 'monthly', 'quarterly', 'yearly')),
      category TEXT,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'paid', 'overdue')),
      last_paid_date TEXT,
      reminder_days_before INTEGER DEFAULT 3,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Bill Payment History
  db.exec(`
    CREATE TABLE IF NOT EXISTS bill_payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bill_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      paid_date TEXT NOT NULL,
      transaction_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL
    );
  `);

  // Categories table (predefined + custom)
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name_en TEXT NOT NULL,
      name_ne TEXT,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'both')),
      icon TEXT,
      color TEXT,
      is_default INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Insert default categories
  const defaultCategories = [
    // Expense categories
    { name_en: 'Groceries', name_ne: 'किराना', type: 'expense', icon: '🛒', color: '#10b981' },
    { name_en: 'Transportation', name_ne: 'यातायात', type: 'expense', icon: '🚗', color: '#3b82f6' },
    { name_en: 'Utilities', name_ne: 'बिजुली/पानी', type: 'expense', icon: '⚡', color: '#f59e0b' },
    { name_en: 'Mobile Recharge', name_ne: 'मोबाइल', type: 'expense', icon: '📱', color: '#8b5cf6' },
    { name_en: 'Internet', name_ne: 'इन्टरनेट', type: 'expense', icon: '🌐', color: '#06b6d4' },
    { name_en: 'Education', name_ne: 'शिक्षा', type: 'expense', icon: '📚', color: '#ec4899' },
    { name_en: 'Healthcare', name_ne: 'स्वास्थ्य', type: 'expense', icon: '🏥', color: '#ef4444' },
    { name_en: 'Entertainment', name_ne: 'मनोरञ्जन', type: 'expense', icon: '🎬', color: '#f97316' },
    { name_en: 'Dining Out', name_ne: 'बाहिर खाना', type: 'expense', icon: '🍽️', color: '#14b8a6' },
    { name_en: 'Festivals/Ceremonies', name_ne: 'चाडपर्व', type: 'expense', icon: '🎉', color: '#a855f7' },
    { name_en: 'Rent', name_ne: 'घर भाडा', type: 'expense', icon: '🏠', color: '#6366f1' },
    { name_en: 'Insurance', name_ne: 'बीमा', type: 'expense', icon: '🛡️', color: '#84cc16' },
    { name_en: 'Investments', name_ne: 'लगानी', type: 'both', icon: '💰', color: '#22c55e' },
    { name_en: 'Shopping', name_ne: 'किनमेल', type: 'expense', icon: '🛍️', color: '#fb923c' },
    { name_en: 'Other', name_ne: 'अन्य', type: 'expense', icon: '📦', color: '#64748b' },

    // Income categories
    { name_en: 'Salary', name_ne: 'तलब', type: 'income', icon: '💼', color: '#10b981' },
    { name_en: 'Business', name_ne: 'व्यापार', type: 'income', icon: '🏢', color: '#3b82f6' },
    { name_en: 'Freelance', name_ne: 'फ्रीलान्स', type: 'income', icon: '💻', color: '#8b5cf6' },
    { name_en: 'Rental Income', name_ne: 'भाडा आम्दानी', type: 'income', icon: '🏘️', color: '#06b6d4' },
    { name_en: 'Other Income', name_ne: 'अन्य आम्दानी', type: 'income', icon: '💵', color: '#64748b' }
  ];

  const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (user_id, name_en, name_ne, type, icon, color, is_default)
    VALUES (NULL, ?, ?, ?, ?, ?, 1)
  `);

  for (const category of defaultCategories) {
    insertCategory.run(
      category.name_en,
      category.name_ne,
      category.type,
      category.icon,
      category.color
    );
  }

  console.log('✅ Database schema initialized successfully');
};
