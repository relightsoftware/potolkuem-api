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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto, UpdateProductStockDto, UpdateProductActiveStatusDto } from './dto/update-product.dto';
import { ProductFilters } from './repositories/products.repository';
import { ProductResponse, PaginatedProductsResponse, ProductStatsResponse } from './responses/product.response';
import { DifficultyLevel } from '@prisma/client';

@ApiTags('Products (Товары)')
@Controller('admin/products')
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
    const filters: ProductFilters = {
      search,
      difficulty,
      isActive,
      minPrice: minPrice ? parseInt(minPrice) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice) : undefined,
      inStock,
    };

    return this.productsService.findMany(
      parseInt(page.toString()) || 1, 
      Math.min(parseInt(limit.toString()) || 10, 50), 
      filters
    );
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
    return this.productsService.getStats();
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
    return this.productsService.findBySlug(slug);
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
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findById(id);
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
  @ApiOperation({ 
    summary: 'Удалить товар',
    description: 'Безвозвратно удаляет товар из каталога. Внимание: если на товар есть заказы, удаление невозможно.'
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
