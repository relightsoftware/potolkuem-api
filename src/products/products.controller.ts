import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ParseIntPipe,
  ParseBoolPipe,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto, UpdateProductStockDto, UpdateProductActiveStatusDto } from './dto/update-product.dto';
import { ProductFilters } from './repositories/products.repository';
import { ProductResponse, PaginatedProductsResponse, ProductStatsResponse } from './responses/product.response';
import { DifficultyLevel } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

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

@ApiTags('Products (Товары)')
@Controller('admin/products')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class AdminProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Создать товар',
    description: 'Создает новый товар в каталоге с автоматической генерацией URL ЧПУ из названия если не указан. Используется в админке для добавления новых товаров.'
  })
  @ApiBody({ 
    type: CreateProductDto,
    description: 'Данные для создания товара'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Товар успешно создан',
    type: ProductResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 409, description: 'Товар с таким URL уже существует' })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Получить список товаров',
    description: 'Возвращает список всех товаров с фильтрацией по названию, сложности, цене и активности. Поддерживает пагинацию и сортировку. Используется в админке для управления каталогом товаров.'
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
    name: 'isActive', 
    required: false, 
    description: 'Фильтр по активности товара',
    type: Boolean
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
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('difficulty') difficulty?: DifficultyLevel,
    @Query('isActive') isActive?: boolean,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('inStock') inStock?: boolean,
  ) {
    // Фильтруем захардкоженные продукты
    let filteredProducts = [...HARDCODED_PRODUCTS];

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

    // Фильтр по активности
    if (isActive !== undefined) {
      filteredProducts = filteredProducts.filter(product => product.isActive === isActive);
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

  @Get('stats')
  @ApiOperation({ 
    summary: 'Получить статистику товаров',
    description: 'Возвращает общую статистику по товарам: количество активных/неактивных, стоимость на складе, товары с низким остатком. Используется на дашборде админки.'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Статистика товаров',
    type: ProductStatsResponse
  })
  getStats() {
    const activeProducts = HARDCODED_PRODUCTS.filter(p => p.isActive).length;
    const inactiveProducts = HARDCODED_PRODUCTS.filter(p => !p.isActive).length;
    const totalValue = HARDCODED_PRODUCTS.reduce((sum, p) => sum + (p.price * p.stock), 0);
    const lowStockProducts = HARDCODED_PRODUCTS.filter(p => p.stock < 5).length;

    return {
      totalProducts: HARDCODED_PRODUCTS.length,
      activeProducts,
      inactiveProducts,
      totalValue,
      lowStockProducts,
    };
  }

  @Get('slug/:slug')
  @ApiOperation({ 
    summary: 'Получить товар по URL ЧПУ',
    description: 'Возвращает товар по его URL ЧПУ. Используется для публичного доступа к товарам на сайте.'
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
  findBySlug(@Param('slug') slug: string) {
    const product = HARDCODED_PRODUCTS.find(p => p.slug === slug);
    if (!product) {
      throw new NotFoundException('Товар не найден');
    }
    return product;
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Получить товар по ID',
    description: 'Возвращает подробную информацию о товаре по его уникальному ID. Используется в админке для редактирования товара.'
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
  findOne(@Param('id') id: string) {
    const product = HARDCODED_PRODUCTS.find(p => p.id === id);
    if (!product) {
      throw new NotFoundException('Товар не найден');
    }
    return product;
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Обновить товар',
    description: 'Обновляет информацию о товаре: название, описание, цену, изображение, правила и SEO настройки. Используется в админке для редактирования товаров.'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({ 
    type: UpdateProductDto,
    description: 'Данные для обновления товара'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Товар успешно обновлен',
    type: ProductResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  @ApiResponse({ status: 409, description: 'Товар с таким URL уже существует' })
  update(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() updateProductDto: UpdateProductDto
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @Patch(':id/stock')
  @ApiOperation({ 
    summary: 'Обновить остаток товара',
    description: 'Обновляет количество товара на складе. Используется в админке для управления складскими остатками.'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({ 
    type: UpdateProductStockDto,
    description: 'Новое количество на складе'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Остаток товара обновлен',
    type: ProductResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  updateStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStockDto: UpdateProductStockDto
  ) {
    return this.productsService.updateStock(id, updateStockDto.stock);
  }

  @Patch(':id/status')
  @ApiOperation({ 
    summary: 'Изменить статус активности товара',
    description: 'Активирует или деактивирует товар. Неактивные товары не отображаются на сайте. Используется в админке для управления видимостью товаров.'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({ 
    type: UpdateProductActiveStatusDto,
    description: 'Новый статус активности'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Статус товара изменен',
    type: ProductResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  updateActiveStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateProductActiveStatusDto
  ) {
    return this.productsService.updateActiveStatus(id, updateStatusDto.isActive);
  }

  @Get(':id/can-delete')
  @ApiOperation({ 
    summary: 'Проверить возможность удаления товара',
    description: 'Проверяет, можно ли удалить товар (не используется ли в заказах). Используется для предупреждения пользователя перед удалением.'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Результат проверки возможности удаления',
    schema: {
      type: 'object',
      properties: {
        canDelete: {
          type: 'boolean',
          description: 'Можно ли удалить товар',
          example: false
        },
        ordersCount: {
          type: 'number',
          description: 'Количество заказов с этим товаром',
          example: 3
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  checkCanDelete(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.checkCanDelete(id);
  }

  @Delete(':id')
  @Roles('ADMIN')  // Только администраторы могут удалять товары
  @ApiOperation({ 
    summary: 'Удалить товар',
    description: '⚠️ ТОЛЬКО ДЛЯ ADMIN. Безвозвратно удаляет товар из каталога. Внимание: если на товар есть заказы, удаление невозможно.'
  })
  @ApiParam({ 
    name: 'id', 
    description: 'Уникальный ID товара',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Товар успешно удален'
  })
  @ApiResponse({ status: 404, description: 'Товар не найден' })
  @ApiResponse({ status: 409, description: 'Невозможно удалить товар с активными заказами' })
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.delete(id);
  }
}
