import Database from 'better-sqlite3'
import { mkdirSync } from 'fs'

mkdirSync('/app/data', { recursive: true })

const db = new Database('/app/data/loyalty.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS loyalty (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )
`)

export default db
