import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { estadoSeguimientoToPrisma, mapFollowUpResponse } from '../common/mappers.js';
import { UpdateFollowUpDto } from './dto/update-followup.dto.js';

@Injectable()
export class FollowupsService {
  constructor(private readonly prisma: PrismaService) {}

  async findBySolicitud(solicitudId: string, userId: string, isAdmin: boolean) {
    const solicitud = await this.prisma.adoptionRequest.findUnique({
      where: { id: solicitudId },
      select: { usuarioId: true },
    });
    if (!solicitud) {
      throw new NotFoundException('Solicitud de adopción no encontrada.');
    }
    if (!isAdmin && solicitud.usuarioId !== userId) {
      throw new ForbiddenException('No tienes acceso a este seguimiento.');
    }

    const followups = await this.prisma.followUp.findMany({
      where: { solicitudId },
      orderBy: { createdAt: 'asc' },
    });
    return followups.map(mapFollowUpResponse);
  }

  async update(id: string, dto: UpdateFollowUpDto) {
    const existing = await this.prisma.followUp.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Registro de seguimiento no encontrado.');
    }

    const updated = await this.prisma.followUp.update({
      where: { id },
      data: {
        estado: estadoSeguimientoToPrisma[dto.estado],
        nota: dto.nota?.trim() ?? existing.nota,
        fechaActualizacion: new Date(),
      },
    });
    return mapFollowUpResponse(updated);
  }
}
