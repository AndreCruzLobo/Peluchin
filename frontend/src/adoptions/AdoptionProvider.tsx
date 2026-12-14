import { useEffect, useState, type ReactNode } from 'react'
import { apiRequest } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import { useAnimals } from '../animals/useAnimals'
import {
  AdoptionContext,
  type AdoptionContextValue,
  type SeguimientoPostAdopcion,
  type SolicitudAdopcion,
} from './adoption-context'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

const LEGACY_ADOPTIONS_KEY = 'peluchin.adoption-requests.v1'

export function AdoptionProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth()
  const { reflejarAdopcion } = useAnimals()
  const [solicitudes, setSolicitudes] = useState<SolicitudAdopcion[]>([])
  const [completedRequest, setCompletedRequest] = useState('')
  const [requestError, setRequestError] = useState<{ key: string; message: string } | null>(null)
  const requestKey = token ?? 'anonymous'
  const isLoading = Boolean(token) && completedRequest !== requestKey
  const loadError =
    token && requestError?.key === requestKey ? requestError.message : ''

  useEffect(() => {
    localStorage.removeItem(LEGACY_ADOPTIONS_KEY)
  }, [])

  useEffect(() => {
    let active = true
    if (!token) return () => {
      active = false
    }

    void apiRequest<SolicitudAdopcion[]>('/adoptions', { token })
      .then((result) => {
        if (active) {
          setSolicitudes(result)
          setRequestError(null)
          setCompletedRequest(requestKey)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setRequestError({
            key: requestKey,
            message: getErrorMessage(error, 'No se pudieron cargar las solicitudes.'),
          })
          setCompletedRequest(requestKey)
        }
      })

    return () => {
      active = false
    }
  }, [token, user?.role, requestKey])

  const crearSolicitud: AdoptionContextValue['crearSolicitud'] = async (nuevaSolicitud) => {
    if (!nuevaSolicitud.aceptaLey700) {
      return 'Debes aceptar la verificación presencial de CI y el compromiso bajo la Ley 700.'
    }

    try {
      const created = await apiRequest<SolicitudAdopcion>('/adoptions', {
        method: 'POST',
        token,
        body: {
          animalId: nuevaSolicitud.animalId,
          usuarioNombre: nuevaSolicitud.usuarioNombre,
          usuarioEmail: nuevaSolicitud.usuarioEmail,
          telefono: nuevaSolicitud.telefono,
          direccion: nuevaSolicitud.direccion,
          motivo: nuevaSolicitud.motivo,
          tieneOtrosAnimales: nuevaSolicitud.tieneOtrosAnimales,
          tieneEspacio: nuevaSolicitud.tieneEspacio,
          aceptaLey700: nuevaSolicitud.aceptaLey700,
        },
      })
      setSolicitudes((current) => [created, ...current])
      return null
    } catch (error) {
      return getErrorMessage(error, 'No se pudo enviar la solicitud.')
    }
  }

  const cambiarEstadoSolicitud: AdoptionContextValue['cambiarEstadoSolicitud'] = async (
    id,
    estado,
  ) => {
    try {
      const updated = await apiRequest<SolicitudAdopcion>(`/adoptions/${id}/status`, {
        method: 'PATCH',
        token,
        body: { estado },
      })
      setSolicitudes((current) =>
        current.map((solicitud) => (solicitud.id === id ? updated : solicitud)),
      )
      return null
    } catch (error) {
      return getErrorMessage(error, 'No se pudo actualizar el estado de la solicitud.')
    }
  }

  const confirmarAdopcion: AdoptionContextValue['confirmarAdopcion'] = async (
    id,
    datos,
  ) => {
    if (!datos.verificacionCI || !datos.compromisoFisicoFirmado) {
      return 'Debes confirmar la verificación presencial de CI y la firma del compromiso físico (Ley 700).'
    }
    if (!datos.autorizadoPor.trim()) {
      return 'No se pudo identificar al administrador que autoriza la adopción.'
    }

    try {
      const updated = await apiRequest<SolicitudAdopcion>(`/adoptions/${id}/confirm`, {
        method: 'POST',
        token,
        body: {
          verificacionCI: datos.verificacionCI,
          compromisoFisicoFirmado: datos.compromisoFisicoFirmado,
          observacionVisita: datos.observacionVisita,
        },
      })
      reflejarAdopcion(updated.animalId)
      setSolicitudes((current) =>
        current.map((solicitud) =>
          solicitud.id === id ||
          (solicitud.animalId === updated.animalId &&
            (solicitud.estado === 'Pendiente' ||
              solicitud.estado === 'Aprobada para visita'))
            ? solicitud.id === id
              ? updated
              : { ...solicitud, estado: 'Cerrada' }
            : solicitud,
        ),
      )
      return null
    } catch (error) {
      return getErrorMessage(error, 'No se pudo confirmar la adopción.')
    }
  }

  const actualizarSeguimiento: AdoptionContextValue['actualizarSeguimiento'] = async (
    solicitudId,
    seguimientoId,
    estado,
    nota,
  ) => {
    try {
      const updatedFollowUp = await apiRequest<SeguimientoPostAdopcion>(
        `/followups/${seguimientoId}`,
        {
          method: 'PATCH',
          token,
          body: { estado, nota: nota.trim() },
        },
      )
      setSolicitudes((current) =>
        current.map((solicitud) =>
          solicitud.id !== solicitudId
            ? solicitud
            : {
                ...solicitud,
                seguimientos: (solicitud.seguimientos ?? []).map((followUp) =>
                  followUp.id === seguimientoId ? updatedFollowUp : followUp,
                ),
              },
        ),
      )
      return null
    } catch (error) {
      return getErrorMessage(error, 'No se pudo guardar el seguimiento.')
    }
  }

  const reportarProblema: AdoptionContextValue['reportarProblema'] = async (
    solicitudId,
    tipo,
    motivo,
  ) => {
    if (motivo.trim().length < 5) {
      return 'Describe brevemente la situación para que el albergue pueda ayudarte.'
    }
    try {
      const updated = await apiRequest<SolicitudAdopcion>(
        `/adoptions/${solicitudId}/report`,
        {
          method: 'POST',
          token,
          body: { tipo, motivo: motivo.trim() },
        },
      )
      setSolicitudes((current) =>
        current.map((solicitud) => (solicitud.id === solicitudId ? updated : solicitud)),
      )
      return null
    } catch (error) {
      return getErrorMessage(error, 'No se pudo enviar el aviso al albergue.')
    }
  }

  const marcarReporteAtendido: AdoptionContextValue['marcarReporteAtendido'] = async (
    solicitudId,
  ) => {
    try {
      const updated = await apiRequest<SolicitudAdopcion>(
        `/adoptions/${solicitudId}/report/attend`,
        { method: 'PATCH', token },
      )
      setSolicitudes((current) =>
        current.map((solicitud) => (solicitud.id === solicitudId ? updated : solicitud)),
      )
      return null
    } catch (error) {
      return getErrorMessage(error, 'No se pudo marcar el aviso como atendido.')
    }
  }

  return (
    <AdoptionContext.Provider
      value={{
        solicitudes: token ? solicitudes : [],
        isLoading,
        loadError,
        crearSolicitud,
        cambiarEstadoSolicitud,
        confirmarAdopcion,
        actualizarSeguimiento,
        reportarProblema,
        marcarReporteAtendido,
      }}
    >
      {children}
    </AdoptionContext.Provider>
  )
}
