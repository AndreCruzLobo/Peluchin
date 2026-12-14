import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

const BREVO_SEND_URL = 'https://api.brevo.com/v3/smtp/email';
const RESEND_SEND_URL = 'https://api.resend.com/emails';
const MAIL_TIMEOUT_MS = 10_000;

function parseSender(rawSender: string): { name: string; email: string } {
  const match = /^(.*?)\s*<([^<>]+)>$/.exec(rawSender.trim());
  if (match) {
    return {
      name: match[1].trim() || 'Peluchín',
      email: match[2].trim(),
    };
  }
  return { name: 'Peluchín', email: rawSender.trim() };
}

@Injectable()
export class MailService {
  private readonly transporter?: Transporter;
  private readonly sender?: string;
  private readonly webhookUrl?: string;
  private readonly webhookSecret?: string;
  private readonly brevoApiKey?: string;
  private readonly resendApiKey?: string;

  constructor(config: ConfigService) {
    const webhookUrl = config.get<string>('MAIL_WEBHOOK_URL')?.trim();
    const webhookSecret = config.get<string>('MAIL_WEBHOOK_SECRET')?.trim();
    const brevoApiKey = config.get<string>('BREVO_API_KEY')?.trim();
    const resendApiKey = config.get<string>('RESEND_API_KEY')?.trim();
    const host = config.get<string>('SMTP_HOST')?.trim();
    const portValue = config.get<string>('SMTP_PORT');
    const username = config.get<string>('SMTP_USER')?.trim();
    const password = config.get<string>('SMTP_PASSWORD');
    const sender =
      config.get<string>('MAIL_FROM')?.trim() ||
      config.get<string>('SMTP_FROM')?.trim();

    if (webhookUrl) {
      this.webhookUrl = webhookUrl;
      this.webhookSecret = webhookSecret;
      return;
    }

    if (brevoApiKey) {
      if (!sender) {
        throw new Error(
          'MAIL_FROM o SMTP_FROM es obligatorio cuando se configura BREVO_API_KEY.',
        );
      }
      this.brevoApiKey = brevoApiKey;
      this.sender = sender;
      return;
    }

    if (resendApiKey) {
      this.resendApiKey = resendApiKey;
      this.sender = sender || 'Peluchín <onboarding@resend.dev>';
      return;
    }

    const hasSmtpSettings = [host, username, password, sender].some(
      (value) => value !== undefined && value !== '',
    );

    if (!host) {
      if (config.get<string>('NODE_ENV') === 'production') {
        throw new Error(
          'Configura MAIL_WEBHOOK_URL, BREVO_API_KEY, RESEND_API_KEY o SMTP_HOST para enviar correos en producción.',
        );
      }
      if (hasSmtpSettings) {
        throw new Error('Configura todas las variables SMTP para habilitar el correo.');
      }
      return;
    }

    const port = Number(portValue ?? 587);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('SMTP_PORT debe ser un puerto válido.');
    }
    if (!username || !password || !sender) {
      throw new Error(
        'SMTP_USER, SMTP_PASSWORD y SMTP_FROM son obligatorios cuando se configura SMTP_HOST.',
      );
    }

    this.sender = sender;
    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user: username, pass: password },
      connectionTimeout: MAIL_TIMEOUT_MS,
      greetingTimeout: MAIL_TIMEOUT_MS,
      socketTimeout: MAIL_TIMEOUT_MS,
    });
  }

  async sendPasswordReset(email: string, resetUrl: string) {
    const subject = 'Restablece tu contraseña de Peluchín';
    const textContent = [
      'Recibimos una solicitud para cambiar la contraseña de tu cuenta Peluchín.',
      `Usa este enlace dentro de los próximos 30 minutos: ${resetUrl}`,
      'Si no solicitaste el cambio, puedes ignorar este mensaje.',
    ].join('\n\n');

    if (this.webhookUrl) {
      await this.postJson(
        this.webhookUrl,
        { 'Content-Type': 'application/json' },
        {
          to: email,
          subject,
          text: textContent,
          ...(this.webhookSecret ? { secret: this.webhookSecret } : {}),
        },
        'No se pudo enviar el correo mediante el webhook HTTPS configurado.',
      );
      return;
    }

    if (this.brevoApiKey && this.sender) {
      await this.postJson(
        BREVO_SEND_URL,
        {
          'api-key': this.brevoApiKey,
          'Content-Type': 'application/json',
        },
        {
          sender: parseSender(this.sender),
          to: [{ email }],
          subject,
          textContent,
        },
        'El servicio de correo rechazó el envío. Verifica BREVO_API_KEY y el remitente.',
      );
      return;
    }

    if (this.resendApiKey && this.sender) {
      await this.postJson(
        RESEND_SEND_URL,
        {
          Authorization: `Bearer ${this.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        {
          from: this.sender,
          to: [email],
          subject,
          text: textContent,
        },
        'El servicio de correo rechazó el envío. Verifica RESEND_API_KEY y el remitente.',
      );
      return;
    }

    if (!this.transporter || !this.sender) {
      console.info(`[Desarrollo] Enlace de recuperación para ${email}: ${resetUrl}`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.sender,
        to: email,
        subject,
        text: textContent,
      });
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo enviar el correo por SMTP. En Render gratuito usa MAIL_WEBHOOK_URL o API HTTPS.',
      );
    }
  }

  private async postJson(
    url: string,
    headers: Record<string, string>,
    body: unknown,
    errorMessage: string,
  ) {
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(MAIL_TIMEOUT_MS),
      });
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo contactar con el servicio de correo. Inténtalo nuevamente.',
      );
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(errorMessage);
    }
  }
}
