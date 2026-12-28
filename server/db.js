import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';

const defaultPath = fileURLToPath(new URL('./tasks.db', import.meta.url));
const db = new Database(process.env.DB_PATH || defaultPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

export default db;
