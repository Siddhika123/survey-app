import Database from "better-sqlite3";

const db = new Database("database.sqlite");

// Store each submission as a JSON blob (simplest for take-home)
db.exec(`
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  payload TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

export default db;
