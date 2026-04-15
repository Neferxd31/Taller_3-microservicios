import express from 'express'
import cors from 'cors'
import amqp from 'amqplib'
import db from './db.js'

const app = express()
app.use(cors())
app.use(express.json())

const EXCHANGE = 'customer.created'

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'email-service' }))

app.get('/emails', (_, res) => {
  const records = db.prepare('SELECT * FROM emails ORDER BY sent_at DESC').all()
  res.json(records)
})

async function startConsumer() {
  const url = process.env.RABBITMQ_URL || 'amqp://localhost'
  const maxRetries = 15

  for (let i = 0; i < maxRetries; i++) {
    try {
      const connection = await amqp.connect(url)
      const channel = await connection.createChannel()
      await channel.assertExchange(EXCHANGE, 'fanout', { durable: true })
      // Cola exclusiva para este servicio
      const { queue } = await channel.assertQueue('email.queue', { durable: true })
      await channel.bindQueue(queue, EXCHANGE, '')

      console.log('email-service escuchando eventos customer.created...')

      channel.consume(queue, (msg) => {
        if (!msg) return

        const customer = JSON.parse(msg.content.toString())
        console.log('Evento recibido:', customer)

        const sent_at = new Date().toISOString()

        try {
          db.prepare(`
            INSERT INTO emails (customer_id, customer_name, recipient, subject, status, sent_at)
            VALUES (?, ?, ?, ?, 'sent', ?)
          `).run(
            customer.id,
            customer.name,
            customer.email,
            `Bienvenido a nuestro servicio, ${customer.name}!`,
            sent_at
          )

          console.log(`Email de bienvenida registrado para ${customer.email}`)
        } catch (err) {
          console.error('Error al guardar email:', err.message)
        }

        channel.ack(msg)
      })

      return
    } catch {
      console.log(`RabbitMQ no disponible, reintento ${i + 1}/${maxRetries}...`)
      await new Promise(r => setTimeout(r, 3000))
    }
  }
  throw new Error('No se pudo conectar a RabbitMQ')
}

const PORT = process.env.PORT || 3004

startConsumer().then(() => {
  app.listen(PORT, () => console.log(`email-service corriendo en puerto ${PORT}`))
})
