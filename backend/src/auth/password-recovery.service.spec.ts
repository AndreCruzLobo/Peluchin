import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { createHash } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { MailService } from './mail.service.js';
import { PasswordRecoveryService } from './password-recovery.service.js';

describe('PasswordRecoveryService', () => {
  let recoveryService: PasswordRecoveryService;
  const transaction = {
    passwordResetToken: {
      updateMany: vi.fn(),
    },
    user: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  };
  const prismaService = {
    user: {
      findUnique: vi.fn(),
    },
    passwordResetToken: {
      updateMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const mailService = {
    sendPasswordReset: vi.fn<(email: string, url: string) => Promise<void>>(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    prismaService.$transaction.mockImplementation(
      async (operation: (tx: typeof transaction) => Promise<unknown>) =>
        operation(transaction),
    );
    transaction.passwordResetToken.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValue({ count: 1 });
    transaction.user.findFirst.mockResolvedValue({ id: 'user-1' });
    transaction.user.update.mockResolvedValue({});
    prismaService.passwordResetToken.updateMany.mockResolvedValue({ count: 0 });
    prismaService.passwordResetToken.create.mockResolvedValue({});
    mailService.sendPasswordReset.mockResolvedValue(undefined);

    const moduleRef = await Test.createTestingModule({
      providers: [
        PasswordRecoveryService,
        { provide: PrismaService, useValue: prismaService },
        { provide: MailService, useValue: mailService },
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn().mockReturnValue('http://localhost:5173'),
          },
        },
      ],
    }).compile();

    recoveryService = moduleRef.get(PasswordRecoveryService);
  });

  it('returns the same response without sending mail for an unknown account', async () => {
    prismaService.user.findUnique.mockResolvedValue(null);

    const response = await recoveryService.requestReset('missing@correo.bo');

    expect(response.message).toContain('Si existe una cuenta activa');
    expect(prismaService.passwordResetToken.create).not.toHaveBeenCalled();
    expect(mailService.sendPasswordReset).not.toHaveBeenCalled();
  });

  it('stores only a hash and emails a time-limited reset link', async () => {
    prismaService.user.findUnique.mockResolvedValue({
      id: 'user-1',
      email: 'lucia@correo.bo',
      activo: true,
    });

    await recoveryService.requestReset('LUCIA@CORREO.BO');

    const mailCall = mailService.sendPasswordReset.mock.calls[0];
    expect(mailCall?.[0]).toBe('lucia@correo.bo');
    const tokenFromLink = /token=([^&]+)/.exec(mailCall?.[1] ?? '')?.[1];
    expect(tokenFromLink).toBeDefined();
    const token = decodeURIComponent(tokenFromLink ?? '');
    expect(prismaService.passwordResetToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'user-1',
          tokenHash: createHash('sha256').update(token).digest('hex'),
          expiresAt: expect.any(Date),
        }),
      }),
    );
    expect(prismaService.passwordResetToken.create.mock.calls[0]?.[0].data.tokenHash)
      .not.toBe(token);
  });

  it('changes the password, clears lockout, and consumes the one-time token', async () => {
    const token = 'token-valido-de-prueba';
    prismaService.passwordResetToken.findUnique.mockResolvedValue({
      id: 'reset-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
    });

    const response = await recoveryService.resetPassword({
      token,
      password: 'NuevaSegura123!',
    });

    const updateCall = transaction.user.update.mock.calls[0]?.[0];
    const passwordHash = updateCall?.data.passwordHash as string;
    expect(await bcrypt.compare('NuevaSegura123!', passwordHash)).toBe(true);
    expect(passwordHash).not.toBe('NuevaSegura123!');
    expect(updateCall?.data).toMatchObject({
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
    expect(transaction.passwordResetToken.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: 'reset-1', usedAt: null }),
      }),
    );
    expect(response.message).toContain('se actualizó');
  });

  it('rejects expired or already used tokens', async () => {
    prismaService.passwordResetToken.findUnique.mockResolvedValue({
      id: 'reset-expirado',
      userId: 'user-1',
      expiresAt: new Date(Date.now() - 1),
      usedAt: null,
    });

    await expect(
      recoveryService.resetPassword({
        token: 'token-expirado',
        password: 'NuevaSegura123!',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaService.$transaction).not.toHaveBeenCalled();
  });
});
