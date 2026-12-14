import { ConfigService } from '@nestjs/config';
import {
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { GoogleRecaptchaService } from './google-recaptcha.service.js';

describe('GoogleRecaptchaService', () => {
  let service: GoogleRecaptchaService;

  beforeEach(() => {
    service = new GoogleRecaptchaService(
      new ConfigService({
        RECAPTCHA_SECRET_KEY: 'secreto-de-prueba',
        RECAPTCHA_ALLOWED_HOSTNAMES: 'localhost,127.0.0.1',
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('envía el token a siteverify y acepta un token válido del dominio permitido', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, hostname: 'localhost' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(service.verifyToken('token-google')).resolves.toBeUndefined();

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      { body: URLSearchParams },
    ];
    expect(url).toBe('https://www.google.com/recaptcha/api/siteverify');
    expect(options.body.get('secret')).toBe('secreto-de-prueba');
    expect(options.body.get('response')).toBe('token-google');
  });

  it('rechaza un token que Google marca como inválido', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: false, hostname: 'localhost' }),
      }),
    );

    await expect(service.verifyToken('token-google')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('identifica una clave secreta rechazada por Google como error de configuración', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: false,
          'error-codes': ['invalid-input-secret'],
        }),
      }),
    );

    await expect(service.verifyToken('token-google')).rejects.toThrow(
      'La clave secreta de Google reCAPTCHA no es válida o no está configurada.',
    );
  });

  it('rechaza tokens emitidos para otro dominio', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, hostname: 'otro-dominio.com' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(service.verifyToken('token-google')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('falla de forma explícita si Google no está disponible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    await expect(service.verifyToken('token-google')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('no acepta tokens si falta la clave secreta del servidor', async () => {
    service = new GoogleRecaptchaService(
      new ConfigService({ RECAPTCHA_ALLOWED_HOSTNAMES: 'localhost' }),
    );

    await expect(service.verifyToken('token-google')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
