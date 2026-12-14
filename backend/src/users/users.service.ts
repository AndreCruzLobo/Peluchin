import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapUserResponse } from '../common/mappers.js';
import { evaluarContrasena } from '../common/password-strength.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(incluirInactivos = false) {
    const users = await this.prisma.user.findMany({
      where: incluirInactivos ? undefined : { activo: true },
      orderBy: { createdAt: 'desc' },
    });
    return users.map(mapUserResponse);
  }

  async countActive() {
    const total = await this.prisma.user.count({ where: { activo: true } });
    return { total };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    return mapUserResponse(user);
  }

  async findForAuthentication(identifier: string) {
    const normalizedIdentifier = identifier.trim().toLowerCase();
    return this.prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
      },
    });
  }

  async recordFailedLogin(
    id: string,
    maxAttempts: number,
    lockDurationMs: number,
  ) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { failedLoginAttempts: { increment: 1 } },
      select: { failedLoginAttempts: true, lockedUntil: true },
    });

    if (user.failedLoginAttempts < maxAttempts) return user;

    return this.prisma.user.update({
      where: { id },
      data: { lockedUntil: new Date(Date.now() + lockDurationMs) },
      select: { failedLoginAttempts: true, lockedUntil: true },
    });
  }

  async resetLoginFailures(id: string) {
    await this.prisma.user.update({
      where: { id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
  }

  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username?.trim().toLowerCase() || null;

    if (evaluarContrasena(dto.password) === 'Débil') {
      throw new BadRequestException(
        'La contraseña es débil. Usa al menos 6 caracteres combinando mayúsculas, minúsculas, números o símbolos.',
      );
    }

    const existingEmail = await this.prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      throw new ConflictException('Ya existe una cuenta registrada con ese correo.');
    }

    if (username) {
      const existingUsername = await this.prisma.user.findUnique({
        where: { username },
      });
      if (existingUsername) {
        throw new ConflictException('El nombre de usuario ya está en uso.');
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.prisma.user.create({
      data: {
        nombre: dto.nombre.trim(),
        apellido: dto.apellido.trim(),
        email,
        username,
        telefono: dto.telefono.trim(),
        passwordHash,
      },
    });

    return mapUserResponse(created);
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);
    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        nombre: dto.nombre?.trim(),
        apellido: dto.apellido?.trim(),
        telefono: dto.telefono?.trim(),
        activo: dto.activo,
      },
    });
    return mapUserResponse(updated);
  }

  async softDelete(id: string) {
    await this.findOne(id);
    const updated = await this.prisma.user.update({
      where: { id },
      data: { activo: false },
    });
    return mapUserResponse(updated);
  }

  async restore(id: string) {
    await this.findOne(id);
    const updated = await this.prisma.user.update({
      where: { id },
      data: { activo: true },
    });
    return mapUserResponse(updated);
  }
}
