import { ApiProperty } from '@nestjs/swagger';

export class PromoCodeResponse {
  @ApiProperty({
    description: 'ID промокода',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  id: string;

  @ApiProperty({
    description: 'Код промокода',
    example: 'SUMMER24'
  })
  code: string;

  @ApiProperty({
    description: 'Процент скидки',
    example: 10
  })
  discount: number;

  @ApiProperty({
    description: 'Максимальное количество использований',
    example: 100
  })
  maxUses: number;

  @ApiProperty({
    description: 'Количество использований',
    example: 25
  })
  usedCount: number;

  @ApiProperty({
    description: 'Активен ли промокод',
    example: true
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Дата создания',
    example: '2024-01-15T10:30:00.000Z'
  })
  createdAt: string;

  @ApiProperty({
    description: 'Дата обновления',
    example: '2024-01-15T10:30:00.000Z'
  })
  updatedAt: string;
}

export class PaginatedPromoCodesResponse {
  @ApiProperty({
    description: 'Список промокодов',
    type: [PromoCodeResponse]
  })
  data: PromoCodeResponse[];

  @ApiProperty({
    description: 'Общее количество промокодов',
    example: 50
  })
  total: number;

  @ApiProperty({
    description: 'Номер страницы',
    example: 1
  })
  page: number;

  @ApiProperty({
    description: 'Количество на странице',
    example: 10
  })
  limit: number;

  @ApiProperty({
    description: 'Общее количество страниц',
    example: 5
  })
  totalPages: number;
}

export class PromoCodeStatsResponse {
  @ApiProperty({
    description: 'Всего промокодов',
    example: 50
  })
  totalPromoCodes: number;

  @ApiProperty({
    description: 'Активных промокодов',
    example: 35
  })
  activePromoCodes: number;

  @ApiProperty({
    description: 'Неактивных промокодов',
    example: 15
  })
  inactivePromoCodes: number;

  @ApiProperty({
    description: 'Всего использований',
    example: 450
  })
  totalUsages: number;
}

