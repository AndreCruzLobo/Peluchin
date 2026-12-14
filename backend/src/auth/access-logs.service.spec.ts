import { Test } from '@nestjs/testing';
import { EventoAcceso } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccessLogsService } from './access-logs.service.js';

describe('AccessLogsService', () => {
  let accessLogsService: AccessLogsService;
  const prismaService = {
    accessLog: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AccessLogsService,
        { provide: PrismaService, useValue: prismaService },
      ],
    }).compile();
    accessLogsService = moduleRef.get(AccessLogsService);
  });

  it('persists access information provided by the server', async () => {
    const event = {
      userId: 'user-1',
      usuario: 'lucia@correo.bo',
      ip: '192.0.2.10',
      evento: EventoAcceso.INGRESO,
      browser: 'Mozilla/5.0',
    };

    await accessLogsService.record(event);

    expect(prismaService.accessLog.create).toHaveBeenCalledWith({ data: event });
  });

  it('returns the most recent records with the agreed Spanish event labels', async () => {
    prismaService.accessLog.findMany.mockResolvedValue([
      {
        id: 'log-1',
        userId: 'user-1',
        usuario: 'lucia@correo.bo',
        ip: '192.0.2.10',
        evento: EventoAcceso.INGRESO,
        browser: 'Mozilla/5.0',
        fechaHora: new Date('2026-12-06T12:00:00.000Z'),
      },
    ]);

    const result = await accessLogsService.findRecent();

    expect(prismaService.accessLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 200, orderBy: { fechaHora: 'desc' } }),
    );
    expect(result[0]).toMatchObject({
      usuario: 'lucia@correo.bo',
      evento: 'ingreso',
      fechaHora: '2026-12-06T12:00:00.000Z',
    });
  });
});
