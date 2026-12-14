import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.service.js';

describe('UsersService login attempts', () => {
  let usersService: UsersService;
  const prismaService = {
    user: {
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prismaService },
      ],
    }).compile();

    usersService = moduleRef.get(UsersService);
  });

  it('sets a temporary lock after the configured number of failed attempts', async () => {
    prismaService.user.update
      .mockResolvedValueOnce({ failedLoginAttempts: 3, lockedUntil: null })
      .mockImplementationOnce(({ data }: { data: { lockedUntil: Date } }) =>
        Promise.resolve({
          failedLoginAttempts: 3,
          lockedUntil: data.lockedUntil,
        }),
      );

    const lockDurationMs = 15 * 60 * 1000;
    const result = await usersService.recordFailedLogin('user-1', 3, lockDurationMs);

    expect(prismaService.user.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'user-1' },
      data: { failedLoginAttempts: { increment: 1 } },
      select: { failedLoginAttempts: true, lockedUntil: true },
    });
    expect(result.lockedUntil?.getTime()).toBeGreaterThan(Date.now());
    expect(result.lockedUntil?.getTime()).toBeLessThanOrEqual(
      Date.now() + lockDurationMs,
    );
  });

  it('clears the failed-attempt count and lock after a successful login', async () => {
    prismaService.user.update.mockResolvedValue(undefined);

    await usersService.resetLoginFailures('user-1');

    expect(prismaService.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
  });
});
