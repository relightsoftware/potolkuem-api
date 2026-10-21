import { ConsentsDto } from '../../common/dto/consents.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsDefined, IsString, IsEmail, IsEnum, IsArray, ValidateNested, IsInt, Min, IsOptional, IsObject, IsIn, IsNotEmpty, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderDeliveryMethod } from '@prisma/client';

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

export class CreateOrderDeliveryDto {
  @ApiProperty({
    description: 'Расчетная стоимость доставки',
    example: 320,
  })
  @IsInt()
  sum: number

  @ApiProperty({
    description: 'Метод доставки',
    example: 'COURIER',
  })
  @IsEnum(OrderDeliveryMethod)
  method: OrderDeliveryMethod

  @ApiProperty({
    description: 'Код города в системе СДЭК',
    example: 912,
  })
  @IsInt()
  @IsNotEmpty()
  cityCode: number

  @ApiProperty({
    description: 'Код пункта выдачи в системе СДЭК',
    example: 'SPB3',
  })
  @IsString()
  @ValidateIf(o => o.method === OrderDeliveryMethod.COURIER)
  @IsOptional()
  pickupPointCode?: string

  @ApiProperty({
    description: 'Адрес доставки на дом',
    example: 'Пулковское ш. 14с6',
  })
  @IsString()
  @ValidateIf(o => o.method === OrderDeliveryMethod.PICKUP_POINT)
  @IsOptional()
  courierAddres?: string
}

export class CreateOrderDto {
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ConsentsDto)
  consents: ConsentsDto;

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

  @ApiProperty({
    description: 'Параметры для доставки',
    type: CreateOrderDeliveryDto
  })
  @IsObject()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderDeliveryDto)
  delivery: CreateOrderDeliveryDto
}
