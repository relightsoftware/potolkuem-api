import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, Min, IsBoolean, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { DifficultyLevel } from '@prisma/client';

export class ProductRuleDto {
  @ApiProperty({
    description: 'Заголовок правила',
    example: 'Подготовка к игре'
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Описание правила',
    example: 'Разложите карты и жетоны согласно инструкции'
  })
  @IsString()
  description: string;
}

export class CreateProductDto {
  @ApiProperty({
    description: 'Название товара',
    example: 'Московская промышленность'
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'URL ЧПУ товара (необязательно, генерируется автоматически)',
    example: 'moskovskaya-promyshlennost',
    required: false
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({
    description: 'Описание товара',
    example: 'Настольная игра «Потолкуем»',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Цена в копейках',
    example: 349900,
    minimum: 0
  })
  @IsInt()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'URL изображения товара',
    example: '/products/moscow-industry.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({
    description: 'Количество на складе',
    example: 10,
    minimum: 0,
    default: 0
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({
    description: 'Уровень сложности',
    enum: DifficultyLevel,
    example: DifficultyLevel.MEDIUM,
    default: DifficultyLevel.MEDIUM
  })
  @IsOptional()
  @IsEnum(DifficultyLevel)
  difficulty?: DifficultyLevel;

  @ApiProperty({
    description: 'Правила игры',
    type: [ProductRuleDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductRuleDto)
  rules?: ProductRuleDto[];

  @ApiProperty({
    description: 'Meta заголовок для SEO',
    example: 'Московская промышленность - настольная игра Потолкуем',
    required: false
  })
  @IsOptional()
  @IsString()
  metaTitle?: string;

  @ApiProperty({
    description: 'Meta описание для SEO',
    example: 'Увлекательная настольная игра о развитии промышленности Москвы',
    required: false
  })
  @IsOptional()
  @IsString()
  metaDescription?: string;

  @ApiProperty({
    description: 'SEO ключевые слова',
    example: 'настольная игра, потолкуем, москва, промышленность',
    required: false
  })
  @IsOptional()
  @IsString()
  seoKeywords?: string;

  @ApiProperty({
    description: 'Активен ли товар',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
