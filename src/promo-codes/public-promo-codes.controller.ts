import { Controller, Get, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PromoCodesService } from './promo-codes.service';

@ApiTags('Public Promo Codes (Публичные промокоды)')
@Controller('promo-codes')
export class PublicPromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Get('validate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Проверить промокод',
    description: 'Проверяет валидность промокода и возвращает скидку'
  })
  @ApiQuery({
    name: 'code',
    description: 'Код промокода',
    example: 'SUMMER24'
  })
  @ApiResponse({
    status: 200,
    description: 'Результат проверки промокода',
    schema: {
      type: 'object',
      properties: {
        valid: {
          type: 'boolean',
          example: true
        },
        discount: {
          type: 'number',
          example: 10
        },
        message: {
          type: 'string',
          example: 'Промокод применен'
        }
      }
    }
  })
  async validatePromoCode(@Query('code') code: string) {
    return this.promoCodesService.validatePromoCode(code);
  }
}

