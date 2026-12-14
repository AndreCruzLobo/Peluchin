import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VolunteerStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateVolunteerDto } from './dto/create-volunteer.dto.js';
import { UpdateVolunteerStatusDto } from './dto/update-volunteer-status.dto.js';

const estadosVoluntariado = {
  [VolunteerStatus.PENDING]: 'Pendiente',
  [VolunteerStatus.ACCEPTED]: 'Aceptada',
  [VolunteerStatus.REJECTED]: 'No aprobada',
  [VolunteerStatus.CLOSED]: 'Cerrada',
} as const;

function mapApplication(application: {
  id: string;
  disponibilidad: string;
  motivacion: string;
  status: VolunteerStatus;
  createdAt: Date;
  user: { nombre: string; apellido: string; email: string };
}) {
  return {
    id: application.id,
    nombre: `${application.user.nombre} ${application.user.apellido}`.trim(),
    email: application.user.email,
    disponibilidad: application.disponibilidad,
    motivacion: application.motivacion,
    estado: estadosVoluntariado[application.status],
    fecha: application.createdAt.toISOString(),
  };
}

@Injectable()
export class VolunteersService {
  constructor(private readonly prisma: PrismaService) {}

  async findMine(userId: string) {
    const applications = await this.prisma.volunteerApplication.findMany({
      where: { userId },
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return applications.map(mapApplication);
  }

  async findAll() {
    const applications = await this.prisma.volunteerApplication.findMany({
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return applications.map(mapApplication);
  }

  async create(dto: CreateVolunteerDto, userId: string) {
    const pending = await this.prisma.volunteerApplication.findFirst({
      where: { userId, status: VolunteerStatus.PENDING },
      select: { id: true },
    });
    if (pending) {
      throw new ConflictException(
        'Ya tienes una postulación de voluntariado pendiente.',
      );
    }

    const created = await this.prisma.volunteerApplication.create({
      data: {
        userId,
        disponibilidad: dto.disponibilidad.trim(),
        motivacion: dto.motivacion.trim(),
      },
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
    });
    return mapApplication(created);
  }

  async updateStatus(id: string, dto: UpdateVolunteerStatusDto) {
    const statusByLabel = {
      Aceptada: VolunteerStatus.ACCEPTED,
      'No aprobada': VolunteerStatus.REJECTED,
      Cerrada: VolunteerStatus.CLOSED,
    } as const;

    const application = await this.prisma.volunteerApplication.findUnique({
      where: { id },
    });
    if (!application) {
      throw new NotFoundException('Postulación de voluntariado no encontrada.');
    }

    const updated = await this.prisma.volunteerApplication.update({
      where: { id },
      data: { status: statusByLabel[dto.estado] },
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
    });
    return mapApplication(updated);
  }
}
