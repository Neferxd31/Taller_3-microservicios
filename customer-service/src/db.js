import Database from 'better-sqlite3'
import { mkdirSync } from 'fs'

mkdirSync('/app/data', { recursive: true })

const db = new Database('/app/data/customers.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  )
`)

export default db
