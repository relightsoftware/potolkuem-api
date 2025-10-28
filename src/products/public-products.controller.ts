import {
  Controller,
  Get,
  Query,
  Param,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { ProductFilters } from './repositories/products.repository';
import { ProductResponse, PaginatedProductsResponse } from './responses/product.response';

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
    description: 'Фильтр по уровню сложности (от 1 до 5)',
    type: Number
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
    @Query('difficulty') difficulty?: number,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('inStock') inStock?: boolean,
  ) {
    const filters: ProductFilters = {
      search,
      difficulty,
      isActive: true, // Только активные товары для публичного API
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
  async findBySlugPublic(@Param('slug') slug: string) {
    const product = await this.productsService.findBySlug(slug);
    
    // Проверяем, что товар активен для публичного доступа
    if (!product.isActive) {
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
  async findOnePublic(@Param('id') id: string) {
    const product = await this.productsService.findById(id);
    
    // Проверяем, что товар активен для публичного доступа
    if (!product.isActive) {
      throw new NotFoundException('Товар не найден');
    }
    
    return product;
  }
}
