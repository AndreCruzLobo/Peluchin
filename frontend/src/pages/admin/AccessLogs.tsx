import { useEffect, useState } from 'react'
import { apiRequest } from '../../auth/api'
import { useAuth } from '../../auth/useAuth'

interface RegistroAcceso {
  id: string
  userId: string | null
  usuario: string
  ip: string
  evento: 'ingreso' | 'salida'
  browser: string
  fechaHora: string
}

export default function AccessLogs() {
  const { token } = useAuth()
  const [registros, setRegistros] = useState<RegistroAcceso[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    void apiRequest<RegistroAcceso[]>('/access-logs', { token })
      .then((data) => {
        if (active) setRegistros(data)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'No se pudieron cargar los registros de acceso.',
          )
        }
      })
      .finally(() => {
        if (active) setCargando(false)
      })
    return () => {
      active = false
    }
  }, [token])

  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Administración</span>
            <h1>Registro de accesos</h1>
            <p>Últimos ingresos y salidas registrados por el servidor.</p>
          </div>
        </div>

        {error && (
          <p className="mensaje-error" role="alert">
            {error}
          </p>
        )}
        {cargando ? (
          <p role="status">Cargando registros…</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla-accesos">
              <thead>
                <tr>
                  <th>Fecha y hora</th>
                  <th>Usuario</th>
                  <th>Evento</th>
                  <th>IP</th>
                  <th>Navegador</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((registro) => (
                  <tr key={registro.id}>
                    <td>{new Date(registro.fechaHora).toLocaleString('es-BO')}</td>
                    <td>{registro.usuario}</td>
                    <td>
                      <span className={`estado estado-${registro.evento}`}>
                        {registro.evento}
                      </span>
                    </td>
                    <td>{registro.ip}</td>
                    <td className="navegador-acceso">{registro.browser || 'No informado'}</td>
                  </tr>
                ))}
                {!registros.length && !error && (
                  <tr>
                    <td colSpan={5}>Todavía no hay eventos de acceso registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
