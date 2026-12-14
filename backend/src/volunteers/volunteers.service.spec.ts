import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { VolunteersService } from './volunteers.service.js';

describe('VolunteersService', () => {
  let volunteersService: VolunteersService;
  const prismaService = {
    volunteerApplication: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        VolunteersService,
        { provide: PrismaService, useValue: prismaService },
      ],
    }).compile();
    volunteersService = moduleRef.get(VolunteersService);
  });

  it('prevents a user from creating another pending application', async () => {
    prismaService.volunteerApplication.findFirst.mockResolvedValue({ id: 'existing' });

    await expect(
      volunteersService.create(
        { disponibilidad: 'Sábados', motivacion: 'Quiero ayudar al albergue.' },
        'user-1',
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaService.volunteerApplication.create).not.toHaveBeenCalled();
  });
});
