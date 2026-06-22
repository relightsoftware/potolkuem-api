import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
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
import { TicketsService } from 'src/events/tickets/tickets.service';
import { KitService } from 'src/kit/kit.service';

type ReceiptItem = {
  description: string;
  quantity: number;
  amount: {
    value: number;
    currency: CurrencyEnum;
  };
  vat_code: number;
  payment_subject: string;
  payment_mode: string;
};

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly ALLOWED_IPS: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly prismaService: PrismaService,
    private readonly yookassaSevice: YookassaService,
    private cdekService: CdekService,
    private kitService: KitService,
    private ticketService: TicketsService,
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
    const receiptItems = this.buildReceiptItems(order);

    const paymentData: CreatePaymentRequest = {
      amount: {
        value: this.formatRubles(order.totalAmount),
        currency: CurrencyEnum.RUB,
      },
      confirmation: {
        type: ConfirmationEnum.REDIRECT,
        return_url: `${this.configService.getOrThrow<string>('CLIENT_URL')}/successful`,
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
        items: receiptItems,
      },
    };

    const payment = await this.yookassaSevice.payments.create(paymentData);

    return payment;
  }

  private buildReceiptItems(order: OrderResponse): ReceiptItem[] {
    const productItems = this.buildDiscountedProductReceiptItems(order);
    const deliverySum = Math.round((order.delivery?.sum || 0) * 100);

    if (deliverySum <= 0) {
      return productItems;
    }

    return [
      ...productItems,
      {
        description: 'Доставка',
        quantity: 1,
        amount: {
          value: this.formatRubles(deliverySum),
          currency: CurrencyEnum.RUB,
        },
        vat_code: 7,
        payment_subject: 'commodity',
        payment_mode: 'full_payment',
      },
    ];
  }

  private buildDiscountedProductReceiptItems(
    order: OrderResponse,
  ): ReceiptItem[] {
    const units = order.items.flatMap((orderItem) =>
      Array.from({ length: orderItem.quantity }, () => ({
        description: orderItem.product.name,
        price: orderItem.price,
      })),
    );

    const productsTotal = units.reduce((sum, unit) => sum + unit.price, 0);
    const productPaymentTotal = Math.max(
      productsTotal - (order.discount || 0),
      0,
    );

    if (productsTotal === 0 || productPaymentTotal === 0) {
      return [];
    }

    let distributedTotal = 0;
    const discountedUnits = units.map((unit) => {
      const discountedPrice = Math.floor(
        (unit.price * productPaymentTotal) / productsTotal,
      );
      distributedTotal += discountedPrice;

      return {
        description: unit.description,
        price: discountedPrice,
      };
    });

    let remainder = productPaymentTotal - distributedTotal;
    for (let i = 0; i < discountedUnits.length && remainder > 0; i++) {
      discountedUnits[i].price += 1;
      remainder -= 1;
    }

    return discountedUnits.map((unit) => ({
      description: unit.description,
      quantity: 1,
      amount: {
        value: this.formatRubles(unit.price),
        currency: CurrencyEnum.RUB,
      },
      vat_code: 7,
      payment_subject: 'commodity',
      payment_mode: 'full_payment',
    }));
  }

  private formatRubles(kopecks: number): number {
    return Number((kopecks / 100).toFixed(2));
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
          const order = await this.prismaService.order.update({
            where: {
              id: orderId,
            },
            data: {
              status: 'PROCESSING',
            },
            include: {
              items: {
                include: {
                  product: true,
                },
              },
              delivery: true,
            },
          });

          if (
            order.delivery.method === 'COURIER' ||
            order.delivery.method === 'PICKUP_POINT'
          )
            await this.cdekService.create(order);

          if (order.delivery.method === 'KIT') {
            this.logger.log(
              `Payment succeeded, creating TK-KIT order: orderId=${order.id} orderNumber=${order.orderNumber}`,
            );

            try {
              const kitResponse = await this.kitService.create(order.id);
              this.logger.log(
                `TK-KIT create finished from webhook: orderId=${order.id} response=${JSON.stringify(kitResponse)}`,
              );
            } catch (error) {
              this.logger.error(
                `TK-KIT create failed from webhook: orderId=${order.id}`,
                error instanceof Error ? error.stack : JSON.stringify(error),
              );
            }
          }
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

          this.ticketService.sendTicket(ticket);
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
