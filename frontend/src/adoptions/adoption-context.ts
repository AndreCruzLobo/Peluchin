import { createContext } from 'react'

// Los estados describen la revisión de la solicitud, no el estado del animal.
export type EstadoSolicitud =
  | 'Pendiente'
  | 'Aprobada para visita'
  | 'No aprobada'
  | 'Adoptada'
  | 'Cerrada'

export type EtapaSeguimiento = '15 días' | '30 días' | '3 meses'
export type EstadoSeguimiento = 'Pendiente' | 'En buen estado' | 'Requiere apoyo'

export interface SeguimientoPostAdopcion {
  id: string
  etapa: EtapaSeguimiento
  estado: EstadoSeguimiento
  nota: string
  fechaActualizacion?: string
}

export type TipoReporteProblema = 'Apoyo o consulta' | 'Devolución segura'

export interface ReporteProblemaAdopcion {
  tipo: TipoReporteProblema
  motivo: string
  fecha: string
  atendido: boolean
}

export interface DatosConfirmacionAdopcion {
  verificacionCI: boolean
  compromisoFisicoFirmado: boolean
  autorizadoPor: string
  observacionVisita: string
}

// Conservamos los datos necesarios para contactar, revisar la postulación y dar seguimiento.
export interface SolicitudAdopcion {
  id: string
  animalId: number
  animalNombre: string
  animalImagen: string
  usuarioId: string
  usuarioNombre: string
  usuarioEmail: string
  telefono: string
  direccion: string
  motivo: string
  tieneOtrosAnimales: 'Sí' | 'No'
  tieneEspacio: 'Sí' | 'No'
  aceptaLey700: boolean
  fecha: string
  estado: EstadoSolicitud
  fechaAdopcion?: string
  verificacionCI?: boolean
  compromisoFisicoFirmado?: boolean
  autorizadoPor?: string
  observacionVisita?: string
  seguimientos?: SeguimientoPostAdopcion[]
  reporteProblema?: ReporteProblemaAdopcion
}

export type NuevaSolicitud = Omit<
  SolicitudAdopcion,
  | 'id'
  | 'fecha'
  | 'estado'
  | 'fechaAdopcion'
  | 'verificacionCI'
  | 'compromisoFisicoFirmado'
  | 'autorizadoPor'
  | 'observacionVisita'
  | 'seguimientos'
  | 'reporteProblema'
>

export interface AdoptionContextValue {
  solicitudes: SolicitudAdopcion[]
  isLoading: boolean
  loadError: string
  crearSolicitud: (solicitud: NuevaSolicitud) => Promise<string | null>
  cambiarEstadoSolicitud: (id: string, estado: EstadoSolicitud) => Promise<string | null>
  confirmarAdopcion: (id: string, datos: DatosConfirmacionAdopcion) => Promise<string | null>
  actualizarSeguimiento: (
    solicitudId: string,
    seguimientoId: string,
    estado: EstadoSeguimiento,
    nota: string,
  ) => Promise<string | null>
  reportarProblema: (
    solicitudId: string,
    tipo: TipoReporteProblema,
    motivo: string,
  ) => Promise<string | null>
  marcarReporteAtendido: (solicitudId: string) => Promise<string | null>
}

// Este contexto entrega las mismas solicitudes al usuario y al panel admin.
export const AdoptionContext = createContext<AdoptionContextValue | null>(null)