import amqp from 'amqplib'

const EXCHANGE = 'customer.created'
let channel = null

async function connect() {
  const url = process.env.RABBITMQ_URL || 'amqp://localhost'
  const maxRetries = 15

  for (let i = 0; i < maxRetries; i++) {
    try {
      const connection = await amqp.connect(url)
      channel = await connection.createChannel()
      // fanout: envía el mensaje a TODOS los suscriptores
      await channel.assertExchange(EXCHANGE, 'fanout', { durable: true })
      console.log('Publisher conectado a RabbitMQ')
      return
    } catch {
      console.log(`RabbitMQ no disponible, reintento ${i + 1}/${maxRetries}...`)
      await new Promise(r => setTimeout(r, 3000))
    }
  }
  throw new Error('No se pudo conectar a RabbitMQ')
}

function publish(data) {
  if (!channel) throw new Error('Canal RabbitMQ no inicializado')
  // routingKey vacío porque fanout ignora el routing key
  channel.publish(EXCHANGE, '', Buffer.from(JSON.stringify(data)))
  console.log('Evento publicado:', data)
}

export { connect, publish }
