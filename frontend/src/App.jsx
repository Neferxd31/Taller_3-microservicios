import { useState, useEffect, useCallback } from 'react'

const SERVICES = {
  customer:  'http://localhost:3001',
  loyalty:   'http://localhost:3002',
  delivery:  'http://localhost:3003',
  email:     'http://localhost:3004',
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('es-CO', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export default function App() {
  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg]         = useState(null) // { type: 'success'|'error', text }

  const [customers,  setCustomers]  = useState([])
  const [loyalty,    setLoyalty]    = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [emails,     setEmails]     = useState([])

  const fetchAll = useCallback(async () => {
    const safe = async (url) => {
      try {
        const r = await fetch(url)
        return r.ok ? r.json() : []
      } catch {
        return []
      }
    }

    const [c, l, d, e] = await Promise.all([
      safe(`${SERVICES.customer}/customers`),
      safe(`${SERVICES.loyalty}/loyalty`),
      safe(`${SERVICES.delivery}/deliveries`),
      safe(`${SERVICES.email}/emails`),
    ])

    setCustomers(c)
    setLoyalty(l)
    setDeliveries(d)
    setEmails(e)
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  async function handleSubmit(e) {
    e.preventDefault()
    setMsg(null)
    setLoading(true)

    try {
      const res = await fetch(`${SERVICES.customer}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMsg({ type: 'error', text: data.error || 'Error al crear cliente' })
      } else {
        setMsg({ type: 'success', text: `Cliente "${data.name}" creado. Evento publicado a los servicios.` })
        setName('')
        setEmail('')
        // Esperar un momento para que los consumidores procesen el evento
        setTimeout(fetchAll, 1500)
      }
    } catch {
      setMsg({ type: 'error', text: 'No se pudo conectar con customer-service' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <h1>Taller 3 — Microservicios Asíncronos</h1>

      {/* Formulario crear cliente */}
      <div className="card">
        <h2>Crear cliente</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Nombre</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Juan Pérez"
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="juan@email.com"
                required
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Creando...' : 'Crear cliente'}
            </button>
          </div>
        </form>
        {msg && (
          <p className={msg.type === 'error' ? 'error-msg' : 'success-msg'}>
            {msg.text}
          </p>
        )}
      </div>

      {/* Paneles de cada servicio */}
      <div className="panels-grid">

        {/* Clientes */}
        <div className="card">
          <div className="panel-header">
            <h2>Clientes registrados</h2>
            <button className="btn-refresh" onClick={fetchAll}>Actualizar</button>
          </div>
          {customers.length === 0 ? (
            <p className="empty">Sin clientes</p>
          ) : (
            <table>
              <thead>
                <tr><th>Nombre</th><th>Email</th><th>Fecha</th></tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.email}</td>
                    <td>{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Puntos de lealtad */}
        <div className="card">
          <div className="panel-header">
            <h2>Puntos de lealtad</h2>
          </div>
          {loyalty.length === 0 ? (
            <p className="empty">Sin registros</p>
          ) : (
            <table>
              <thead>
                <tr><th>Cliente</th><th>Puntos</th></tr>
              </thead>
              <tbody>
                {loyalty.map(l => (
                  <tr key={l.id}>
                    <td>{l.customer_name}</td>
                    <td><span className="badge badge-loyalty">{l.points} pts</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Envíos */}
        <div className="card">
          <div className="panel-header">
            <h2>Envíos pendientes</h2>
          </div>
          {deliveries.length === 0 ? (
            <p className="empty">Sin envíos</p>
          ) : (
            <table>
              <thead>
                <tr><th>Cliente</th><th>Tipo</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {deliveries.map(d => (
                  <tr key={d.id}>
                    <td>{d.customer_name}</td>
                    <td>{d.type}</td>
                    <td><span className="badge badge-pending">{d.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Emails */}
        <div className="card">
          <div className="panel-header">
            <h2>Emails enviados</h2>
          </div>
          {emails.length === 0 ? (
            <p className="empty">Sin emails</p>
          ) : (
            <table>
              <thead>
                <tr><th>Destinatario</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {emails.map(e => (
                  <tr key={e.id}>
                    <td>{e.recipient}</td>
                    <td><span className="badge badge-sent">{e.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  )
}
