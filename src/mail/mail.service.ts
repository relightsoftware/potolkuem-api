import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;

  public constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.getOrThrow<string>('SMTP_HOST'),
      port: Number(this.configService.getOrThrow<string | number>('SMTP_PORT')),
      secure: true,
      auth: {
        user: this.configService.getOrThrow<string>('SMTP_USER'),
        pass: this.configService.getOrThrow<string>('SMTP_PASS'),
      },
    });
  }

  async sendMail({
    to,
    subject,
    html,
    attachments,
  }: {
    to: string;
    subject: string;
    html: string;
    attachments?: any[];
  }) {
    const options = {
      from: `Потолкуем <${this.configService.getOrThrow<string>('SMTP_USER')}>`,
      to,
      subject,
      html,
      attachments,
    };

    try {
      await this.transporter.sendMail(options);
    } catch (error) {
      console.error('Ошибка отправки почты:', error);
      return;
    }
  }
}
