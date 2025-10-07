import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString } from 'class-validator';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @ApiProperty({
    description: 'Лейбл блока материалов',
    example: 'Материалы',
    required: false
  })
  @IsOptional()
  @IsString()
  materialsLabel?: string;

  @ApiProperty({
    description: 'Лейбл блока фраз',
    example: 'Фразы',
    required: false
  })
  @IsOptional()
  @IsString()
  phrasesLabel?: string;

  @ApiProperty({
    description: 'Лейбл блока персонажей',
    example: 'Персонажи',
    required: false
  })
  @IsOptional()
  @IsString()
  charactersLabel?: string;

  @ApiProperty({
    description: 'Лейбл блока дополнительного содержания',
    example: 'Дополнительное содержание',
    required: false
  })
  @IsOptional()
  @IsString()
  additionalLabel?: string;
}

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
