import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderStatus, DeliveryMethod, PaymentMethod } from '@prisma/client';

export class AdminCommentDto {
  @ApiProperty({
    description: 'Текст комментария администратора',
    example: 'Заказ подтвержден, готовится к отправке'
  })
  @IsString()
  comment: string;

  @ApiProperty({
    description: 'Автор комментария (ID администратора)',
    example: 'admin-id'
  })
  @IsString()
  author: string;

  @ApiProperty({
    description: 'Дата создания комментария',
    example: '2024-01-15T10:30:00.000Z'
  })
  @IsString()
  createdAt: string;
}

export class UpdateOrderDto {
  @ApiProperty({
    description: 'Имя покупателя',
    example: 'Дмитрий',
    required: false
  })
  @IsOptional()
  @IsString()
  customerName?: string;

  @ApiProperty({
    description: 'Телефон покупателя',
    example: '+7 (900) 123-45-67',
    required: false
  })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiProperty({
    description: 'Email покупателя',
    example: 'customer@example.com',
    required: false
  })
  @IsOptional()
  @IsString()
  customerEmail?: string;

  @ApiProperty({
    description: 'Адрес доставки',
    example: 'г. Москва, ул. Пушкина, д.8, кв. 2',
    required: false
  })
  @IsOptional()
  @IsString()
  deliveryAddress?: string;

  @ApiProperty({
    description: 'Способ доставки',
    enum: DeliveryMethod,
    required: false
  })
  @IsOptional()
  @IsEnum(DeliveryMethod)
  deliveryMethod?: DeliveryMethod;

  @ApiProperty({
    description: 'Способ оплаты',
    enum: PaymentMethod,
    required: false
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;
}

export class ChangeOrderStatusDto {
  @ApiProperty({
    description: 'Новый статус заказа',
    enum: OrderStatus,
    example: OrderStatus.PROCESSING
  })
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

export class AddOrderCommentDto {
  @ApiProperty({
    description: 'Комментарий администратора',
    example: 'Заказ подтвержден, готовится к отправке'
  })
  @IsString()
  comment: string;
}
