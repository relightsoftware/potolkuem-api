import { ApiProperty } from '@nestjs/swagger';
import { OrderDeliveryMethod, OrderStatus } from '@prisma/client';

export class OrderDeliveryResponse {  
  @ApiProperty({
    description: 'UUID доставки в системе СДЭК для получения трекномера заказа',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  externalUUID?: string

  @ApiProperty({
    description: 'Трекномер заказа для отслеживания в системе СДЭК',
    example: 10212255886,
  })
  trackNumber?: number

  @ApiProperty({
    description: 'Номер груза в системе TK-KIT',
    example: 'ЕКБМСK0100007251',
    required: false,
  })
  cargoNumber?: string

  @ApiProperty({
    description: 'Расчетная стоимость доставки',
    example: 320,
  })
  sum: number

  @ApiProperty({
    description: 'Метод доставки',
    enum: OrderDeliveryMethod,
    example: 'COURIER',
  })
  method: OrderDeliveryMethod;

  @ApiProperty({
    description: 'Код города в системе СДЭК',
    example: 912,
  })
  cityCode: number

  @ApiProperty({
    description: 'Код пункта выдачи в системе СДЭК',
    example: 'SPB3',
  })
  pickupPointCode?: string

  @ApiProperty({
    description: 'Адрес доставки на дом',
    example: 'Пулковское ш. 14с6',
  })
  courierAddres?: string
}

export class OrderItemResponse {
  @ApiProperty({
    description: 'ID элемента заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  id: string;

  @ApiProperty({
    description: 'Количество товара',
    example: 2
  })
  quantity: number;

  @ApiProperty({
    description: 'Цена за единицу в копейках на момент заказа',
    example: 349900
  })
  price: number;

  @ApiProperty({
    description: 'Информация о товаре',
    type: 'object',
    properties: {
      id: { type: 'string', example: '550e8400-e29b-41d4-a716-446655440000' },
      name: { type: 'string', example: 'Московская промышленность' },
      slug: { type: 'string', example: 'moskovskaya-promyshlennost' },
      image: { type: 'string', example: '/products/moscow-industry.jpg' },
    }
  })
  product: {
    id: string;
    name: string;
    slug: string;
    image: string | null;
  };

  @ApiProperty({
    description: 'Дата создания элемента заказа',
    example: '2024-01-15T10:30:00.000Z'
  })
  createdAt: Date;
}

export class AdminCommentResponse {
  @ApiProperty({
    description: 'Текст комментария',
    example: 'Заказ подтвержден, готовится к отправке'
  })
  comment: string;

  @ApiProperty({
    description: 'Автор комментария',
    example: 'Администратор'
  })
  author: string;

  @ApiProperty({
    description: 'Дата создания комментария',
    example: '2024-01-15T10:30:00.000Z'
  })
  createdAt: string;
}

export class OrderResponse {
  @ApiProperty({
    description: 'Уникальный ID заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  id: string;

  @ApiProperty({
    description: 'Номер заказа',
    example: 'ORD-20240115-001'
  })
  orderNumber: string;

  @ApiProperty({
    description: 'Имя покупателя',
    example: 'Дмитрий'
  })
  customerName: string;

  @ApiProperty({
    description: 'Телефон покупателя',
    example: '+7 (900) 123-45-67'
  })
  customerPhone: string;

  @ApiProperty({
    description: 'Email покупателя',
    example: 'customer@example.com'
  })
  customerEmail: string;

  @ApiProperty({
    description: 'Общая сумма заказа в копейках',
    example: 699800
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Размер скидки в копейках',
    example: 69980
  })
  discount: number;

  @ApiProperty({
    description: 'Примененный промокод',
    example: 'SUMMER24',
    nullable: true
  })
  promoCode: string | null;

  @ApiProperty({
    description: 'Статус заказа',
    enum: OrderStatus,
    example: OrderStatus.PENDING
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Комментарии администратора',
    type: [AdminCommentResponse],
    nullable: true
  })
  adminComments: AdminCommentResponse[] | null;

  @ApiProperty({
    description: 'Товары в заказе',
    type: [OrderItemResponse]
  })
  items: OrderItemResponse[];

  @ApiProperty({
    description: 'Администратор, обрабатывающий заказ',
    type: 'object',
    nullable: true,
    properties: {
      id: { type: 'string', example: '550e8400-e29b-41d4-a716-446655440000' },
      name: { type: 'string', example: 'Администратор' },
      email: { type: 'string', example: 'admin@potolkuem.ru' },
    }
  })
  processedBy: {
    id: string;
    name: string;
    email: string;
  } | null;

  @ApiProperty({
    description: 'Дата создания заказа',
    example: '2024-01-15T10:30:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Дата последнего обновления заказа',
    example: '2024-01-15T12:00:00.000Z'
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Параметры для доставки',
    type: OrderDeliveryResponse
  })
  delivery: OrderDeliveryResponse
}

export class PaginatedOrdersResponse {
  @ApiProperty({
    description: 'Список заказов',
    type: [OrderResponse]
  })
  data: OrderResponse[];

  @ApiProperty({
    description: 'Общее количество заказов',
    example: 50
  })
  total: number;

  @ApiProperty({
    description: 'Номер страницы',
    example: 1
  })
  page: number;

  @ApiProperty({
    description: 'Количество заказов на странице',
    example: 10
  })
  limit: number;

  @ApiProperty({
    description: 'Общее количество страниц',
    example: 5
  })
  totalPages: number;
}

export class OrderStatsResponse {
  @ApiProperty({
    description: 'Общее количество заказов',
    example: 150
  })
  totalOrders: number;

  @ApiProperty({
    description: 'Заказы в ожидании',
    example: 25
  })
  pendingOrders: number;

  @ApiProperty({
    description: 'Заказы в работе',
    example: 30
  })
  processingOrders: number;

  @ApiProperty({
    description: 'Завершенные заказы',
    example: 85
  })
  completedOrders: number;

  @ApiProperty({
    description: 'Отмененные заказы',
    example: 10
  })
  cancelledOrders: number;

  @ApiProperty({
    description: 'Общая сумма всех заказов в копейках',
    example: 15000000
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Средний чек в копейках',
    example: 450000
  })
  averageOrderValue: number;
}
