import {
  Controller,
  Get,
  Query,
  Param,
  ParseUUIDPipe,
  ParseIntPipe,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { ProductFilters } from './repositories/products.repository';
import { ProductResponse, PaginatedProductsResponse } from './responses/product.response';
import { DifficultyLevel } from '@prisma/client';

// Захардкоженные продукты
const HARDCODED_PRODUCTS = [
  {
    id: '1',
    name: 'Призвания',
    slug: 'prizvaniya',
    description: 'Игра о выборе жизненного пути',
    price: 299900,
    stock: 10,
    difficulty: 'MEDIUM' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/prizvaniya.jpg',
    packaging3dImage: '/images/products/prizvaniya-3d.jpg',
    packagingBackImage: '/images/products/prizvaniya-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    name: 'Классика',
    slug: 'klassika',
    description: 'Классическая настольная игра',
    price: 349900,
    stock: 8,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/klassika.jpg',
    packaging3dImage: '/images/products/klassika-3d.jpg',
    packagingBackImage: '/images/products/klassika-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '3',
    name: 'Архитектура',
    slug: 'arkhitektura',
    description: 'Игра о строительстве и архитектуре',
    price: 399900,
    stock: 5,
    difficulty: 'HARD' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/arkhitektura.jpg',
    packaging3dImage: '/images/products/arkhitektura-3d.jpg',
    packagingBackImage: '/images/products/arkhitektura-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '4',
    name: 'Дипломатия',
    slug: 'diplomatiya',
    description: 'Игра о международных отношениях',
    price: 329900,
    stock: 12,
    difficulty: 'MEDIUM' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/diplomatiya.jpg',
    packaging3dImage: '/images/products/diplomatiya-3d.jpg',
    packagingBackImage: '/images/products/diplomatiya-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '5',
    name: 'Кругозор',
    slug: 'krugozor',
    description: 'Игра для расширения кругозора',
    price: 279900,
    stock: 15,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/krugozor.jpg',
    packaging3dImage: '/images/products/krugozor-3d.jpg',
    packagingBackImage: '/images/products/krugozor-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '6',
    name: 'Япония',
    slug: 'yaponiya',
    description: 'Игра о культуре Японии',
    price: 359900,
    stock: 7,
    difficulty: 'MEDIUM' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/yaponiya.jpg',
    packaging3dImage: '/images/products/yaponiya-3d.jpg',
    packagingBackImage: '/images/products/yaponiya-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '7',
    name: 'Рекламная пауза',
    slug: 'reklamnaya-pauza',
    description: 'Игра о рекламе и маркетинге',
    price: 319900,
    stock: 9,
    difficulty: 'MEDIUM' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/reklamnaya-pauza.jpg',
    packaging3dImage: '/images/products/reklamnaya-pauza-3d.jpg',
    packagingBackImage: '/images/products/reklamnaya-pauza-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '8',
    name: 'Кино и литература',
    slug: 'kino-i-literatura',
    description: 'Игра о кино и литературе',
    price: 389900,
    stock: 6,
    difficulty: 'HARD' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/kino-i-literatura.jpg',
    packaging3dImage: '/images/products/kino-i-literatura-3d.jpg',
    packagingBackImage: '/images/products/kino-i-literatura-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '9',
    name: 'Московская промышленность',
    slug: 'moskovskaya-promyshlennost',
    description: 'Игра о промышленности Москвы',
    price: 409900,
    stock: 4,
    difficulty: 'HARD' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/moskovskaya-promyshlennost.jpg',
    packaging3dImage: '/images/products/moskovskaya-promyshlennost-3d.jpg',
    packagingBackImage: '/images/products/moskovskaya-promyshlennost-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '10',
    name: 'Красноречие',
    slug: 'krasnorechie',
    description: 'Игра о развитии ораторского мастерства',
    price: 339900,
    stock: 11,
    difficulty: 'MEDIUM' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/krasnorechie.jpg',
    packaging3dImage: '/images/products/krasnorechie-3d.jpg',
    packagingBackImage: '/images/products/krasnorechie-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '11',
    name: 'Урал',
    slug: 'ural',
    description: 'Диалект Урала',
    price: 199900,
    stock: 20,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/ural.jpg',
    packaging3dImage: '/images/products/ural-3d.jpg',
    packagingBackImage: '/images/products/ural-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '12',
    name: 'По-дальне-восточному',
    slug: 'po-dalne-vostochnomu',
    description: 'Дальневосточный диалект',
    price: 199900,
    stock: 18,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/dalniy-vostok.jpg',
    packaging3dImage: '/images/products/dalniy-vostok-3d.jpg',
    packagingBackImage: '/images/products/dalniy-vostok-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '13',
    name: 'По-сибирски',
    slug: 'po-sibirski',
    description: 'Сибирский диалект',
    price: 199900,
    stock: 22,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/sibir.jpg',
    packaging3dImage: '/images/products/sibir-3d.jpg',
    packagingBackImage: '/images/products/sibir-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '14',
    name: 'Поморье',
    slug: 'pomorye',
    description: 'Поморский диалект',
    price: 199900,
    stock: 15,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/pomorye.jpg',
    packaging3dImage: '/images/products/pomorye-3d.jpg',
    packagingBackImage: '/images/products/pomorye-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '15',
    name: 'Юг',
    slug: 'yug',
    description: 'Южный диалект',
    price: 199900,
    stock: 25,
    difficulty: 'EASY' as DifficultyLevel,
    isActive: true,
    packagingFaceImage: '/images/products/yug.jpg',
    packaging3dImage: '/images/products/yug-3d.jpg',
    packagingBackImage: '/images/products/yug-back.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

@ApiTags('Public Products (Публичные товары)')
@Controller('products')
export class PublicProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить список активных товаров',
    description: 'Возвращает список активных товаров для публичного доступа. Используется на сайте для отображения каталога товаров.'
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Номер страницы',
    example: 1,
    type: Number
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Количество товаров на странице (максимум 50)',
    example: 10,
    type: Number
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Поиск по названию, описанию или URL ЧПУ',
    example: 'Московская промышленность'
  })
  @ApiQuery({
    name: 'difficulty',
    required: false,
    description: 'Фильтр по уровню сложности',
    enum: DifficultyLevel
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    description: 'Минимальная цена в копейках',
    type: Number
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    description: 'Максимальная цена в копейках',
    type: Number
  })
  @ApiQuery({
    name: 'inStock',
    required: false,
    description: 'Только товары в наличии',
    type: Boolean
  })
  @ApiResponse({
    status: 200,
    description: 'Список товаров получен',
    type: PaginatedProductsResponse
  })
  findAllPublic(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('difficulty') difficulty?: DifficultyLevel,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('inStock') inStock?: boolean,
  ) {
    // Фильтруем только активные товары
    let filteredProducts = HARDCODED_PRODUCTS.filter(p => p.isActive);

    // Поиск по названию, описанию или slug
    if (search) {
      const searchLower = search.toLowerCase();
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        (product.description && product.description.toLowerCase().includes(searchLower)) ||
        product.slug.toLowerCase().includes(searchLower)
      );
    }

    // Фильтр по сложности
    if (difficulty) {
      filteredProducts = filteredProducts.filter(product => product.difficulty === difficulty);
    }

    // Фильтр по цене
    if (minPrice) {
      const minPriceNum = parseInt(minPrice);
      filteredProducts = filteredProducts.filter(product => product.price >= minPriceNum);
    }
    if (maxPrice) {
      const maxPriceNum = parseInt(maxPrice);
      filteredProducts = filteredProducts.filter(product => product.price <= maxPriceNum);
    }

    // Фильтр по наличию
    if (inStock) {
      filteredProducts = filteredProducts.filter(product => product.stock > 0);
    }

    // Пагинация
    const pageNum = parseInt(page.toString()) || 1;
    const limitNum = Math.min(parseInt(limit.toString()) || 10, 50);
    const skip = (pageNum - 1) * limitNum;
    const paginatedProducts = filteredProducts.slice(skip, skip + limitNum);

    return {
      data: paginatedProducts,
      total: filteredProducts.length,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(filteredProducts.length / limitNum),
    };
  }

  @Get('slug/:slug')
  @ApiOperation({
    summary: 'Получить товар по URL ЧПУ',
    description: 'Возвращает подробную информацию о товаре по его URL ЧПУ для публичного доступа.'
  })
  @ApiParam({
    name: 'slug',
    description: 'URL ЧПУ товара',
    example: 'moskovskaya-promyshlennost'
  })
  @ApiResponse({
    status: 200,
    description: 'Товар найден',
    type: ProductResponse
  })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  findBySlugPublic(@Param('slug') slug: string) {
    const product = HARDCODED_PRODUCTS.find(p => p.slug === slug && p.isActive);
    if (!product) {
      throw new NotFoundException('Товар не найден');
    }
    return product;
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить товар по ID',
    description: 'Возвращает подробную информацию о товаре по его уникальному ID для публичного доступа.'
  })
  @ApiParam({
    name: 'id',
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: 200,
    description: 'Товар найден',
    type: ProductResponse
  })
  @ApiResponse({ status: 400, description: 'Неверный формат ID' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  findOnePublic(@Param('id') id: string) {
    const product = HARDCODED_PRODUCTS.find(p => p.id === id && p.isActive);
    if (!product) {
      throw new NotFoundException('Товар не найден');
    }
    return product;
  }
}
