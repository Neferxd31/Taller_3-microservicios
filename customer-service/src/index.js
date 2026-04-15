import express from 'express'
import cors from 'cors'
import db from './db.js'
import { connect, publish } from './publisher.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'customer-service' }))

app.get('/customers', (_, res) => {
  const customers = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all()
  res.json(customers)
})

app.post('/customers', (req, res) => {
  const { name, email } = req.body

  if (!name || !email) {
    return res.status(400).json({ error: 'name y email son requeridos' })
  }

  try {
    const created_at = new Date().toISOString()
    const result = db.prepare(
      'INSERT INTO customers (name, email, created_at) VALUES (?, ?, ?)'
    ).run(name, email, created_at)

    const customer = { id: result.lastInsertRowid, name, email, created_at }

    // Publicar evento asíncrono — los demás servicios lo consumen por su cuenta
    publish(customer)

    res.status(201).json(customer)
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'El email ya está registrado' })
    }
    res.status(500).json({ error: err.message })
  }
})

const PORT = process.env.PORT || 3001

connect().then(() => {
  app.listen(PORT, () => console.log(`customer-service corriendo en puerto ${PORT}`))
})
