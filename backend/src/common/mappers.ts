import type {
  AdoptionRequest,
  Animal,
  FollowUp,
  User,
} from '../generated/prisma/client.js';
import {
  Especie,
  EstadoAnimal,
  EstadoSeguimiento,
  EstadoSolicitud,
  EtapaSeguimiento,
  Role,
  Sexo,
  TipoReporteProblema,
} from '../generated/prisma/enums.js';

export const especieToFrontend: Record<Especie, 'Perro' | 'Gato'> = {
  [Especie.PERRO]: 'Perro',
  [Especie.GATO]: 'Gato',
};

export const especieToPrisma: Record<'Perro' | 'Gato', Especie> = {
  Perro: Especie.PERRO,
  Gato: Especie.GATO,
};

export const sexoToFrontend: Record<Sexo, 'Macho' | 'Hembra'> = {
  [Sexo.MACHO]: 'Macho',
  [Sexo.HEMBRA]: 'Hembra',
};

export const sexoToPrisma: Record<'Macho' | 'Hembra', Sexo> = {
  Macho: Sexo.MACHO,
  Hembra: Sexo.HEMBRA,
};

export const estadoAnimalToFrontend: Record<
  EstadoAnimal,
  'Disponible' | 'En proceso' | 'Adoptado'
> = {
  [EstadoAnimal.DISPONIBLE]: 'Disponible',
  [EstadoAnimal.EN_PROCESO]: 'En proceso',
  [EstadoAnimal.ADOPTADO]: 'Adoptado',
};

export const estadoAnimalToPrisma: Record<
  'Disponible' | 'En proceso' | 'Adoptado',
  EstadoAnimal
> = {
  Disponible: EstadoAnimal.DISPONIBLE,
  'En proceso': EstadoAnimal.EN_PROCESO,
  Adoptado: EstadoAnimal.ADOPTADO,
};

export const estadoSolicitudToFrontend: Record<
  EstadoSolicitud,
  'Pendiente' | 'Aprobada para visita' | 'No aprobada' | 'Adoptada' | 'Cerrada'
> = {
  [EstadoSolicitud.PENDIENTE]: 'Pendiente',
  [EstadoSolicitud.APROBADA_PARA_VISITA]: 'Aprobada para visita',
  [EstadoSolicitud.NO_APROBADA]: 'No aprobada',
  [EstadoSolicitud.ADOPTADA]: 'Adoptada',
  [EstadoSolicitud.CERRADA]: 'Cerrada',
};

export const estadoSolicitudToPrisma: Record<
  'Pendiente' | 'Aprobada para visita' | 'No aprobada' | 'Adoptada' | 'Cerrada',
  EstadoSolicitud
> = {
  Pendiente: EstadoSolicitud.PENDIENTE,
  'Aprobada para visita': EstadoSolicitud.APROBADA_PARA_VISITA,
  'No aprobada': EstadoSolicitud.NO_APROBADA,
  Adoptada: EstadoSolicitud.ADOPTADA,
  Cerrada: EstadoSolicitud.CERRADA,
};

export const etapaSeguimientoToFrontend: Record<
  EtapaSeguimiento,
  '15 días' | '30 días' | '3 meses'
> = {
  [EtapaSeguimiento.DIAS_15]: '15 días',
  [EtapaSeguimiento.DIAS_30]: '30 días',
  [EtapaSeguimiento.MESES_3]: '3 meses',
};

export const estadoSeguimientoToFrontend: Record<
  EstadoSeguimiento,
  'Pendiente' | 'En buen estado' | 'Requiere apoyo'
> = {
  [EstadoSeguimiento.PENDIENTE]: 'Pendiente',
  [EstadoSeguimiento.EN_BUEN_ESTADO]: 'En buen estado',
  [EstadoSeguimiento.REQUIERE_APOYO]: 'Requiere apoyo',
};

export const estadoSeguimientoToPrisma: Record<
  'Pendiente' | 'En buen estado' | 'Requiere apoyo',
  EstadoSeguimiento
> = {
  Pendiente: EstadoSeguimiento.PENDIENTE,
  'En buen estado': EstadoSeguimiento.EN_BUEN_ESTADO,
  'Requiere apoyo': EstadoSeguimiento.REQUIERE_APOYO,
};

export const tipoReporteToFrontend: Record<
  TipoReporteProblema,
  'Apoyo o consulta' | 'Devolución segura'
> = {
  [TipoReporteProblema.APOYO_CONSULTA]: 'Apoyo o consulta',
  [TipoReporteProblema.DEVOLUCION_SEGURA]: 'Devolución segura',
};

export const tipoReporteToPrisma: Record<
  'Apoyo o consulta' | 'Devolución segura',
  TipoReporteProblema
> = {
  'Apoyo o consulta': TipoReporteProblema.APOYO_CONSULTA,
  'Devolución segura': TipoReporteProblema.DEVOLUCION_SEGURA,
};

export function mapUserResponse(user: User) {
  return {
    id: user.id,
    nombre: user.nombre,
    apellido: user.apellido,
    email: user.email,
    username: user.username,
    telefono: user.telefono,
    role: user.role === Role.ADMIN ? ('admin' as const) : ('user' as const),
    activo: user.activo,
    createdAt: user.createdAt.toISOString(),
  };
}

export function mapAnimalResponse(animal: Animal) {
  return {
    id: animal.id,
    nombre: animal.nombre,
    especie: especieToFrontend[animal.especie],
    edad: animal.edad,
    sexo: sexoToFrontend[animal.sexo],
    descripcion: animal.descripcion,
    imagen: animal.imagen,
    estado: estadoAnimalToFrontend[animal.estado],
    ubicacion: animal.ubicacion,
    activo: animal.activo,
  };
}

export function mapFollowUpResponse(followUp: FollowUp) {
  return {
    id: followUp.id,
    solicitudId: followUp.solicitudId,
    etapa: etapaSeguimientoToFrontend[followUp.etapa],
    estado: estadoSeguimientoToFrontend[followUp.estado],
    nota: followUp.nota,
    fechaActualizacion: followUp.fechaActualizacion?.toISOString(),
  };
}

export function mapAdoptionResponse(
  solicitud: AdoptionRequest & {
    animal: Pick<Animal, 'nombre' | 'imagen'>;
    seguimientos: FollowUp[];
  },
) {
  return {
    id: solicitud.id,
    animalId: solicitud.animalId,
    animalNombre: solicitud.animal.nombre,
    animalImagen: solicitud.animal.imagen,
    usuarioId: solicitud.usuarioId,
    usuarioNombre: solicitud.usuarioNombre,
    usuarioEmail: solicitud.usuarioEmail,
    telefono: solicitud.telefono,
    direccion: solicitud.direccion,
    motivo: solicitud.motivo,
    tieneOtrosAnimales: solicitud.tieneOtrosAnimales ? ('Sí' as const) : ('No' as const),
    tieneEspacio: solicitud.tieneEspacio ? ('Sí' as const) : ('No' as const),
    aceptaLey700: solicitud.aceptaLey700,
    fecha: solicitud.fecha.toISOString(),
    estado: estadoSolicitudToFrontend[solicitud.estado],
    fechaAdopcion: solicitud.fechaAdopcion?.toISOString(),
    verificacionCI: solicitud.verificacionCI,
    compromisoFisicoFirmado: solicitud.compromisoFisicoFirmado,
    autorizadoPor: solicitud.autorizadoPor ?? undefined,
    observacionVisita: solicitud.observacionVisita ?? undefined,
    seguimientos: solicitud.seguimientos.map(mapFollowUpResponse),
    reporteProblema:
      solicitud.reporteTipo && solicitud.reporteMotivo && solicitud.reporteFecha
        ? {
            tipo: tipoReporteToFrontend[solicitud.reporteTipo],
            motivo: solicitud.reporteMotivo,
            fecha: solicitud.reporteFecha.toISOString(),
            atendido: solicitud.reporteAtendido,
          }
        : undefined,
  };
}
