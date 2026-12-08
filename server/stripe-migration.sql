CREATE TABLE IF NOT EXISTS stripe_checkouts (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  item_count INTEGER NOT NULL,
  payload TEXT NOT NULL,
  session_id TEXT UNIQUE,
  state TEXT NOT NULL DEFAULT 'pending'
);
