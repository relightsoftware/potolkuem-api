import { ApiProperty } from '@nestjs/swagger';

export class ProductRuleResponse {
  @ApiProperty({
    description: 'Заголовок правила',
    example: 'Подготовка к игре'
  })
  title: string;

  @ApiProperty({
    description: 'Описание правила',
    example: 'Разложите карты и жетоны согласно инструкции'
  })
  description: string;
}

export class ProductResponse {
  @ApiProperty({
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  id: string;

  @ApiProperty({
    description: 'Название товара',
    example: 'Московская промышленность'
  })
  name: string;

  @ApiProperty({
    description: 'URL ЧПУ товара',
    example: 'moskovskaya-promyshlennost'
  })
  slug: string;

  @ApiProperty({
    description: 'Описание товара',
    example: 'Настольная игра «Потолкуем»',
    nullable: true
  })
  description: string | null;

  @ApiProperty({
    description: 'Цена в копейках',
    example: 349900
  })
  price: number;

  @ApiProperty({
    description: 'URL изображения товара',
    example: '/products/moscow-industry.jpg',
    nullable: true
  })
  image: string | null;

  @ApiProperty({
    description: 'Количество на складе',
    example: 10
  })
  stock: number;

  @ApiProperty({
    description: 'Уровень сложности (от 1 до 5 звезд)',
    example: 3,
    minimum: 1,
    maximum: 5
  })
  difficulty: number;

  @ApiProperty({
    description: 'Правила игры',
    type: [ProductRuleResponse],
    nullable: true
  })
  rules: ProductRuleResponse[] | null;

  @ApiProperty({
    description: 'Meta заголовок для SEO',
    example: 'Московская промышленность - настольная игра Потолкуем',
    nullable: true
  })
  metaTitle: string | null;

  @ApiProperty({
    description: 'Meta описание для SEO',
    example: 'Увлекательная настольная игра о развитии промышленности Москвы',
    nullable: true
  })
  metaDescription: string | null;

  @ApiProperty({
    description: 'SEO ключевые слова',
    example: 'настольная игра, потолкуем, москва, промышленность',
    nullable: true
  })
  seoKeywords: string | null;

  @ApiProperty({
    description: 'Активен ли товар',
    example: true
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Лейбл блока материалов',
    example: 'Материалы',
    nullable: true
  })
  materialsLabel: string | null;

  @ApiProperty({
    description: 'Лейбл блока фраз',
    example: 'Фразы',
    nullable: true
  })
  phrasesLabel: string | null;

  @ApiProperty({
    description: 'Лейбл блока персонажей',
    example: 'Персонажи',
    nullable: true
  })
  charactersLabel: string | null;

  @ApiProperty({
    description: 'Лейбл блока дополнительного содержания',
    example: 'Дополнительное содержание',
    nullable: true
  })
  additionalLabel: string | null;

  @ApiProperty({
    description: 'Дата создания товара',
    example: '2024-01-15T10:30:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Дата последнего обновления товара',
    example: '2024-01-15T10:30:00.000Z'
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Заголовок истории игры',
    example: 'Механика игры',
    nullable: true
  })
  storyTitle?: string | null;

  @ApiProperty({
    description: 'Описание истории игры',
    example: 'Описание механики игры...',
    nullable: true
  })
  storyDescription?: string | null;

  @ApiProperty({
    description: 'URL видео истории игры',
    nullable: true
  })
  storyVideoUrl?: string | null;

  @ApiProperty({
    description: 'URL превью видео истории игры',
    nullable: true
  })
  storyVideoPreview?: string | null;

  @ApiProperty({
    description: 'Длина коробки(см)',
    example: 10,
    nullable: true
  })
  length: number

  @ApiProperty({
    description: 'Ширина коробки(см)',
    example: 10,
    nullable: true
  })
  width: number

  @ApiProperty({
    description: 'Высота коробки(см)',
    example: 10,
    nullable: true
  })
  height: number

  @ApiProperty({
    description: 'Вес (г)',
    example: 1000,
    nullable: true
  })
  weight: number
}

export class PaginatedProductsResponse {
  @ApiProperty({
    description: 'Список товаров',
    type: [ProductResponse]
  })
  data: ProductResponse[];

  @ApiProperty({
    description: 'Общее количество товаров',
    example: 25
  })
  total: number;

  @ApiProperty({
    description: 'Номер страницы',
    example: 1
  })
  page: number;

  @ApiProperty({
    description: 'Количество товаров на странице',
    example: 10
  })
  limit: number;

  @ApiProperty({
    description: 'Общее количество страниц',
    example: 3
  })
  totalPages: number;
}

export class ProductStatsResponse {
  @ApiProperty({
    description: 'Общее количество товаров',
    example: 25
  })
  totalProducts: number;

  @ApiProperty({
    description: 'Количество активных товаров',
    example: 20
  })
  activeProducts: number;

  @ApiProperty({
    description: 'Количество неактивных товаров',
    example: 5
  })
  inactiveProducts: number;

  @ApiProperty({
    description: 'Общая стоимость товаров на складе в копейках',
    example: 5000000
  })
  totalValue: number;

  @ApiProperty({
    description: 'Товары с низким остатком (меньше 5 штук)',
    example: 3
  })
  lowStockProducts: number;
}
