CREATE TABLE IF NOT EXISTS designs (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  spec TEXT NOT NULL,
  theme TEXT,
  prompt TEXT,
  provider TEXT,
  created_at INTEGER NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  public INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_designs_created ON designs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_designs_kind ON designs (kind, created_at DESC);

CREATE TABLE IF NOT EXISTS generations (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  prompt TEXT,
  provider TEXT,
  ok INTEGER NOT NULL DEFAULT 1,
  ms INTEGER,
  created_at INTEGER NOT NULL,
  ip TEXT
);

CREATE INDEX IF NOT EXISTS idx_generations_ip ON generations (ip, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generations_created ON generations (created_at DESC);
