-- Letters reported by the people who received them. status: new, dismissed, removed, gone
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS reports_status ON reports (status, created_at);
CREATE INDEX IF NOT EXISTS reports_proposal ON reports (proposal_id);
