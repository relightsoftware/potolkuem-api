import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min, Max, IsOptional, IsBoolean, Length, Matches } from 'class-validator';

export class CreatePromoCodeDto {
  @ApiProperty({
    description: 'Код промокода (8 заглавных букв или свой)',
    example: 'SUMMER24',
    minLength: 4,
    maxLength: 20,
    required: false
  })
  @IsOptional()
  @IsString()
  @Length(4, 20, { message: 'Промокод должен быть от 4 до 20 символов' })
  @Matches(/^[A-Z0-9]+$/, { message: 'Промокод должен содержать только заглавные буквы и цифры' })
  code?: string;

  @ApiProperty({
    description: 'Процент скидки',
    example: 10,
    minimum: 1,
    maximum: 100
  })
  @IsInt()
  @Min(1, { message: 'Скидка должна быть минимум 1%' })
  @Max(100, { message: 'Скидка не может быть больше 100%' })
  discount: number;

  @ApiProperty({
    description: 'Максимальное количество использований (0 = без ограничений)',
    example: 100,
    minimum: 0,
    default: 0
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  maxUses?: number;

  @ApiProperty({
    description: 'Активен ли промокод',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

