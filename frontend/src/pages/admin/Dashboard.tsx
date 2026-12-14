import { useEffect, useState } from 'react'
import { apiRequest } from '../../auth/api'
import { useAnimals } from '../../animals/useAnimals'
import { useAdoptions } from '../../adoptions/useAdoptions'
import { useAuth } from '../../auth/useAuth'
import { generateAdminSummaryReport } from '../../adoptions/generateAdminSummaryReport'

interface PropsDashboard {
  navegar: (ruta: string) => void
}

export default function Dashboard({ navegar }: PropsDashboard) {
  const { animals, isLoading: isLoadingAnimals, loadError: errorAnimales } = useAnimals()
  const {
    solicitudes,
    isLoading: isLoadingSolicitudes,
    loadError: errorSolicitudes,
  } = useAdoptions()
  const { user, token } = useAuth()
  const [registeredUsersCount, setRegisteredUsersCount] = useState<number | null>(null)
  const [errorUsuarios, setErrorUsuarios] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    void apiRequest<{ total: number }>('/users/count', { token })
      .then(({ total }) => {
        if (active) setRegisteredUsersCount(total)
      })
      .catch((cause: unknown) => {
        if (active) {
          setErrorUsuarios(
            cause instanceof Error
              ? cause.message
              : 'No se pudo cargar el total de usuarios.',
          )
        }
      })
    return () => {
      active = false
    }
  }, [token])
  // Todas las métricas consideran únicamente animales activos (eliminación lógica).
  const animalesActivos = animals.filter((animal) => animal.activo)
  const disponibles = animalesActivos.filter((animal) => animal.estado === 'Disponible').length
  const enProceso = animalesActivos.filter((animal) => animal.estado === 'En proceso').length
  const adoptados = animalesActivos.filter((animal) => animal.estado === 'Adoptado').length
  const totalActivos = animalesActivos.length
  const solicitudesPendientes = solicitudes.filter(
    (solicitud) => solicitud.estado === 'Pendiente',
  ).length

  const calcularPorcentaje = (cantidad: number) =>
    totalActivos === 0 ? 0 : Math.round((cantidad / totalActivos) * 100)

  const porcentajeDisponibles = calcularPorcentaje(disponibles)
  const porcentajeProceso = calcularPorcentaje(enProceso)
  const porcentajeAdoptados = calcularPorcentaje(adoptados)

  const descargarReporte = () => {
    if (isLoadingAnimals || isLoadingSolicitudes) {
      setErrorUsuarios('Espera a que se carguen los datos del sistema para generar el reporte.')
      return
    }
    if (errorAnimales || errorSolicitudes) {
      setErrorUsuarios(errorAnimales || errorSolicitudes)
      return
    }
    if (registeredUsersCount === null) {
      setErrorUsuarios('Espera a que se cargue el total real de usuarios para generar el reporte.')
      return
    }
    generateAdminSummaryReport({
      responsable: user ? `${user.nombre} ${user.apellido}`.trim() : 'Administración',
      animals,
      solicitudes,
      usuariosRegistrados: registeredUsersCount,
    })
  }

  // Las barras usan porcentajes proporcionales sobre el total de animales activos.
  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Panel administrativo</span>
            <h1>Hola, {user?.nombre ?? 'administración'}</h1>
            <p>Este es el resumen actual de Peluchín.</p>
          </div>
          <div className="acciones-encabezado-admin">
            <button type="button" className="boton-admin" onClick={descargarReporte}>
              Descargar reporte PDF
            </button>
            <button type="button" onClick={() => navegar('/inicio')}>
              ← Ver sitio público
            </button>
          </div>
        </div>

        <div className="resumen-admin">
          <article>
            <span>🐾</span>
            <p>Animales disponibles</p>
            <strong>{disponibles}</strong>
          </article>
          <article>
            <span>✉</span>
            <p>Solicitudes pendientes</p>
            <strong>{solicitudesPendientes}</strong>
          </article>
          <article>
            <span>♥</span>
            <p>Adopciones realizadas</p>
            <strong>{adoptados}</strong>
          </article>
          <article>
            <span>◉</span>
            <p>Usuarios registrados</p>
            <strong>{registeredUsersCount ?? '—'}</strong>
          </article>
        </div>
        {errorUsuarios && (
          <p className="mensaje-error" role="alert">
            {errorUsuarios}
          </p>
        )}
        {errorAnimales && <p className="mensaje-error" role="alert">{errorAnimales}</p>}
        {errorSolicitudes && <p className="mensaje-error" role="alert">{errorSolicitudes}</p>}
        {(isLoadingAnimals || isLoadingSolicitudes) && (
          <p className="estado-vacio" role="status">Cargando métricas…</p>
        )}

        <section className="grafico-admin">
          <div>
            <h2>Animales por estado</h2>
            <p>Distribución proporcional de los {totalActivos} animales activos.</p>
          </div>
          <div className="barras-grafico">
            <div>
              <span>Disponible</span>
              <span className="barra-pista">
                <i style={{ width: `${porcentajeDisponibles}%` }} />
              </span>
              <strong>{disponibles} ({porcentajeDisponibles}%)</strong>
            </div>
            <div>
              <span>En proceso</span>
              <span className="barra-pista">
                <i
                  className="barra-proceso"
                  style={{ width: `${porcentajeProceso}%` }}
                />
              </span>
              <strong>{enProceso} ({porcentajeProceso}%)</strong>
            </div>
            <div>
              <span>Adoptado</span>
              <span className="barra-pista">
                <i
                  className="barra-adoptado"
                  style={{ width: `${porcentajeAdoptados}%` }}
                />
              </span>
              <strong>{adoptados} ({porcentajeAdoptados}%)</strong>
            </div>
          </div>
        </section>

        <div className="acciones-admin">
          <button onClick={() => navegar('/admin/animales')}>
            Administrar animales →
          </button>
          <button onClick={() => navegar('/admin/solicitudes')}>
            Revisar solicitudes →
          </button>
          <button onClick={() => navegar('/admin/voluntariado')}>
            Revisar voluntariado →
          </button>
          <button onClick={() => navegar('/admin/donaciones')}>
            Revisar donaciones →
          </button>
          <button onClick={() => navegar('/admin/inventario')}>
            Administrar inventario →
          </button>
        </div>
      </div>
    </main>
  )
}
