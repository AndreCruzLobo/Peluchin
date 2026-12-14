import { useEffect, useState } from 'react'
import { apiRequest } from '../../auth/api'
import { useAuth } from '../../auth/useAuth'

interface VolunteerApplication {
  id: string
  nombre: string
  email: string
  disponibilidad: string
  motivacion: string
  estado: 'Pendiente' | 'Aceptada' | 'No aprobada' | 'Cerrada'
  fecha: string
}

const estados = ['Aceptada', 'No aprobada', 'Cerrada'] as const

export default function VoluntariadoAdmin() {
  const { token } = useAuth()
  const [applications, setApplications] = useState<VolunteerApplication[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    void apiRequest<VolunteerApplication[]>('/volunteers', { token })
      .then((result) => {
        if (active) setApplications(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las postulaciones.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const cambiarEstado = async (id: string, estado: (typeof estados)[number]) => {
    if (!token) return
    try {
      const updated = await apiRequest<VolunteerApplication>(`/volunteers/${id}/status`, {
        method: 'PATCH',
        token,
        body: { estado },
      })
      setApplications((current) =>
        current.map((application) => application.id === id ? updated : application),
      )
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la postulación.')
    }
  }

  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Administración</span>
            <h1>Voluntariado</h1>
            <p>Revisa postulaciones y registra su estado para cada persona.</p>
          </div>
        </div>
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {isLoading ? (
          <p className="estado-vacio" role="status">Cargando postulaciones…</p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr><th>Persona</th><th>Disponibilidad</th><th>Motivación</th><th>Fecha</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr key={application.id}>
                    <td><strong>{application.nombre}</strong><br /><a href={`mailto:${application.email}`}>{application.email}</a></td>
                    <td>{application.disponibilidad}</td>
                    <td>{application.motivacion}</td>
                    <td>{new Date(application.fecha).toLocaleDateString('es-BO')}</td>
                    <td>
                      {application.estado === 'Pendiente' ? (
                        <select
                          aria-label={`Estado de ${application.nombre}`}
                          value={application.estado}
                          onChange={(event) => {
                            if (estados.some((status) => status === event.target.value)) {
                              void cambiarEstado(application.id, event.target.value as (typeof estados)[number])
                            }
                          }}
                        >
                          <option>Pendiente</option>
                          {estados.map((estado) => <option key={estado}>{estado}</option>)}
                        </select>
                      ) : <span className="estado">{application.estado}</span>}
                    </td>
                  </tr>
                ))}
                {!applications.length && <tr><td colSpan={5}>Aún no hay postulaciones de voluntariado.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
