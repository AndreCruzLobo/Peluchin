import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { DonationsService } from './donations.service.js';

describe('DonationsService', () => {
  let donationsService: DonationsService;
  const prismaService = {
    donation: {
      create: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        DonationsService,
        { provide: PrismaService, useValue: prismaService },
      ],
    }).compile();
    donationsService = moduleRef.get(DonationsService);
  });

  it('requires an amount for money donations before persisting', async () => {
    await expect(
      donationsService.create(
        { tipo: 'Dinero', descripcion: 'Apoyo al albergue' },
        'user-1',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaService.donation.create).not.toHaveBeenCalled();
  });
});
