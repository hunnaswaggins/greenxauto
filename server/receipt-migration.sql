CREATE TABLE IF NOT EXISTS order_receipts (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  customer_email_status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);
