import {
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

@Injectable()
export class TicketsService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly yookassaSevice: YookassaService,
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

    if (!event || event.tickets.length >= event.maxTickets)
      throw new ConflictException('Билеты закончились');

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
}
