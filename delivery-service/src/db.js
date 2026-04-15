import Database from 'better-sqlite3'
import { mkdirSync } from 'fs'

mkdirSync('/app/data', { recursive: true })

const db = new Database('/app/data/delivery.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'welcome_package',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  )
`)

export default db
