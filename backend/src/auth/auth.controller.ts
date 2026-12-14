import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EventoAcceso } from '../generated/prisma/enums.js';
import type { AuthenticatedRequest } from './auth.types.js';
import { AccessLogsService } from './access-logs.service.js';
import { AuthService } from './auth.service.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { GoogleRecaptchaService } from './google-recaptcha.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { LoginDto } from './dto/login.dto.js';
import { PasswordRecoveryService } from './password-recovery.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleRecaptchaService: GoogleRecaptchaService,
    private readonly passwordRecoveryService: PasswordRecoveryService,
    private readonly accessLogsService: AccessLogsService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar una cuenta de usuario' })
  async register(@Body() dto: RegisterDto, @Req() request: Request) {
    const session = await this.authService.register(dto);
    await this.registrarEvento(session.user.id, session.user.email, request, EventoAcceso.INGRESO);
    return session;
  }

  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión y obtener un JWT' })
  async login(@Body() dto: LoginDto, @Req() request: Request) {
    const session = await this.authService.login(dto);
    await this.registrarEvento(session.user.id, session.user.email, request, EventoAcceso.INGRESO);
    return session;
  }

  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Registrar la salida de la sesión actual' })
  @UseGuards(JwtAuthGuard)
  async logout(@Req() request: AuthenticatedRequest) {
    await this.registrarEvento(
      request.user.userId,
      request.user.email,
      request,
      EventoAcceso.SALIDA,
    );
    return { message: 'Se registró la salida de la sesión.' };
  }

  @Post('password/forgot')
  @ApiOperation({ summary: 'Solicitar un enlace para restablecer contraseña' })
  async requestPasswordReset(@Body() dto: ForgotPasswordDto) {
    await this.googleRecaptchaService.verifyToken(dto.recaptchaToken);
    return this.passwordRecoveryService.requestReset(dto.email);
  }

  @Post('password/reset')
  @ApiOperation({ summary: 'Cambiar contraseña con un token de un solo uso' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.passwordRecoveryService.resetPassword(dto);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar el perfil de la sesión actual' })
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() request: AuthenticatedRequest) {
    return this.authService.getProfile(request.user.userId);
  }

  private registrarEvento(
    userId: string,
    email: string,
    request: Request,
    evento: EventoAcceso,
  ) {
    const rawIp = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    return this.accessLogsService.record({
      userId,
      usuario: email,
      ip: rawIp.replace(/^::ffff:/, ''),
      evento,
      browser: request.get('user-agent') ?? '',
    });
  }
}
