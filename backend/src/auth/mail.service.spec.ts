import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailService } from './mail.service.js';

function mockConfig(values: Record<string, string | undefined>) {
  return {
    get: (key: string) => values[key],
  } as unknown as ConfigService;
}

describe('MailService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exige BREVO_API_KEY o SMTP_HOST en producción', () => {
    expect(() => new MailService(mockConfig({ NODE_ENV: 'production' }))).toThrow(
      'Configura BREVO_API_KEY (HTTPS) o SMTP_HOST',
    );
  });

  it('envía correo por HTTPS usando Brevo cuando BREVO_API_KEY está configurada', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const service = new MailService(
      mockConfig({
        NODE_ENV: 'production',
        BREVO_API_KEY: 'brevo-test-key',
        SMTP_FROM: 'Peluchín <remitente@peluchin.bo>',
      }),
    );

    await service.sendPasswordReset(
      'usuario@correo.bo',
      'https://peluchin.test/#/restablecer-contrasena?token=abc',
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.brevo.com/v3/smtp/email',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'api-key': 'brevo-test-key' }),
      }),
    );
  });

  it('lanza ServiceUnavailableException si Brevo responde con error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));

    const service = new MailService(
      mockConfig({
        NODE_ENV: 'production',
        BREVO_API_KEY: 'brevo-invalida',
        MAIL_FROM: 'remitente@peluchin.bo',
      }),
    );

    await expect(
      service.sendPasswordReset('usuario@correo.bo', 'https://peluchin.test/#token=1'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
