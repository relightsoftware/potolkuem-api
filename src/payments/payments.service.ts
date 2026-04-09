import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  YookassaService,
  CreatePaymentRequest,
  CurrencyEnum,
  ConfirmationEnum,
} from 'nestjs-yookassa';
import { OrderResponse } from 'src/orders/responses/order.response';
import CIDR from 'ip-cidr';
import { PrismaService } from 'src/prisma/prisma.service';
import { CdekService } from 'src/cdek/cdek.service';
import { MailService } from 'src/mail/mail.service';
import TicketTemplate from 'src/mail/templates/ticket.template';
import { render } from '@react-email/components';

@Injectable()
export class PaymentsService {
  private readonly ALLOWED_IPS: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly prismaService: PrismaService,
    private readonly yookassaSevice: YookassaService,
    private cdekService: CdekService,
    private readonly mailService: MailService,
  ) {
    this.ALLOWED_IPS = [
      '185.71.76.0/27',
      '185.71.77.0/27',
      '77.75.153.0/25',
      '77.75.156.11',
      '77.75.156.35',
      '77.75.154.128/25',
      '2a02:5180::/32',
    ];
  }

  async create(order: OrderResponse) {
    const paymentData: CreatePaymentRequest = {
      amount: {
        value: order.totalAmount / 100,
        currency: CurrencyEnum.RUB,
      },
      confirmation: {
        type: ConfirmationEnum.REDIRECT,
        return_url: `${this.configService.getOrThrow<string>('CLIENT_URL')}`,
      },
      metadata: {
        order_id: order.id,
      },
      receipt: {
        customer: {
          full_name: order.customerName,
          phone: order.customerPhone,
          email: order.customerEmail,
        },
        // @ts-ignore
        items: [
          ...order.items.map((orderItem) => ({
            description: orderItem.product.name,
            quantity: orderItem.quantity,
            amount: {
              value: orderItem.price / 100,
              currency: CurrencyEnum.RUB,
            },
            vat_code: 7,
            payment_subject: 'commodity',
            payment_mode: 'full_payment',
          })),
          {
            description: 'Доставка',
            quantity: 1,
            amount: {
              value: order.delivery.sum,
              currency: CurrencyEnum.RUB,
            },
            vat_code: 7,
            payment_subject: 'commodity',
            payment_mode: 'full_payment',
          },
        ],
      },
    };

    const payment = await this.yookassaSevice.payments.create(paymentData);

    return payment;
  }

  async handleWebhook(dto: any, ip: string) {
    // this.verifyWebhook(ip);

    let orderId = null;
    let ticketId = null;
    const paymentId = dto.object.id;

    if (dto.object.metadata.order_id) {
      orderId = dto.object.metadata.order_id;
    } else if (dto.object.metadata.ticketId) {
      ticketId = dto.object.metadata.ticketId;
    }

    switch (dto.event) {
      case 'payment.waiting_for_capture':
        await this.yookassaSevice.payments.capture(paymentId);
        break;
      case 'payment.succeeded':
        if (orderId) {
          await this.prismaService.order.update({
            where: {
              id: orderId,
            },
            data: {
              status: 'PROCESSING',
            },
          });

          await this.cdekService.create(orderId);
        }

        if (ticketId) {
          const ticket = await this.prismaService.ticket.update({
            where: {
              id: ticketId,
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

          const html = await render(TicketTemplate({ ticket }));

          this.mailService.sendMail({
            to: ticket.email,
            subject: 'Ваш билет на игру',
            html,
          });
        }

        break;
      case 'payment.canceled':
        if (orderId) {
          await this.prismaService.order.update({
            where: {
              id: orderId,
            },
            data: {
              status: 'CANCELLED',
            },
          });
        }

        if (ticketId) {
          await this.prismaService.ticket.delete({
            where: {
              id: ticketId,
            },
          });
        }

        break;
    }
  }

  private verifyWebhook(ip: string) {
    for (const range of this.ALLOWED_IPS) {
      if (range.includes('/')) {
        const cidr = new CIDR(range);

        if (cidr.contains(ip)) return;
      } else if (ip === range) return;
    }

    throw new UnauthorizedException(`Неверный IP: ${ip}`);
  }
}
