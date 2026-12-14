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

  it('exige un proveedor de correo en producción', () => {
    expect(() => new MailService(mockConfig({ NODE_ENV: 'production' }))).toThrow(
      'Configura MAIL_WEBHOOK_URL, BREVO_API_KEY, RESEND_API_KEY o SMTP_HOST',
    );
  });

  it('envía correo por HTTPS usando MAIL_WEBHOOK_URL (Google Apps Script)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const service = new MailService(
      mockConfig({
        NODE_ENV: 'production',
        MAIL_WEBHOOK_URL: 'https://script.google.com/macros/s/demo/exec',
        MAIL_WEBHOOK_SECRET: 'mi-secreto',
      }),
    );

    await service.sendPasswordReset(
      'usuario@correo.bo',
      'https://peluchin.test/#/restablecer-contrasena?token=abc',
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://script.google.com/macros/s/demo/exec',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"secret":"mi-secreto"'),
      }),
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

  it('envía correo por HTTPS usando Resend cuando RESEND_API_KEY está configurada', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const service = new MailService(
      mockConfig({
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_test_key',
      }),
    );

    await service.sendPasswordReset(
      'usuario@correo.bo',
      'https://peluchin.test/#/restablecer-contrasena?token=abc',
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer re_test_key' }),
      }),
    );
  });

  it('lanza ServiceUnavailableException si el proveedor HTTP responde con error', async () => {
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
