import { Injectable } from '@nestjs/common';
import { EventoAcceso } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

interface AccessEventData {
  userId: string;
  usuario: string;
  ip: string;
  evento: EventoAcceso;
  browser: string;
}

@Injectable()
export class AccessLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async record(data: AccessEventData) {
    await this.prisma.accessLog.create({ data });
  }

  async findRecent() {
    const registros = await this.prisma.accessLog.findMany({
      orderBy: { fechaHora: 'desc' },
      take: 200,
      select: {
        id: true,
        userId: true,
        usuario: true,
        ip: true,
        evento: true,
        browser: true,
        fechaHora: true,
      },
    });

    return registros.map((registro) => ({
      ...registro,
      evento: registro.evento === EventoAcceso.INGRESO ? 'ingreso' : 'salida',
      fechaHora: registro.fechaHora.toISOString(),
    }));
  }
}
