import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
  BadGatewayException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  OrdersRepository,
  OrderFilters,
  OrderStats,
} from './repositories/orders.repository';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from '@prisma/client';
import { PromoCodesService } from '../promo-codes/promo-codes.service';
import { PaymentsService } from 'src/payments/payments.service';

@Injectable()
export class OrdersService {
  constructor(
    private ordersRepository: OrdersRepository,
    @Inject(forwardRef(() => PromoCodesService))
    private promoCodesService: PromoCodesService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    // Валидация товаров в заказе
    if (!createOrderDto.items || createOrderDto.items.length === 0) {
      throw new BadRequestException(
        'Заказ должен содержать хотя бы один товар',
      );
    }

    // Проверяем корректность общей суммы без учета скидки
    const calculatedTotal = createOrderDto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    let discount = 0;
    let promoCodeId: string | undefined;

    // Проверяем и применяем промокод если он есть
    if (createOrderDto.promoCode) {
      const validation = await this.promoCodesService.validatePromoCode(
        createOrderDto.promoCode,
      );

      if (!validation.valid) {
        throw new BadRequestException(
          validation.message || 'Промокод недействителен',
        );
      }

      discount = Math.round((calculatedTotal * validation.discount!) / 100);
      promoCodeId = validation.promoCodeId;
    }

    const finalTotal = calculatedTotal - discount;
    const deliveryTotal = Math.round((createOrderDto.delivery.sum || 0) * 100);
    const expectedTotalAmount = finalTotal + deliveryTotal;

    // Проверяем что итоговая сумма совпадает
    if (expectedTotalAmount !== createOrderDto.totalAmount) {
      throw new BadRequestException(
        `Общая сумма заказа не соответствует расчетной. Ожидается: ${expectedTotalAmount}, получено: ${createOrderDto.totalAmount}`,
      );
    }

    const order = await this.ordersRepository.create(
      createOrderDto,
      discount,
      promoCodeId,
    );

    const createdOrder = await this.findById(order.id);

    try {
      const payment = await this.paymentsService.create(createdOrder);
      return { ...createdOrder, payment };
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException('Ошибка при создании платежа');
    }
  }

  async findMany(
    page = 1,
    limit = 10,
    filters: OrderFilters = {},
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const result = await this.ordersRepository.findMany(page, limit, filters);
    const totalPages = Math.ceil(result.total / limit);

    return {
      ...result,
      page,
      limit,
      totalPages,
    };
  }

  async findById(id: string) {
    const order = await this.ordersRepository.findById(id);

    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }

    return order;
  }

  async findByOrderNumber(orderNumber: string) {
    const order = await this.ordersRepository.findByOrderNumber(orderNumber);

    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }

    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    // Проверяем существование заказа
    await this.findById(id);

    return this.ordersRepository.update(id, updateOrderDto);
  }

  async updateStatus(id: string, status: OrderStatus, processedById?: string) {
    // Проверяем существование заказа
    const order = await this.findById(id);

    // Валидация переходов статусов
    this.validateStatusTransition(order.status, status);

    return this.ordersRepository.updateStatus(id, status, processedById);
  }

  async addComment(
    id: string,
    comment: string,
    authorId: string,
    authorName: string,
  ) {
    // Проверяем существование заказа
    await this.findById(id);

    if (!comment.trim()) {
      throw new BadRequestException('Комментарий не может быть пустым');
    }

    return this.ordersRepository.addComment(
      id,
      comment.trim(),
      authorId,
      authorName,
    );
  }

  async delete(id: string) {
    // Проверяем существование заказа
    const order = await this.findById(id);

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Нельзя удалить завершенный заказ');
    }

    return this.ordersRepository.delete(id);
  }

  async getStats(): Promise<OrderStats> {
    return this.ordersRepository.getStats();
  }

  private validateStatusTransition(
    currentStatus: OrderStatus,
    newStatus: OrderStatus,
  ) {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
      [OrderStatus.COMPLETED]: [], // Завершенные заказы нельзя менять
      [OrderStatus.CANCELLED]: [OrderStatus.PENDING], // Можно вернуть в ожидание
    };

    const allowedTransitions = validTransitions[currentStatus];

    if (!allowedTransitions.includes(newStatus)) {
      throw new BadRequestException(
        `Нельзя изменить статус с "${this.getStatusName(currentStatus)}" на "${this.getStatusName(newStatus)}"`,
      );
    }
  }

  private getStatusName(status: OrderStatus): string {
    const statusNames = {
      [OrderStatus.PENDING]: 'В ожидании',
      [OrderStatus.PROCESSING]: 'В работе',
      [OrderStatus.COMPLETED]: 'Завершен',
      [OrderStatus.CANCELLED]: 'Отменен',
    };

    return statusNames[status];
  }
}
