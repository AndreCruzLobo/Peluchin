import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import { useAdoptions } from '../adoptions/useAdoptions'
import type { TipoReporteProblema } from '../adoptions/adoption-context'
import { useAuth } from '../auth/useAuth'
import { generateAdoptionCertificate } from '../adoptions/generateAdoptionCertificate'

interface PropsMisSolicitudes {
  navegar: (ruta: string) => void
}

export default function MisSolicitudes({ navegar }: PropsMisSolicitudes) {
  const { solicitudes, isLoading, loadError, reportarProblema } = useAdoptions()
  const { user } = useAuth()
  const [reportandoId, setReportandoId] = useState<string | null>(null)
  const [tipoReporte, setTipoReporte] = useState<TipoReporteProblema>('Apoyo o consulta')
  const [motivoReporte, setMotivoReporte] = useState('')
  const [errorReporte, setErrorReporte] = useState('')

  // Cada usuario ve únicamente las solicitudes creadas desde su propia cuenta.
  const misSolicitudes = solicitudes.filter(
    (solicitud) => solicitud.usuarioId === user?.id,
  )

  const abrirFormularioReporte = (id: string) => {
    setReportandoId(id)
    setTipoReporte('Apoyo o consulta')
    setMotivoReporte('')
    setErrorReporte('')
  }

  const enviarReporte = async (evento: FormEvent<HTMLFormElement>, solicitudId: string) => {
    evento.preventDefault()
    const error = await reportarProblema(solicitudId, tipoReporte, motivoReporte)
    if (error) {
      setErrorReporte(error)
      return
    }
    setReportandoId(null)
    setMotivoReporte('')
    setErrorReporte('')
  }

  return (
    <main className="pagina">
      <div className="contenedor">
        <div className="encabezado-pagina">
          <span className="etiqueta">Mi cuenta</span>
          <h1>Mis solicitudes</h1>
          <p>Consulta el estado de tus solicitudes, seguimientos y canal de apoyo.</p>
        </div>

        {loadError && <p className="mensaje-error" role="alert">{loadError}</p>}
        {isLoading ? (
          <p className="estado-vacio" role="status">Cargando tus solicitudes…</p>
        ) : loadError ? null : misSolicitudes.length ? (
          <div className="lista-solicitudes">
            {misSolicitudes.map((solicitud) => {
              const claseEstado = solicitud.estado
                .toLowerCase()
                .replaceAll(' ', '-')

              return (
                <article className="tarjeta-solicitud tarjeta-solicitud-columna" key={solicitud.id}>
                  <div className="tarjeta-solicitud-cabecera">
                    <img src={solicitud.animalImagen} alt={solicitud.animalNombre} />
                    <div>
                      <h2>{solicitud.animalNombre}</h2>
                      <p>
                        Enviada el{' '}
                        {new Date(solicitud.fecha).toLocaleDateString('es-BO')}
                      </p>
                    </div>
                    <span className={`estado estado-${claseEstado}`}>
                      {solicitud.estado}
                    </span>
                  </div>

                  {solicitud.estado === 'Adoptada' && (
                    <div className="detalle-adopcion-usuario">
                      <div className="acciones-adopcion-usuario">
                        <Button
                          variante="secundario"
                          onClick={() => generateAdoptionCertificate(solicitud)}
                        >
                          Descargar constancia PDF
                        </Button>
                        {!solicitud.reporteProblema && (
                          <Button
                            variante="texto"
                            onClick={() =>
                              reportandoId === solicitud.id
                                ? setReportandoId(null)
                                : abrirFormularioReporte(solicitud.id)
                            }
                          >
                            Reportar problema / Devolución segura
                          </Button>
                        )}
                      </div>

                      {solicitud.seguimientos && solicitud.seguimientos.length > 0 && (
                        <div className="seguimientos-usuario">
                          <strong>Seguimiento post-adopción acordado</strong>
                          <ul>
                            {solicitud.seguimientos.map((seg) => (
                              <li key={seg.id}>
                                <span>Control {seg.etapa}:</span>{' '}
                                <strong>{seg.estado}</strong>
                                {seg.nota ? ` — ${seg.nota}` : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {solicitud.reporteProblema && (
                        <div className="estado-reporte-usuario" role="status">
                          <strong>
                            Aviso enviado ({solicitud.reporteProblema.tipo}) —{' '}
                            {solicitud.reporteProblema.atendido
                              ? 'Atendido por el albergue'
                              : 'Pendiente de respuesta'}
                          </strong>
                          <p>{solicitud.reporteProblema.motivo}</p>
                        </div>
                      )}

                      {reportandoId === solicitud.id && (
                        <form
                          className="formulario-reporte-usuario"
                          onSubmit={(evento) => enviarReporte(evento, solicitud.id)}
                        >
                          <p>
                            Si atraviesas una dificultad o ya no puedes cuidar a{' '}
                            <strong>{solicitud.animalNombre}</strong>, avísanos directamente.
                            Nunca lo abandones ni lo entregues a desconocidos.
                          </p>
                          <label>
                            Tipo de aviso
                            <select
                              value={tipoReporte}
                              onChange={(evento) =>
                                setTipoReporte(evento.target.value as TipoReporteProblema)
                              }
                            >
                              <option value="Apoyo o consulta">Apoyo o consulta</option>
                              <option value="Devolución segura">Devolución segura al albergue</option>
                            </select>
                          </label>
                          <label>
                            Cuéntanos qué sucede
                            <textarea
                              rows={3}
                              value={motivoReporte}
                              onChange={(evento) => setMotivoReporte(evento.target.value)}
                              placeholder="Describe la situación y cómo podemos contactarte..."
                              required
                            />
                          </label>
                          {errorReporte && (
                            <p className="mensaje-error" role="alert">
                              {errorReporte}
                            </p>
                          )}
                          <div className="acciones-reporte-usuario">
                            <Button type="submit">Enviar aviso al albergue</Button>
                            <Button
                              type="button"
                              variante="secundario"
                              onClick={() => setReportandoId(null)}
                            >
                              Cancelar
                            </Button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        ) : (
          <div className="estado-vacio">
            <h2>Aún no tienes solicitudes</h2>
            <p>Cuando envíes una solicitud, podrás consultar aquí su estado.</p>
          </div>
        )}

        <div className="centrar">
          <Button variante="secundario" onClick={() => navegar('/adopta')}>
            Ver animales
          </Button>
        </div>
      </div>
    </main>
  )
}
