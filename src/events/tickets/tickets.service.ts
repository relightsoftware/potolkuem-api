import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTicketRequest } from './dto/tickets.dto';
import {
  ConfirmationEnum,
  CreatePaymentRequest,
  CurrencyEnum,
  YookassaService,
} from 'nestjs-yookassa';
import { ConfigService } from '@nestjs/config';
import { MailService } from 'src/mail/mail.service';
import * as path from 'path';
import * as fs from 'fs';
import * as puppeteer from 'puppeteer';
import { format } from 'date-fns';

@Injectable()
export class TicketsService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly yookassaSevice: YookassaService,
    private readonly mailService: MailService,
  ) {}

  public async findAllByEventId(eventId: string) {
    return await this.prismaService.ticket.findMany({
      where: {
        eventId,
        status: 'SUCCESS',
      },
    });
  }

  public async create(dto: CreateTicketRequest) {
    const event = await this.prismaService.event.findUnique({
      where: {
        id: dto.eventId,
      },
      include: {
        game: {
          include: {
            product: true,
          },
        },
        tickets: true,
      },
    });

    if (!event || (event.maxTickets !== null && event.tickets.length >= event.maxTickets))
      throw new ConflictException('Билеты закончились');

    if (event.price === null)
      throw new BadRequestException('Событие доступно по билету на выставку');

    const code = Math.floor(100000 + Math.random() * 900000);

    const ticket = await this.prismaService.ticket.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        code,
        event: {
          connect: {
            id: dto.eventId,
          },
        },
      },
    });

    const paymentData: CreatePaymentRequest = {
      amount: {
        value: event.price,
        currency: CurrencyEnum.RUB,
      },
      confirmation: {
        type: ConfirmationEnum.REDIRECT,
        return_url: `${this.configService.getOrThrow<string>('CLIENT_URL')}`,
      },
      metadata: {
        ticketId: ticket.id,
      },
      receipt: {
        customer: {
          full_name: dto.name,
          email: dto.email,
        },
        // @ts-ignore
        items: [
          {
            description: `Билет (${event.game.product.name})`,
            quantity: 1,
            amount: {
              value: event.price,
              currency: CurrencyEnum.RUB,
            },
            // @ts-ignore
            vat_code: 7,
            payment_subject: 'commodity',
            payment_mode: 'full_payment',
          },
        ],
      },
    };

    const payment = await this.yookassaSevice.payments.create(paymentData);

    return {
      // @ts-ignore
      confirmationUrl: payment.confirmation.confirmation_url,
    };
  }

  public async delete(id: string) {
    const ticket = await this.prismaService.ticket.findUnique({
      where: {
        id,
      },
    });

    if (!ticket) throw new NotFoundException('Билет не найден');

    return await this.prismaService.ticket.delete({
      where: {
        id,
      },
    });
  }

  public async sendTicket(ticket: any) {
    const html = this.buildTicketHtml(ticket);
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
      ],
    });

    try {
      const page = await browser.newPage();
      await page.setViewport({
        width: 600,
        height: 1200,
        deviceScaleFactor: 2,
      });
      await page.setContent(html, { waitUntil: 'domcontentloaded' });

      const screenshotBuffer = await page.screenshot({
        type: 'png',
        fullPage: false,
        clip: { x: 0, y: 0, width: 600, height: 1200 },
      });

      await this.mailService.sendMail({
        to: ticket.email,
        subject: 'Ваш билет в клуб «Потолкуем?»',
        html: 'Ваш билет прикреплён в формате PNG.',
        attachments: [
          {
            filename: 'ticket.png',
            content: Buffer.from(screenshotBuffer),
            contentType: 'image/png',
          },
        ],
      });

      return { ok: true };
    } catch (error) {
      console.log(error);
    } finally {
      await browser.close();
    }
  }

  private buildTicketHtml(ticket: any): string {
    const templateImagePath = path.resolve(
      __dirname,
      '../../../assets/ticket.png',
    );
    const templateBase64 = this.imageToBase64(templateImagePath);

    return `
    <!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        width: 600px;
        font-family: "Arial", sans-serif;
        background: #203553;
        overflow: hidden;
      }

      .ticket-wrapper {
        position: relative;
        width: 600px;
        height: 1200px;
        position: relative;
      }

      .ticket-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .field {
        position: absolute;
        bottom: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 20px;
        text-transform: uppercase;
        color: black;
        z-index: 2;
        font-weight: bold;
      }

      .name-field {
        color: #eaa764;
        bottom: 71%;
        left: 50%;
        transform: translateX(-50%);
        font-size: 32px;
      }

      .date-field {
        left: 22%;
        bottom: 21%;
      }

      .address-field {
        left: 26%;
        bottom: 14%;
        max-width: 25%;
        font-size: 16px;
      }

      .code-field {
        left: 26%;
        bottom: 9%;
        font-weight: bold;
      }

      .time-field {
        bottom: 21%;
        left: 68.5%;
      }
    </style>
  </head>
  <body>
    <div class="ticket-wrapper">
      <!-- Шаблон билета как фон -->
      <img class="ticket-bg" src="data:image/png;base64,${templateBase64}" alt="ticket" />

      <!-- Название -->
      <div class="field name-field">${this.escapeHtml(ticket.event.game.product.name)}</div>

      <!-- ДАТА -->
      <div class="field date-field">${this.escapeHtml(format(ticket.event.startDate, 'dd.MM.yyyy'))}</div>

      <!-- ВРЕМЯ -->
      <div class="field time-field">${this.escapeHtml(format(ticket.event.startDate, 'HH:mm'))}</div>

      <!-- МЕСТО -->
      <div class="field address-field">${this.escapeHtml(ticket.event.location.address)}</div>

      <!-- НОМЕР -->
      <div class="field code-field">${this.escapeHtml(ticket.code)}</div>
    </div>
  </body>
</html>
`;
  }

  private imageToBase64(filePath: string): string {
    try {
      const buffer = fs.readFileSync(filePath);
      return buffer.toString('base64');
    } catch {
      console.warn(`Шаблон не найден: ${filePath}`);
      return '';
    }
  }

  private escapeHtml(str: string | number): string {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
