import { createHash, randomBytes } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { evaluarContrasena } from '../common/password-strength.js';
import { MailService } from './mail.service.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

const TOKEN_EXPIRATION_MS = 30 * 60 * 1000;
const SOLICITUD_RECUPERACION_MSG =
  'Si existe una cuenta activa con ese correo, recibirás instrucciones para recuperar el acceso.';

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class PasswordRecoveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly config: ConfigService,
  ) {}

  async requestReset(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true, activo: true },
    });
    if (!user || !user.activo) return { message: SOLICITUD_RECUPERACION_MSG };

    const token = randomBytes(32).toString('hex');
    const now = new Date();
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: now },
    });
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(now.getTime() + TOKEN_EXPIRATION_MS),
      },
    });

    const frontendOrigin =
      this.config.get<string>('FRONTEND_ORIGIN') ?? 'http://localhost:5173';
    const resetUrl = `${frontendOrigin.replace(/\/$/, '')}/#/restablecer-contrasena?token=${encodeURIComponent(token)}`;
    await this.mailService.sendPasswordReset(user.email, resetUrl);
    return { message: SOLICITUD_RECUPERACION_MSG };
  }

  async resetPassword(dto: ResetPasswordDto) {
    if (evaluarContrasena(dto.password) === 'Débil') {
      throw new BadRequestException(
        'La contraseña es débil. Usa al menos 6 caracteres combinando mayúsculas, minúsculas, números o símbolos.',
      );
    }

    const now = new Date();
    const tokenRecord = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(dto.token) },
      select: { id: true, userId: true, expiresAt: true, usedAt: true },
    });
    if (
      !tokenRecord ||
      tokenRecord.usedAt ||
      tokenRecord.expiresAt.getTime() <= now.getTime()
    ) {
      throw new BadRequestException('El enlace de recuperación es inválido o expiró.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    await this.prisma.$transaction(async (transaction) => {
      const tokenClaim = await transaction.passwordResetToken.updateMany({
        where: {
          id: tokenRecord.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });
      if (tokenClaim.count !== 1) {
        throw new BadRequestException('El enlace de recuperación es inválido o expiró.');
      }

      const activeUser = await transaction.user.findFirst({
        where: { id: tokenRecord.userId, activo: true },
        select: { id: true },
      });
      if (!activeUser) {
        throw new BadRequestException('El enlace de recuperación es inválido o expiró.');
      }

      await transaction.user.update({
        where: { id: activeUser.id },
        data: {
          passwordHash,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
      await transaction.passwordResetToken.updateMany({
        where: { userId: activeUser.id, usedAt: null },
        data: { usedAt: now },
      });
    });

    return { message: 'La contraseña se actualizó correctamente.' };
  }
}
