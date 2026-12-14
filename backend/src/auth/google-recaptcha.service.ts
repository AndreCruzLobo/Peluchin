import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const VERIFY_TIMEOUT_MS = 5000;

@Injectable()
export class GoogleRecaptchaService {
  constructor(private readonly config: ConfigService) {}

  async verifyToken(token: string): Promise<void> {
    const secret = this.config.get<string>('RECAPTCHA_SECRET_KEY');
    if (!secret?.trim()) {
      throw new ServiceUnavailableException(
        'Google reCAPTCHA no está configurado en el servidor.',
      );
    }

    const form = new URLSearchParams({ secret, response: token });
    let response: Response;
    try {
      response = await fetch(VERIFY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form,
        signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
      });
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo contactar con Google reCAPTCHA. Inténtalo nuevamente.',
      );
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        'Google reCAPTCHA no está disponible en este momento.',
      );
    }

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      throw new ServiceUnavailableException(
        'Google reCAPTCHA devolvió una respuesta inválida.',
      );
    }

    if (!result || typeof result !== 'object') {
      throw new ServiceUnavailableException(
        'Google reCAPTCHA devolvió una respuesta inválida.',
      );
    }

    const verification = result as {
      success?: unknown;
      hostname?: unknown;
      'error-codes'?: unknown;
    };
    const errorCodes = verification['error-codes'];
    if (
      Array.isArray(errorCodes) &&
      errorCodes.some(
        (code) => code === 'invalid-input-secret' || code === 'missing-input-secret',
      )
    ) {
      throw new ServiceUnavailableException(
        'La clave secreta de Google reCAPTCHA no es válida o no está configurada.',
      );
    }

    if (
      verification.success !== true ||
      typeof verification.hostname !== 'string' ||
      !this.getAllowedHostnames().includes(verification.hostname.toLowerCase())
    ) {
      throw new UnauthorizedException(
        'La verificación reCAPTCHA no es válida. Complétala nuevamente.',
      );
    }
  }

  private getAllowedHostnames(): string[] {
    const configured = this.config.get<string>('RECAPTCHA_ALLOWED_HOSTNAMES');
    if (configured !== undefined) {
      return configured
        .split(',')
        .map((hostname) => hostname.trim().toLowerCase())
        .filter(Boolean);
    }

    const frontendOrigin =
      this.config.get<string>('FRONTEND_ORIGIN') ?? 'http://localhost:5173';
    try {
      return [new URL(frontendOrigin).hostname.toLowerCase()];
    } catch {
      throw new ServiceUnavailableException(
        'FRONTEND_ORIGIN no contiene una URL válida para verificar reCAPTCHA.',
      );
    }
  }
}
