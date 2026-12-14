-- Things the owner changes from the admin panel, as JSON. Today only `colors`.
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
