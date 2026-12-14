import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { mapUserResponse } from '../common/mappers.js';
import { UsersService } from '../users/users.service.js';
import type { JwtPayload } from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { GoogleRecaptchaService } from './google-recaptcha.service.js';

const MAX_FAILED_LOGIN_ATTEMPTS = 3;
const LOGIN_LOCK_DURATION_MS = 15 * 60 * 1000;

function mensajeBloqueo(lockedUntil: Date) {
  const minutosRestantes = Math.max(
    1,
    Math.ceil((lockedUntil.getTime() - Date.now()) / 60_000),
  );
  return `La cuenta está bloqueada temporalmente. Intenta nuevamente en ${minutosRestantes} minuto(s).`;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly googleRecaptchaService: GoogleRecaptchaService,
  ) {}

  async register(dto: RegisterDto) {
    await this.googleRecaptchaService.verifyToken(dto.recaptchaToken);
    const user = await this.usersService.create({
      nombre: dto.nombre,
      apellido: dto.apellido,
      email: dto.email,
      username: dto.username,
      telefono: dto.telefono,
      password: dto.password,
    });
    return this.createSession(user);
  }

  async login(dto: LoginDto) {
    await this.googleRecaptchaService.verifyToken(dto.recaptchaToken);

    const user = await this.usersService.findForAuthentication(dto.identifier);
    if (!user || !user.activo) {
      throw new UnauthorizedException('Credenciales no válidas.');
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      throw new HttpException(
        mensajeBloqueo(user.lockedUntil),
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (user.lockedUntil) {
      await this.usersService.resetLoginFailures(user.id);
    }

    const passwordIsValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordIsValid) {
      const loginState = await this.usersService.recordFailedLogin(
        user.id,
        MAX_FAILED_LOGIN_ATTEMPTS,
        LOGIN_LOCK_DURATION_MS,
      );
      if (loginState.lockedUntil && loginState.lockedUntil.getTime() > Date.now()) {
        throw new HttpException(
          mensajeBloqueo(loginState.lockedUntil),
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new UnauthorizedException('Credenciales no válidas.');
    }

    await this.usersService.resetLoginFailures(user.id);
    return this.createSession(mapUserResponse(user));
  }

  async getProfile(userId: string) {
    return this.usersService.findOne(userId);
  }

  private async createSession(user: ReturnType<typeof mapUserResponse>) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken, user };
  }
}
