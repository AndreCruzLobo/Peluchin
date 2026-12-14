import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import Button from '../components/Button'

interface VolunteerApplication {
  id: string
  disponibilidad: string
  motivacion: string
  estado: string
  fecha: string
}

interface PropsVoluntariado {
  navegar: (ruta: string) => void
}

export default function Voluntariado({ navegar }: PropsVoluntariado) {
  const { user, token } = useAuth()
  const [applications, setApplications] = useState<VolunteerApplication[]>([])
  const [disponibilidad, setDisponibilidad] = useState('')
  const [motivacion, setMotivacion] = useState('')
  const [isLoading, setIsLoading] = useState(Boolean(token))
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!token || user?.role !== 'user') return
    let active = true
    void apiRequest<VolunteerApplication[]>('/volunteers/mine', { token })
      .then((result) => {
        if (active) setApplications(result)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'No se pudieron cargar tus postulaciones.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, user?.role])

  const enviarPostulacion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) {
      navegar('/login')
      return
    }
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      const application = await apiRequest<VolunteerApplication>('/volunteers', {
        method: 'POST',
        token,
        body: { disponibilidad, motivacion },
      })
      setApplications((current) => [application, ...current])
      setDisponibilidad('')
      setMotivacion('')
      setSuccess('Tu postulación fue enviada al albergue.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo enviar la postulación.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="pagina">
      <div className="contenedor contenido-solicitud">
        <div className="encabezado-pagina">
          <span className="etiqueta">Súmate al equipo</span>
          <h1>Voluntariado</h1>
          <p>Cuéntanos cuándo puedes ayudar y qué tareas te interesan. El albergue revisará tu postulación.</p>
        </div>

        {!user ? (
          <div className="estado-vacio">
            <p>Inicia sesión para enviar y consultar tu postulación.</p>
            <Button onClick={() => navegar('/login')}>Iniciar sesión</Button>
          </div>
        ) : user.role !== 'user' ? (
          <p className="estado-vacio">Las postulaciones de voluntariado se gestionan desde una cuenta de usuario.</p>
        ) : (
          <>
            <form className="formulario formulario-amplio" onSubmit={enviarPostulacion}>
              <label>
                Disponibilidad
                <input
                  value={disponibilidad}
                  onChange={(event) => setDisponibilidad(event.target.value)}
                  minLength={3}
                  maxLength={120}
                  placeholder="Ej. sábados por la mañana"
                  required
                />
              </label>
              <label>
                ¿Cómo te gustaría ayudar?
                <textarea
                  value={motivacion}
                  onChange={(event) => setMotivacion(event.target.value)}
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                  placeholder="Paseos, limpieza, apoyo en actividades..."
                  required
                />
              </label>
              {error && <p className="mensaje-error" role="alert">{error}</p>}
              {success && <p className="mensaje-exito" role="status">{success}</p>}
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Enviando…' : 'Enviar postulación'}
              </Button>
            </form>

            <section className="panel-modulo">
              <h2>Mis postulaciones</h2>
              {isLoading ? (
                <p role="status">Cargando postulaciones…</p>
              ) : applications.length ? (
                <ul className="lista-registros">
                  {applications.map((application) => (
                    <li key={application.id}>
                      <strong>{application.estado}</strong>
                      <span>{application.disponibilidad}</span>
                      <small>{new Date(application.fecha).toLocaleDateString('es-BO')}</small>
                      <p>{application.motivacion}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Aún no has enviado postulaciones.</p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}
