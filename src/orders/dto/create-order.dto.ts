import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsEnum, IsArray, ValidateNested, IsInt, Min, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { DeliveryMethod, PaymentMethod } from '@prisma/client';

export class OrderItemDto {
  @ApiProperty({
    description: 'ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsString()
  productId: string;

  @ApiProperty({
    description: 'Количество товара',
    example: 2,
    minimum: 1
  })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({
    description: 'Цена за единицу в копейках (на момент заказа)',
    example: 349900,
    minimum: 0
  })
  @IsInt()
  @Min(0)
  price: number;
}

export class CreateOrderDto {
  @ApiProperty({
    description: 'Имя покупателя',
    example: 'Дмитрий'
  })
  @IsString()
  customerName: string;

  @ApiProperty({
    description: 'Телефон покупателя',
    example: '+7 (900) 123-45-67'
  })
  @IsString()
  customerPhone: string;

  @ApiProperty({
    description: 'Email покупателя',
    example: 'customer@example.com'
  })
  @IsEmail()
  customerEmail: string;

  @ApiProperty({
    description: 'Адрес доставки',
    example: 'г. Москва, ул. Пушкина, д.8, кв. 2'
  })
  @IsString()
  deliveryAddress: string;

  @ApiProperty({
    description: 'Способ доставки',
    enum: DeliveryMethod,
    example: DeliveryMethod.COURIER
  })
  @IsEnum(DeliveryMethod)
  deliveryMethod: DeliveryMethod;

  @ApiProperty({
    description: 'Способ оплаты',
    enum: PaymentMethod,
    example: PaymentMethod.YANDEX_PAY
  })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({
    description: 'Общая сумма заказа в копейках',
    example: 699800,
    minimum: 0
  })
  @IsInt()
  @Min(0)
  totalAmount: number;

  @ApiProperty({
    description: 'Товары в заказе',
    type: [OrderItemDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({
    description: 'Промокод для скидки',
    example: 'SUMMER24',
    required: false
  })
  @IsOptional()
  @IsString()
  promoCode?: string;
}
