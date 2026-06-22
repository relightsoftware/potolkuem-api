import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsInt, IsObject, ValidateNested } from 'class-validator';
import { OrderStatus } from '@prisma/client';
import { Type } from 'class-transformer';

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

export class UpdateOrderDeliveryDto {
  @ApiProperty({
    description: 'UUID доставки в системе СДЭК для получения трекномера заказа',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString()
  @IsOptional()
  externalUUID?: string

  @ApiProperty({
    description: 'Трекномер заказа для отслеживания в системе СДЭК',
    example: 10212255886,
  })
  @IsInt()
  @IsOptional()
  trackNumber?: number

  @ApiProperty({
    description: 'Номер груза в системе TK-KIT',
    example: 'ЕКБМСK0100007251',
    required: false,
  })
  @IsString()
  @IsOptional()
  cargoNumber?: string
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
    description: 'Параметры для доставки',
    type: UpdateOrderDeliveryDto
  })
  @IsObject()
  @ValidateNested({ each: true })
  @Type(() => UpdateOrderDeliveryDto)
  delivery: UpdateOrderDeliveryDto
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
