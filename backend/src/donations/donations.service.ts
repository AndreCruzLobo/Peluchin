import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DonationStatus,
  DonationType,
} from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDonationDto } from './dto/create-donation.dto.js';
import { UpdateDonationStatusDto } from './dto/update-donation-status.dto.js';

const tipoDonacion = {
  [DonationType.MONEY]: 'Dinero',
  [DonationType.FOOD]: 'Alimento',
  [DonationType.MEDICINE]: 'Medicamentos',
  [DonationType.SUPPLIES]: 'Insumos',
} as const;

const estadoDonacion = {
  [DonationStatus.PENDING]: 'Pendiente',
  [DonationStatus.RECEIVED]: 'Recibida',
  [DonationStatus.CANCELLED]: 'Cancelada',
} as const;

function mapDonation(donation: {
  id: string;
  type: DonationType;
  description: string;
  amountBs: number | null;
  status: DonationStatus;
  createdAt: Date;
  user: { nombre: string; apellido: string; email: string };
}) {
  return {
    id: donation.id,
    donante: `${donation.user.nombre} ${donation.user.apellido}`.trim(),
    email: donation.user.email,
    tipo: tipoDonacion[donation.type],
    descripcion: donation.description,
    montoBs: donation.amountBs ?? undefined,
    estado: estadoDonacion[donation.status],
    fecha: donation.createdAt.toISOString(),
  };
}

@Injectable()
export class DonationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMine(userId: string) {
    const donations = await this.prisma.donation.findMany({
      where: { userId },
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return donations.map(mapDonation);
  }

  async findAll() {
    const donations = await this.prisma.donation.findMany({
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return donations.map(mapDonation);
  }

  async create(dto: CreateDonationDto, userId: string) {
    if (dto.tipo === 'Dinero' && dto.montoBs === undefined) {
      throw new BadRequestException(
        'Indica el monto en bolivianos para registrar una donación de dinero.',
      );
    }
    if (dto.tipo !== 'Dinero' && dto.montoBs !== undefined) {
      throw new BadRequestException(
        'El monto solo corresponde a donaciones de dinero.',
      );
    }

    const typeByLabel = {
      Dinero: DonationType.MONEY,
      Alimento: DonationType.FOOD,
      Medicamentos: DonationType.MEDICINE,
      Insumos: DonationType.SUPPLIES,
    } as const;

    const created = await this.prisma.donation.create({
      data: {
        userId,
        type: typeByLabel[dto.tipo],
        description: dto.descripcion.trim(),
        amountBs: dto.montoBs,
      },
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
    });
    return mapDonation(created);
  }

  async updateStatus(id: string, dto: UpdateDonationStatusDto) {
    const donation = await this.prisma.donation.findUnique({ where: { id } });
    if (!donation) {
      throw new NotFoundException('Registro de donación no encontrado.');
    }
    if (donation.status !== DonationStatus.PENDING) {
      throw new BadRequestException(
        'Solo puedes actualizar una donación que aún esté pendiente.',
      );
    }

    const status =
      dto.estado === 'Recibida'
        ? DonationStatus.RECEIVED
        : DonationStatus.CANCELLED;
    const updated = await this.prisma.donation.update({
      where: { id },
      data: { status },
      include: { user: { select: { nombre: true, apellido: true, email: true } } },
    });
    return mapDonation(updated);
  }
}
