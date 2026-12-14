import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly transporter?: Transporter;
  private readonly sender?: string;

  constructor(config: ConfigService) {
    const host = config.get<string>('SMTP_HOST')?.trim();
    const portValue = config.get<string>('SMTP_PORT');
    const username = config.get<string>('SMTP_USER')?.trim();
    const password = config.get<string>('SMTP_PASSWORD');
    const sender = config.get<string>('SMTP_FROM')?.trim();
    const hasSmtpSettings = [host, username, password, sender].some(
      (value) => value !== undefined && value !== '',
    );

    if (!host) {
      if (config.get<string>('NODE_ENV') === 'production') {
        throw new Error('SMTP_HOST es obligatorio para enviar correos en producción.');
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
    });
  }

  async sendPasswordReset(email: string, resetUrl: string) {
    if (!this.transporter || !this.sender) {
      console.info(`[Desarrollo] Enlace de recuperación para ${email}: ${resetUrl}`);
      return;
    }

    await this.transporter.sendMail({
      from: this.sender,
      to: email,
      subject: 'Restablece tu contraseña de Peluchín',
      text: [
        'Recibimos una solicitud para cambiar la contraseña de tu cuenta Peluchín.',
        `Usa este enlace dentro de los próximos 30 minutos: ${resetUrl}`,
        'Si no solicitaste el cambio, puedes ignorar este mensaje.',
      ].join('\n\n'),
    });
  }
}
