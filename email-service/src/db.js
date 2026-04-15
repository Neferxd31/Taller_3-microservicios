import Database from 'better-sqlite3'
import { mkdirSync } from 'fs'

mkdirSync('/app/data', { recursive: true })

const db = new Database('/app/data/emails.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS emails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    recipient TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'sent',
    sent_at TEXT NOT NULL
  )
`)

export default db
