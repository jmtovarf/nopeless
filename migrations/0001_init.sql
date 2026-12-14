CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  data TEXT NOT NULL,
  paid_at TEXT,
  opened_at TEXT,
  answer TEXT,
  mail TEXT,
  invites TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS proposals_created ON proposals (created_at);
CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, name)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS hits (key TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID;
-- Payments hold no names or emails, so they can outlive the letter they paid for.
-- amount and fee are in cents, for pesos too. status: created, review, paid, rejected, refunded
CREATE TABLE IF NOT EXISTS payments (
  ref TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  currency TEXT NOT NULL,
  amount INTEGER NOT NULL,
  fee INTEGER NOT NULL DEFAULT 0,
  fee_estimated INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  external TEXT,
  created_at TEXT NOT NULL,
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS payments_proposal ON payments (proposal_id);
CREATE INDEX IF NOT EXISTS payments_paid ON payments (paid_at);
-- status: new, reviewed, planned, done, declined
CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  lang TEXT NOT NULL,
  kind TEXT NOT NULL,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS suggestions_status ON suggestions (status, created_at);
