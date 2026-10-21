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
import * as puppeteer from 'puppeteer-core';
import { format } from 'date-fns';

const chromium =
  require('@sparticuz/chromium') as typeof import('@sparticuz/chromium').default;

const localChromiumPaths = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

const chromiumArgs = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--disable-gpu',
  '--disable-software-rasterizer',
];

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
    console.log('[ticket:create] started');
    console.log('[ticket:create] dto:', {
      eventId: dto.eventId,
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
    });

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
        // A place is occupied only after the ticket has been paid for or issued.
        tickets: {
          where: {
            status: 'SUCCESS',
          },
        },
      },
    });

    console.log('[ticket:create] event found:', Boolean(event));

    if (
      !event ||
      (event.maxTickets !== null && event.tickets.length >= event.maxTickets)
    ) {
      console.warn('[ticket:create] tickets are over or event not found');
      throw new ConflictException('Билеты закончились');
    }

    if (event.price === null) {
      console.warn('[ticket:create] event price is null');
      throw new BadRequestException('Событие доступно по билету на выставку');
    }

    const code = Math.floor(100000 + Math.random() * 900000);
    let visitDate: Date | null = null;
    if (event.isMonthly) {
      const value = dto.visitDate;
      visitDate = value ? new Date(value + 'T00:00:00.000Z') : null;
      if (
        !value ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !visitDate ||
        Number.isNaN(visitDate.getTime()) ||
        visitDate.toISOString().slice(0, 10) !== value ||
        value.slice(0, 7) !== event.startDate.toISOString().slice(0, 7)
      ) {
        throw new BadRequestException('Выберите дату посещения в месяце мероприятия');
      }
    }

    console.log('[ticket:create] generated code:', code);

    const ticket = await this.prismaService.ticket.create({
      data: {
        consents: { ...dto.consents, acceptedAt: new Date().toISOString(), documentVersion: '2026-10-21' },
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        code,
        visitDate,
        event: {
          connect: {
            id: dto.eventId,
          },
        },
      },
    });

    console.log('[ticket:create] ticket created:', ticket.id);

    if (event.price === 0) {
      console.log('[ticket:create] free ticket flow');

      const successTicket = await this.prismaService.ticket.update({
        where: {
          id: ticket.id,
        },
        data: {
          status: 'SUCCESS',
        },
        include: {
          event: {
            include: {
              game: {
                include: {
                  product: true,
                },
              },
              location: true,
            },
          },
        },
      });

      await this.sendTicket(successTicket);

      return {
        ticketSent: true,
      };
    }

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

    console.log('[ticket:create] creating payment');

    const payment = await this.yookassaSevice.payments.create(paymentData);

    console.log('[ticket:create] payment created:', payment.id);

    return {
      // @ts-ignore
      confirmationUrl: payment.confirmation.confirmation_url,
    };
  }

  public async delete(id: string) {
    console.log('[ticket:delete] started:', id);

    const ticket = await this.prismaService.ticket.findUnique({
      where: {
        id,
      },
    });

    console.log('[ticket:delete] ticket found:', Boolean(ticket));

    if (!ticket) {
      throw new NotFoundException('Билет не найден');
    }

    const deletedTicket = await this.prismaService.ticket.delete({
      where: {
        id,
      },
    });

    console.log('[ticket:delete] deleted:', deletedTicket.id);

    return deletedTicket;
  }

  public async sendTicket(ticket: any) {
    console.log('[ticket:send] started');
    console.log('[ticket:send] raw ticket exists:', Boolean(ticket));
    console.log('[ticket:send] ticket id:', ticket?.id);
    console.log('[ticket:send] ticket email:', ticket?.email);
    console.log('[ticket:send] ticket code:', ticket?.code);
    console.log('[ticket:send] event exists:', Boolean(ticket?.event));
    console.log('[ticket:send] event startDate:', ticket?.event?.startDate);
    console.log('[ticket:send] game exists:', Boolean(ticket?.event?.game));
    console.log(
      '[ticket:send] product exists:',
      Boolean(ticket?.event?.game?.product),
    );
    console.log(
      '[ticket:send] product name:',
      ticket?.event?.game?.product?.name,
    );
    console.log(
      '[ticket:send] location exists:',
      Boolean(ticket?.event?.location),
    );
    console.log(
      '[ticket:send] location address:',
      ticket?.event?.location?.address,
    );

    if (!ticket) {
      throw new BadRequestException('Билет не передан в sendTicket');
    }

    if (!ticket.email) {
      throw new BadRequestException('У билета не указана почта');
    }

    if (!ticket.code) {
      throw new BadRequestException('У билета не указан код');
    }

    if (!ticket.event) {
      throw new BadRequestException('Билет загружен без event');
    }

    if (!ticket.event.startDate) {
      throw new BadRequestException('У события не указана дата');
    }

    if (!ticket.event.game?.product) {
      throw new BadRequestException('Билет загружен без event.game.product');
    }

    if (!ticket.event.location) {
      throw new BadRequestException('Билет загружен без event.location');
    }

    let browser: puppeteer.Browser | null = null;

    try {
      console.log('[ticket:send] building html');

      const html = this.buildTicketHtml(ticket);

      console.log('[ticket:send] html built');
      console.log('[ticket:send] html length:', html.length);

      const executablePath = await this.getChromiumExecutablePath();

      console.log('[ticket:send] chromium executablePath:', executablePath);

      console.log('[ticket:send] launching browser');

      const headless = process.platform === 'linux' ? 'shell' : true;
      const args =
        process.platform === 'linux'
          ? puppeteer.defaultArgs({
              headless,
              args: [...chromium.args, ...chromiumArgs],
            })
          : chromiumArgs;

      browser = await puppeteer.launch({
        executablePath,
        headless,
        args,
      });

      console.log('[ticket:send] browser launched');

      const page = await browser.newPage();

      console.log('[ticket:send] page created');

      await page.setViewport({
        width: 600,
        height: 1200,
        deviceScaleFactor: 2,
      });

      console.log('[ticket:send] viewport set');

      await page.setContent(html, {
        waitUntil: 'domcontentloaded',
        timeout: 0,
      });

      console.log('[ticket:send] page content set');

      const screenshotBuffer = await page.screenshot({
        type: 'png',
        fullPage: false,
        clip: {
          x: 0,
          y: 0,
          width: 600,
          height: 1200,
        },
      });

      console.log('[ticket:send] screenshot created');
      console.log(
        '[ticket:send] screenshot buffer size:',
        screenshotBuffer.length,
      );

      if (!screenshotBuffer || screenshotBuffer.length === 0) {
        throw new Error('Puppeteer создал пустой screenshotBuffer');
      }

      console.log('[ticket:send] sending mail to:', ticket.email);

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

      console.log('[ticket:send] mail sent successfully');

      return { ok: true };
    } catch (error) {
      console.error('[ticket:send] error:', error);

      throw error;
    } finally {
      if (browser) {
        console.log('[ticket:send] closing browser');

        await browser.close();

        console.log('[ticket:send] browser closed');
      }
    }
  }

  private async getChromiumExecutablePath() {
    if (process.platform === 'linux') {
      return await chromium.executablePath();
    }

    const localChromiumPath = localChromiumPaths.find((browserPath) =>
      fs.existsSync(browserPath),
    );

    if (localChromiumPath) {
      return localChromiumPath;
    }

    return await chromium.executablePath();
  }

  public async sendTicketById(ticketId: string) {
    console.log('[ticket:sendById] started:', ticketId);

    const ticket = await this.prismaService.ticket.findUnique({
      where: {
        id: ticketId,
      },
      include: {
        event: {
          include: {
            game: {
              include: {
                product: true,
              },
            },
            location: true,
          },
        },
      },
    });

    console.log('[ticket:sendById] ticket found:', Boolean(ticket));

    if (!ticket) {
      throw new NotFoundException('Билет не найден');
    }

    return await this.sendTicket(ticket);
  }

  public async testMail(email: string) {
    console.log('[ticket:testMail] started');
    console.log('[ticket:testMail] email:', email);

    if (!email) {
      throw new BadRequestException('Email не передан');
    }

    try {
      await this.mailService.sendMail({
        to: email,
        subject: 'Тестовое письмо',
        html: '<b>Проверка отправки письма</b>',
      });

      console.log('[ticket:testMail] mail sent successfully');

      return { ok: true };
    } catch (error) {
      console.error('[ticket:testMail] error:', error);

      throw error;
    }
  }

  private buildTicketHtml(ticket: any): string {
    console.log('[ticket:html] started');

    const templateImagePath =
      this.configService.getOrThrow<string>('NODE_ENV') === 'development'
        ? path.resolve(process.cwd(), 'dist', 'assets', 'ticket.png')
        : path.resolve(process.cwd(), 'dist', 'src', 'assets', 'ticket.png');

    console.log('[ticket:html] process.cwd():', process.cwd());
    console.log('[ticket:html] template path:', templateImagePath);
    console.log(
      '[ticket:html] template exists:',
      fs.existsSync(templateImagePath),
    );

    const templateBase64 = this.imageToBase64(templateImagePath);

    console.log('[ticket:html] template base64 length:', templateBase64.length);

    if (!templateBase64) {
      throw new Error(
        `Шаблон билета не найден или пустой: ${templateImagePath}`,
      );
    }

    const productName = ticket.event.game.product.name;
    const startDate = new Date(ticket.event.startDate);
    const endDate = new Date(ticket.event.endDate);
    const address = ticket.event.location.address;
    const code = ticket.code;

    const dateText = this.formatMoscow(ticket.visitDate ? new Date(ticket.visitDate) : startDate, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    const startTimeText = this.formatMoscow(startDate, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const endTimeText = this.formatMoscow(endDate, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    console.log('[ticket:html] productName:', productName);
    console.log('[ticket:html] startDate:', startDate);
    console.log('[ticket:html] address:', address);
    console.log('[ticket:html] code:', code);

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

      html,
      body {
        width: 600px;
        height: 1200px;
      }

      body {
        font-family: Arial, sans-serif;
        background: #203553;
        overflow: hidden;
      }

      .ticket-wrapper {
        position: relative;
        width: 600px;
        height: 1200px;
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
        text-align: center;
        white-space: nowrap;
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
      <img
        class="ticket-bg"
        src="data:image/png;base64,${templateBase64}"
        alt="ticket"
      />

      <div class="field name-field">
        ${this.escapeHtml(productName)}
      </div>

      <div class="field date-field">
        ${this.escapeHtml(dateText)}
      </div>

      <div class="field time-field">
        ${this.escapeHtml(startTimeText)}-${this.escapeHtml(endTimeText)}
      </div>

      <div class="field address-field">
        ${this.escapeHtml(address)}
      </div>

      <div class="field code-field">
        ${this.escapeHtml(code)}
      </div>
    </div>
  </body>
</html>
`;
  }

  private imageToBase64(filePath: string): string {
    console.log('[ticket:imageToBase64] reading:', filePath);

    try {
      const buffer = fs.readFileSync(filePath);

      console.log('[ticket:imageToBase64] file read success');
      console.log('[ticket:imageToBase64] file size:', buffer.length);

      return buffer.toString('base64');
    } catch (error) {
      console.error('[ticket:imageToBase64] read error:', error);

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

  private formatMoscow(
    date: Date,
    options: Intl.DateTimeFormatOptions,
  ): string {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow',
      ...options,
    }).format(date);
  }
}
