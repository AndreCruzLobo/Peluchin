import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EstadoAnimal,
  EstadoSolicitud,
  EtapaSeguimiento,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  estadoSolicitudToPrisma,
  mapAdoptionResponse,
  tipoReporteToPrisma,
} from '../common/mappers.js';
import { ConfirmAdoptionDto } from './dto/confirm-adoption.dto.js';
import { CreateAdoptionDto } from './dto/create-adoption.dto.js';
import { ReportProblemDto } from './dto/report-problem.dto.js';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto.js';

const solicitudInclude = {
  animal: { select: { nombre: true, imagen: true } },
  seguimientos: { orderBy: { createdAt: 'asc' as const } },
};

@Injectable()
export class AdoptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(usuarioId?: string) {
    const solicitudes = await this.prisma.adoptionRequest.findMany({
      where: usuarioId ? { usuarioId } : undefined,
      include: solicitudInclude,
      orderBy: { fecha: 'desc' },
    });
    return solicitudes.map(mapAdoptionResponse);
  }

  async findOne(id: string) {
    const solicitud = await this.prisma.adoptionRequest.findUnique({
      where: { id },
      include: solicitudInclude,
    });
    if (!solicitud) {
      throw new NotFoundException('Solicitud de adopción no encontrada.');
    }
    return mapAdoptionResponse(solicitud);
  }

  async create(dto: CreateAdoptionDto, usuarioId: string) {
    const animal = await this.prisma.animal.findUnique({
      where: { id: dto.animalId },
    });
    if (!animal || !animal.activo) {
      throw new NotFoundException('El animal no está activo en el catálogo.');
    }
    if (animal.estado !== EstadoAnimal.DISPONIBLE) {
      throw new BadRequestException('Este animal ya no recibe solicitudes.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: usuarioId },
    });
    if (!user || !user.activo) {
      throw new NotFoundException('El usuario solicitante no existe o está inactivo.');
    }

    const abierta = await this.prisma.adoptionRequest.findFirst({
      where: {
        usuarioId,
        animalId: dto.animalId,
        estado: {
          in: [EstadoSolicitud.PENDIENTE, EstadoSolicitud.APROBADA_PARA_VISITA],
        },
      },
    });
    if (abierta) {
      throw new ConflictException('Ya tienes una solicitud abierta para este animal.');
    }

    const created = await this.prisma.adoptionRequest.create({
      data: {
        animalId: dto.animalId,
        usuarioId,
        usuarioNombre: dto.usuarioNombre.trim(),
        usuarioEmail: dto.usuarioEmail.trim().toLowerCase(),
        telefono: dto.telefono.trim(),
        direccion: dto.direccion.trim(),
        motivo: dto.motivo.trim(),
        tieneOtrosAnimales: dto.tieneOtrosAnimales === 'Sí',
        tieneEspacio: dto.tieneEspacio === 'Sí',
        aceptaLey700: dto.aceptaLey700,
      },
      include: solicitudInclude,
    });

    return mapAdoptionResponse(created);
  }

  async updateStatus(id: string, dto: UpdateAdoptionStatusDto) {
    const actual = await this.prisma.adoptionRequest.findUnique({ where: { id } });
    if (!actual) {
      throw new NotFoundException('Solicitud de adopción no encontrada.');
    }
    if (actual.estado === EstadoSolicitud.ADOPTADA) {
      throw new BadRequestException(
        'No se puede cambiar el estado de una adopción ya confirmada.',
      );
    }

    const updated = await this.prisma.adoptionRequest.update({
      where: { id },
      data: { estado: estadoSolicitudToPrisma[dto.estado] },
      include: solicitudInclude,
    });
    return mapAdoptionResponse(updated);
  }

  async confirmAdoption(
    id: string,
    dto: ConfirmAdoptionDto,
    autorizadoPor: string,
  ) {
    const solicitud = await this.prisma.adoptionRequest.findUnique({
      where: { id },
      include: { animal: true },
    });
    if (!solicitud) {
      throw new NotFoundException('No encontramos esta solicitud.');
    }
    if (solicitud.estado !== EstadoSolicitud.APROBADA_PARA_VISITA) {
      throw new BadRequestException(
        'Primero debes aprobar la solicitud para una visita presencial.',
      );
    }
    if (!solicitud.animal || !solicitud.animal.activo) {
      throw new BadRequestException('El animal ya no está activo en el catálogo.');
    }
    if (solicitud.animal.estado === EstadoAnimal.ADOPTADO) {
      throw new ConflictException('Este animal ya figura como adoptado.');
    }

    const fechaAdopcion = new Date();

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.animal.update({
        where: { id: solicitud.animalId },
        data: { estado: EstadoAnimal.ADOPTADO },
      });

      const confirmada = await tx.adoptionRequest.update({
        where: { id },
        data: {
          estado: EstadoSolicitud.ADOPTADA,
          fechaAdopcion,
          verificacionCI: dto.verificacionCI,
          compromisoFisicoFirmado: dto.compromisoFisicoFirmado,
          autorizadoPor,
          observacionVisita: dto.observacionVisita?.trim() ?? '',
          seguimientos: {
            create: [
              { etapa: EtapaSeguimiento.DIAS_15 },
              { etapa: EtapaSeguimiento.DIAS_30 },
              { etapa: EtapaSeguimiento.MESES_3 },
            ],
          },
        },
        include: solicitudInclude,
      });

      await tx.adoptionRequest.updateMany({
        where: {
          animalId: solicitud.animalId,
          id: { not: id },
          estado: {
            in: [EstadoSolicitud.PENDIENTE, EstadoSolicitud.APROBADA_PARA_VISITA],
          },
        },
        data: { estado: EstadoSolicitud.CERRADA },
      });

      return confirmada;
    });

    return mapAdoptionResponse(updated);
  }

  async reportProblem(id: string, dto: ReportProblemDto, usuarioId: string) {
    const solicitud = await this.prisma.adoptionRequest.findUnique({ where: { id } });
    if (!solicitud) {
      throw new NotFoundException('Solicitud de adopción no encontrada.');
    }
    if (solicitud.estado !== EstadoSolicitud.ADOPTADA) {
      throw new BadRequestException(
        'Solo puedes reportar incidencias sobre una adopción confirmada.',
      );
    }
    if (solicitud.usuarioId !== usuarioId) {
      throw new NotFoundException('Solicitud de adopción no encontrada.');
    }

    const updated = await this.prisma.adoptionRequest.update({
      where: { id },
      data: {
        reporteTipo: tipoReporteToPrisma[dto.tipo],
        reporteMotivo: dto.motivo.trim(),
        reporteFecha: new Date(),
        reporteAtendido: false,
      },
      include: solicitudInclude,
    });
    return mapAdoptionResponse(updated);
  }

  async markReportAttended(id: string) {
    const solicitud = await this.prisma.adoptionRequest.findUnique({ where: { id } });
    if (!solicitud || !solicitud.reporteMotivo) {
      throw new NotFoundException('No existe un reporte asociado a esta solicitud.');
    }

    const updated = await this.prisma.adoptionRequest.update({
      where: { id },
      data: { reporteAtendido: true },
      include: solicitudInclude,
    });
    return mapAdoptionResponse(updated);
  }
}
