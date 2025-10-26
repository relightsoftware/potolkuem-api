import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePromoCodeDto } from './create-promo-code.dto';

export class UpdatePromoCodeDto extends PartialType(CreatePromoCodeDto) {}

export class TogglePromoCodeStatusDto {
  @ApiProperty({
    description: 'Активность промокода',
    example: true
  })
  @IsBoolean()
  isActive: boolean;
}

