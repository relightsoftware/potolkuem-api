import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsOptional, IsInt, Min } from 'class-validator';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class UpdateProductStockDto {
  @ApiProperty({
    description: 'Новое количество на складе',
    example: 15,
    minimum: 0
  })
  @IsInt()
  @Min(0)
  stock: number;
}

export class UpdateProductActiveStatusDto {
  @ApiProperty({
    description: 'Статус активности товара',
    example: true
  })
  isActive: boolean;
}
