import { forwardRef, Inject, Injectable } from '@nestjs/common';
import axios from 'axios';
import { OrdersService } from 'src/orders/orders.service';

@Injectable()
export class PaymentsService {
  private readonly shopId = process.env.YOOKASSA_SHOP_ID;
  private readonly secretKey = process.env.YOOKASSA_SECRET_KEY;
  private readonly cleintUrl = process.env.CLIENT_URL;

  constructor(
    @Inject(forwardRef(() => OrdersService))
    private readonly ordersService: OrdersService,
  ) {}

  async createPayment(order: any) {
    const response = await axios.post(
      'https://api.yookassa.ru/v3/payments',
      {
        amount: {
          value: (order.totalAmount / 100).toFixed(2),
          currency: 'RUB',
        },
        capture: true,
        confirmation: {
          type: 'redirect',
          return_url: `${this.cleintUrl}`,
        },
        description: `Заказ №${order.orderNumber}`,
        metadata: {
          orderId: order.id,
        },
      },
      {
        auth: {
          username: this.shopId,
          password: this.secretKey,
        },
        headers: {
          'Idempotence-Key': order.id,
        },
      },
    );

    return response.data;
  }

  async handleYookassaWebhook(data: any) {
    if (data.event === 'payment.succeeded') {
      const orderId = data.object.metadata.orderId;

      await this.ordersService.updateStatus(orderId, 'PROCESSING');
    }

    return { status: 'ok' };
  }
}
