import Database from 'better-sqlite3';

export function setupSchema(db: Database.Database) {
  // Table for app settings like cached subscriptions
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value BLOB
    );
  `);

  // Customers table - fields encrypted as BLOBs
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name BLOB,
      phone BLOB,
      aadhaar BLOB,
      address BLOB,
      balance REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Products table
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT UNIQUE,
      name BLOB,
      category TEXT,
      price REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Transactions overview
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      total_amount REAL,
      subtotal REAL,
      discount REAL,
      weight REAL,
      transport_source TEXT,
      transport_destination TEXT,
      transport_cost REAL,
      labour_cost REAL,
      commission REAL,
      other_cost REAL,
      additions REAL,
      date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );
  `);

  // Transaction items
  db.exec(`
    CREATE TABLE IF NOT EXISTS transaction_items (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity REAL,
      rate REAL,
      per_product_discount REAL,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  // Create Indexes for performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
    CREATE INDEX IF NOT EXISTS idx_customers_aadhaar ON customers(aadhaar);
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
  `);
}
