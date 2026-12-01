CREATE TABLE mcp_authorizations (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  code_hash TEXT UNIQUE,
  scope TEXT NOT NULL CHECK (scope IN ('read', 'manage')),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  credential_id TEXT REFERENCES credentials(id) ON DELETE CASCADE,
  approved_at INTEGER,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_mcp_authorizations_user ON mcp_authorizations(user_id);
CREATE INDEX idx_mcp_authorizations_expires ON mcp_authorizations(expires_at);
