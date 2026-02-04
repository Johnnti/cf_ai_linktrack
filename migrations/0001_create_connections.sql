-- Migration: Create connections table
DROP TABLE IF EXISTS connections;

CREATE TABLE connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  category TEXT NOT NULL,
  connected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster searches
CREATE INDEX idx_name ON connections(name);
CREATE INDEX idx_category ON connections(category);
CREATE INDEX idx_company ON connections(company);
