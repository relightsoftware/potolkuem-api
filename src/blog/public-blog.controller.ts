import {
  Controller,
  Get,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { BlogPostFilters } from './repositories/blog-posts.repository';
import { BlogPostResponse, PaginatedBlogPostsResponse } from './responses/blog-post.response';

@ApiTags('Public Blog (Публичный блог)')
@Controller('blog')
export class PublicBlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить список опубликованных статей блога',
    description: 'Возвращает список всех опубликованных статей блога для фронтенда. Поддерживает пагинацию и поиск.'
  })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по заголовку или содержимому', example: 'русский язык' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы', example: 1, type: 'integer' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество статей на странице', example: 10, type: 'integer' })
  @ApiQuery({ name: 'tag', required: false, description: 'Фильтр по тегу игры', example: 'Классика' })
  @ApiResponse({
    status: 200,
    description: 'Список статей получен успешно',
    type: PaginatedBlogPostsResponse
  })
  findPublished(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('tag') tag?: string,
  ) {
    const filters: BlogPostFilters = {
      search,
      status: 'PUBLISHED',
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
      sortBy: 'publishedAt',
      sortOrder: 'desc',
      tag,
    };

    return this.blogService.findAll(filters);
  }

  @Get('slug/:slug')
  @ApiOperation({
    summary: 'Получить опубликованную статью блога по URL ЧПУ',
    description: 'Возвращает опубликованную статью блога по её URL ЧПУ. Автоматически увеличивает счетчик просмотров.'
  })
  @ApiParam({ name: 'slug', description: 'URL ЧПУ статьи', example: 'russian-language-today' })
  @ApiResponse({
    status: 200,
    description: 'Статья найдена успешно',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена или не опубликована' })
  findPublishedBySlug(@Param('slug') slug: string) {
    return this.blogService.findBySlug(slug, true); // true для увеличения просмотров
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить опубликованную статью блога по ID',
    description: 'Возвращает опубликованную статью блога по её ID. Не увеличивает счетчик просмотров.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({
    status: 200,
    description: 'Статья найдена успешно',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена или не опубликована' })
  findPublishedById(@Param('id') id: string) {
    return this.blogService.findById(id, true); // true для проверки публикации
  }
}
