import { Fragment, useState } from 'react'
import { useAdoptions } from '../../adoptions/useAdoptions'
import type {
  EstadoSeguimiento,
  EstadoSolicitud,
  SolicitudAdopcion,
} from '../../adoptions/adoption-context'
import { useAuth } from '../../auth/useAuth'
import { generateAdoptionCertificate } from '../../adoptions/generateAdoptionCertificate'

const estadosSolicitud: EstadoSolicitud[] = [
  'Pendiente',
  'Aprobada para visita',
  'No aprobada',
  'Cerrada',
]

const estadosSeguimiento: EstadoSeguimiento[] = [
  'Pendiente',
  'En buen estado',
  'Requiere apoyo',
]

export default function Solicitudes() {
  const {
    solicitudes,
    isLoading,
    loadError,
    cambiarEstadoSolicitud,
    confirmarAdopcion,
    actualizarSeguimiento,
    marcarReporteAtendido,
  } = useAdoptions()
  const { user } = useAuth()
  const [error, setError] = useState('')
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [verificacionCI, setVerificacionCI] = useState(false)
  const [compromisoFirmado, setCompromisoFirmado] = useState(false)
  const [observacionVisita, setObservacionVisita] = useState('')
  const [seguimientoAbiertoId, setSeguimientoAbiertoId] = useState<string | null>(null)
  const [notasSeguimiento, setNotasSeguimiento] = useState<Record<string, string>>({})

  const iniciarConfirmacion = (id: string) => {
    setConfirmingId(id)
    setVerificacionCI(false)
    setCompromisoFirmado(false)
    setObservacionVisita('')
    setError('')
  }

  // La acción final exige verificación presencial de CI, compromiso físico Ley 700 y responsable.
  const completarAdopcion = async (id: string) => {
    const autorizadoPor = user
      ? `${user.nombre} ${user.apellido} (${user.email})`.trim()
      : ''

    const mensajeError = await confirmarAdopcion(id, {
      verificacionCI,
      compromisoFisicoFirmado: compromisoFirmado,
      autorizadoPor,
      observacionVisita,
    })
    setError(mensajeError ?? '')
    if (!mensajeError) {
      setConfirmingId(null)
    }
  }

  // Calcula alertas de historial por solicitante sin bloquear ni discriminar automáticamente.
  const obtenerHistorialSolicitante = (actual: SolicitudAdopcion) => {
    const emailActual = actual.usuarioEmail.trim().toLowerCase()
    const otras = solicitudes.filter(
      (otra) =>
        otra.id !== actual.id &&
        (otra.usuarioId === actual.usuarioId ||
          otra.usuarioEmail.trim().toLowerCase() === emailActual),
    )

    const noAprobadasPrevias = otras.filter((item) => item.estado === 'No aprobada').length
    const adopcionesPrevias = otras.filter((item) => item.estado === 'Adoptada').length
    return { noAprobadasPrevias, adopcionesPrevias }
  }

  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Administración</span>
            <h1>Solicitudes de adopción</h1>
            <p>
              Revisa las postulaciones, verifica el historial y registra la entrega
              presencial bajo Ley 700.
            </p>
          </div>
        </div>

        {error && (
          <p className="mensaje-error" role="alert">
            {error}
          </p>
        )}
        {loadError && (
          <p className="mensaje-error" role="alert">{loadError}</p>
        )}

        {isLoading ? (
          <p className="estado-vacio" role="status">Cargando solicitudes…</p>
        ) : !loadError && <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Solicitante e historial</th>
                <th>Animal</th>
                <th>Fecha</th>
                <th>Motivo y compromiso</th>
                <th>Estado</th>
                <th>Acciones y constancia</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((solicitud) => {
                const historial = obtenerHistorialSolicitante(solicitud)
                const tieneSeguimientoAbierto = seguimientoAbiertoId === solicitud.id

                return (
                  <Fragment key={solicitud.id}>
                    <tr>
                      <td>
                        <strong>{solicitud.usuarioNombre}</strong>
                        <br />
                        <a href={`mailto:${solicitud.usuarioEmail}`}>
                          {solicitud.usuarioEmail}
                        </a>
                        <br />
                        <a href={`tel:${solicitud.telefono}`}>{solicitud.telefono}</a>

                        {historial.noAprobadasPrevias > 0 && (
                          <div className="alerta-historial alerta-historial-alerta">
                            ⚠ {historial.noAprobadasPrevias} solicitud(es) no aprobada(s) previa(s)
                          </div>
                        )}
                        {historial.adopcionesPrevias > 0 && (
                          <div className="alerta-historial alerta-historial-info">
                            ℹ {historial.adopcionesPrevias} adopción(es) previa(s) registrada(s)
                          </div>
                        )}
                        {solicitud.reporteProblema && (
                          <div
                            className={`alerta-historial ${
                              solicitud.reporteProblema.atendido
                                ? 'alerta-historial-info'
                                : 'alerta-historial-urgente'
                            }`}
                          >
                            {solicitud.reporteProblema.atendido
                              ? `✓ Aviso atendido (${solicitud.reporteProblema.tipo})`
                              : `🚨 ${solicitud.reporteProblema.tipo} reportada`}
                          </div>
                        )}
                      </td>
                      <td>{solicitud.animalNombre}</td>
                      <td>{new Date(solicitud.fecha).toLocaleDateString('es-BO')}</td>
                      <td>
                        <p className="texto-motivo-tabla">{solicitud.motivo}</p>
                        <small className="etiqueta-legal-tabla">
                          {solicitud.aceptaLey700
                            ? '✓ Aceptó verificación CI y Ley 700'
                            : 'Sin aceptación Ley 700 registrada'}
                        </small>
                        {solicitud.autorizadoPor && (
                          <small className="detalle-autorizacion-tabla">
                            Autorizó: {solicitud.autorizadoPor}
                            {solicitud.observacionVisita
                              ? ` · Obs: ${solicitud.observacionVisita}`
                              : ''}
                          </small>
                        )}
                      </td>
                      <td>
                        {solicitud.estado === 'Adoptada' ? (
                          <span className="estado estado-adoptada">Adoptada</span>
                        ) : (
                          <label className="estado-solicitud-control">
                            <span className="visualmente-oculto">Estado de la solicitud</span>
                            <select
                              value={solicitud.estado}
                              onChange={(evento) => {
                                void cambiarEstadoSolicitud(
                                  solicitud.id,
                                  evento.target.value as EstadoSolicitud,
                                ).then((message) => setError(message ?? ''))
                                setError('')
                              }}
                            >
                              {estadosSolicitud.map((estado) => (
                                <option key={estado} value={estado}>
                                  {estado}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                      </td>
                      <td className="acciones-tabla">
                        {solicitud.estado === 'Aprobada para visita' && (
                          confirmingId === solicitud.id ? (
                            <div
                              className="confirmacion-admin"
                              role="group"
                              aria-label="Confirmar adopción presencial"
                            >
                              <span className="confirmacion-admin-titulo">
                                Verificación presencial en albergue
                              </span>
                              <label className="confirmacion-check">
                                <input
                                  type="checkbox"
                                  checked={verificacionCI}
                                  onChange={(evento) => setVerificacionCI(evento.target.checked)}
                                />
                                <span>CI verificado en persona</span>
                              </label>
                              <label className="confirmacion-check">
                                <input
                                  type="checkbox"
                                  checked={compromisoFirmado}
                                  onChange={(evento) =>
                                    setCompromisoFirmado(evento.target.checked)
                                  }
                                />
                                <span>Compromiso físico Ley 700 firmado</span>
                              </label>
                              <label className="confirmacion-obs">
                                <span>Observación de la visita</span>
                                <input
                                  type="text"
                                  value={observacionVisita}
                                  onChange={(evento) =>
                                    setObservacionVisita(evento.target.value)
                                  }
                                  placeholder="Ej. Entrevista favorable, presentó CI"
                                />
                              </label>
                              <div className="confirmacion-admin-acciones">
                                <button
                                  type="button"
                                  className="boton-confirmar-adopcion"
                                  onClick={() => completarAdopcion(solicitud.id)}
                                >
                                  Confirmar entrega
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmingId(null)}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => iniciarConfirmacion(solicitud.id)}
                            >
                              Confirmar adopción presencial
                            </button>
                          )
                        )}
                        {solicitud.estado === 'Adoptada' && (
                          <div className="acciones-adoptada">
                            <button
                              type="button"
                              onClick={() => generateAdoptionCertificate(solicitud)}
                            >
                              Descargar PDF
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSeguimientoAbiertoId(
                                  tieneSeguimientoAbierto ? null : solicitud.id,
                                )
                              }
                            >
                              {tieneSeguimientoAbierto
                                ? 'Ocultar seguimiento'
                                : 'Seguimiento / Avisos'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>

                    {solicitud.estado === 'Adoptada' && tieneSeguimientoAbierto && (
                      <tr className="fila-seguimiento">
                        <td colSpan={6}>
                          <div className="panel-seguimiento-admin">
                            {solicitud.reporteProblema && (
                              <div className="alerta-reporte-admin">
                                <div>
                                  <strong>
                                    Aviso del adoptante: {solicitud.reporteProblema.tipo}
                                  </strong>{' '}
                                  ({new Date(solicitud.reporteProblema.fecha).toLocaleDateString('es-BO')})
                                  <p>{solicitud.reporteProblema.motivo}</p>
                                </div>
                                {!solicitud.reporteProblema.atendido ? (
                                  <button
                                    type="button"
                                    className="boton-admin"
                                    onClick={() => {
                                      void marcarReporteAtendido(solicitud.id).then((message) =>
                                        setError(message ?? ''),
                                      )
                                    }}
                                  >
                                    Marcar como atendido
                                  </button>
                                ) : (
                                  <span className="estado estado-disponible">Atendido</span>
                                )}
                              </div>
                            )}

                            <h3>Seguimiento post-adopción acordado</h3>
                            <div className="seguimientos-grid">
                              {(solicitud.seguimientos ?? []).map((seg) => {
                                const notaActual = notasSeguimiento[seg.id] ?? seg.nota
                                return (
                                  <div key={seg.id} className="tarjeta-seguimiento">
                                    <div className="tarjeta-seguimiento-top">
                                      <strong>Control {seg.etapa}</strong>
                                      <select
                                        aria-label={`Estado seguimiento ${seg.etapa}`}
                                        value={seg.estado}
                                        onChange={(evento) => {
                                          void actualizarSeguimiento(
                                            solicitud.id,
                                            seg.id,
                                            evento.target.value as EstadoSeguimiento,
                                            notaActual,
                                          ).then((message) => setError(message ?? ''))
                                        }}
                                      >
                                        {estadosSeguimiento.map((estadoSeg) => (
                                          <option key={estadoSeg} value={estadoSeg}>
                                            {estadoSeg}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <input
                                      type="text"
                                      value={notaActual}
                                      onChange={(evento) =>
                                        setNotasSeguimiento((prev) => ({
                                          ...prev,
                                          [seg.id]: evento.target.value,
                                        }))
                                      }
                                      placeholder="Nota breve del control..."
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        void actualizarSeguimiento(
                                          solicitud.id,
                                          seg.id,
                                          seg.estado,
                                          notaActual,
                                        ).then((message) => setError(message ?? ''))
                                      }}
                                    >
                                      Guardar nota
                                    </button>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
              {!solicitudes.length && (
                <tr>
                  <td colSpan={6}>Todavía no hay solicitudes recibidas.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>}
      </div>
    </main>
  )
}
