import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;
  private noReplyTransporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.getOrThrow<string>('SMTP_HOST'),
      port: Number(this.configService.getOrThrow('SMTP_PORT')),
      secure: true,
      auth: {
        user: this.configService.getOrThrow<string>('SMTP_USER'),
        pass: this.configService.getOrThrow<string>('SMTP_PASS'),
      },
    });

    this.noReplyTransporter = nodemailer.createTransport({
      host: this.configService.getOrThrow<string>('SMTP_HOST'),
      port: Number(this.configService.getOrThrow('SMTP_PORT')),
      secure: true,
      auth: {
        user: this.configService.getOrThrow<string>('SMTP_NO_REPLY_USER'),
        pass: this.configService.getOrThrow<string>('SMTP_NO_REPLY_PASS'),
      },
    });
  }

  async sendMail({
    to,
    subject,
    html,
    attachments,
    noReply = false,
  }: {
    to: string | string[];
    subject: string;
    html: string;
    attachments?: any[];
    noReply?: boolean;
  }) {
    const transporter = noReply ? this.noReplyTransporter : this.transporter;

    const from = noReply
      ? `Потолкуем <${this.configService.getOrThrow('SMTP_NO_REPLY_USER')}>`
      : `Потолкуем <${this.configService.getOrThrow('SMTP_USER')}>`;

    await transporter.sendMail({
      from,
      to,
      subject,
      html,
      attachments,
    });
  }
}
