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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { UpdateBlogPostDto, PublishBlogPostDto, ChangeBlogStatusDto } from './dto/update-blog-post.dto';
import { BlogPostFilters } from './repositories/blog-posts.repository';
import { BlogPostResponse, PaginatedBlogPostsResponse, BlogStatsResponse } from './responses/blog-post.response';

@ApiTags('Blog (Блог)')
@Controller('admin/blog')
export class BlogController {
  constructor(
    private readonly blogService: BlogService,
    private readonly prisma: PrismaService
  ) {}

  @Post()
  @ApiOperation({ 
    summary: 'Создать статью блога',
    description: 'Создает новую статью блога с секциями, SEO настройками и возможностью модерации. Автоматически генерирует URL ЧПУ из заголовка если не указан.'
  })
  @ApiBody({
    type: CreateBlogPostDto,
    description: 'Данные для создания статьи блога',
    examples: {
      russianLanguage: {
        summary: 'Статья о русском языке',
        value: {
          title: 'Быть умным — модно. Почему русский язык — это роскошь, которую мы теряем',
          slug: 'russian-language-luxury',
          excerpt: 'О том, как обедняется современная речь и что с этим делать',
          content: 'Когда вы в последний раз слышали, как человек использует слово «некстати»?...',
          sections: [
            {
              id: 'section-1',
              title: 'Язык = мышление',
              content: 'Мы думаем словами. Мы чувствуем словами...',
              order: 1
            },
            {
              id: 'section-2', 
              title: 'Русский язык — это богатство, а не барьер',
              content: 'Проблема в том, что всё чаще язык воспринимается как нечто устаревшее...',
              imageUrl: '/images/russian-language.jpg',
              imageAlt: 'Иллюстрация о богатстве русского языка',
              order: 2
            }
          ],
          metaTitle: 'Русский язык - роскошь современности | Потолкуем Блог',
          metaDescription: 'Почему русский язык становится роскошью и как сохранить его богатство в современном мире',
          seoKeywords: 'русский язык, речь, развитие, культура речи',
          status: 'DRAFT',
          coverImage: '/images/blog-covers/russian-language.jpg',
          readTime: 8
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Статья блога успешно создана',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 409, description: 'Статья с таким URL уже существует' })
  async create(@Body() createBlogPostDto: CreateBlogPostDto) {
    // TODO: Получать authorId из JWT токена
    // Пока используем первого пользователя из seed данных
    const authorId = await this.getDefaultAuthor();
    return this.blogService.create(createBlogPostDto, authorId);
  }

  private async getDefaultAuthor(): Promise<string> {
    // Получаем первого админа из БД
    const admin = await this.prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });
    return admin?.id || 'admin-not-found';
  }

  @Get()
  @ApiOperation({ 
    summary: 'Получить список статей блога',
    description: 'Возвращает список всех статей блога с фильтрацией по статусу, автору, дате и поиском. Поддерживает пагинацию и сортировку. Используется в админке для модерации.'
  })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по заголовку, содержимому, описанию или URL', example: 'русский язык' })
  @ApiQuery({ name: 'status', required: false, description: 'Фильтр по статусу публикации', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'MODERATION', 'all'], example: 'PUBLISHED' })
  @ApiQuery({ name: 'authorId', required: false, description: 'Фильтр по автору статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'Дата начала периода (ISO)', example: '2024-01-01T00:00:00.000Z' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'Дата окончания периода (ISO)', example: '2024-12-31T23:59:59.999Z' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы', example: 1, type: 'integer' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество элементов на странице', example: 10, type: 'integer' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Поле для сортировки', enum: ['createdAt', 'publishedAt', 'views', 'likes', 'title'], example: 'createdAt' })
  @ApiQuery({ name: 'sortOrder', required: false, description: 'Порядок сортировки', enum: ['asc', 'desc'], example: 'desc' })
  @ApiResponse({ 
    status: 200, 
    description: 'Список статей блога получен успешно',
    type: PaginatedBlogPostsResponse,
    example: {
      data: [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          title: 'Быть умным — модно. Почему русский язык — это роскошь',
          slug: 'russian-language-luxury',
          excerpt: 'О том, как обедняется современная речь',
          content: 'Когда вы в последний раз слышали...',
          sections: [
            { id: 'section-1', title: 'Язык = мышление', content: 'Мы думаем словами...', order: 1 }
          ],
          metaTitle: 'Русский язык - роскошь современности',
          status: 'PUBLISHED',
          isPublished: true,
          publishedAt: '2024-01-20T10:30:00.000Z',
          views: 1250,
          likes: 45,
          readTime: 8,
          author: { id: 'author-id', name: 'Автор', email: 'author@potolkuem.ru' },
          createdAt: '2024-01-15T10:30:00.000Z',
          updatedAt: '2024-01-20T10:30:00.000Z'
        }
      ],
      pagination: { page: 1, limit: 10, total: 15, totalPages: 2 }
    }
  })
  findAll(
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('authorId') authorId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    const filters: BlogPostFilters = {
      search,
      status,
      authorId,
      dateFrom,
      dateTo,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
      sortBy: sortBy || 'createdAt',
      sortOrder: sortOrder || 'desc',
    };

    return this.blogService.findAll(filters);
  }

  @Get('stats')
  @ApiOperation({ 
    summary: 'Получить статистику блога',
    description: 'Возвращает общую статистику по статьям блога: количество статей по статусам, общие просмотры, лайки, среднее время чтения.'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Статистика блога получена успешно',
    type: BlogStatsResponse,
    example: {
      totalPosts: 25,
      publishedPosts: 18,
      draftPosts: 5,
      moderationPosts: 2,
      archivedPosts: 0,
      totalViews: 45680,
      totalLikes: 1250,
      avgReadTime: 7
    }
  })
  getStats() {
    return this.blogService.getStats();
  }

  @Get('slug/:slug')
  @ApiOperation({ 
    summary: 'Получить статью блога по URL ЧПУ',
    description: 'Возвращает статью блога по её URL ЧПУ. Автоматически увеличивает счетчик просмотров. Используется на фронтенде для отображения статей.'
  })
  @ApiParam({ name: 'slug', description: 'URL ЧПУ статьи', example: 'russian-language-luxury' })
  @ApiResponse({ 
    status: 200, 
    description: 'Статья найдена успешно',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  findBySlug(@Param('slug') slug: string) {
    return this.blogService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Получить статью блога по ID',
    description: 'Возвращает подробную информацию о статье блога по ID. Не увеличивает счетчик просмотров. Используется в админке для редактирования.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ 
    status: 200, 
    description: 'Статья найдена успешно',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ 
    summary: 'Обновить статью блога',
    description: 'Обновляет статью блога включая секции, контент, SEO настройки. Только автор может редактировать свою статью.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ 
    status: 200, 
    description: 'Статья успешно обновлена',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  @ApiResponse({ status: 403, description: 'Недостаточно прав для редактирования' })
  @ApiResponse({ status: 409, description: 'Статья с таким URL уже существует' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBlogPostDto: UpdateBlogPostDto,
  ) {
    // TODO: Получать userId из JWT токена
    const userId = await this.getDefaultAuthor();
    return this.blogService.update(id, updateBlogPostDto, userId);
  }

  @Patch(':id/status')
  @ApiOperation({ 
    summary: 'Изменить статус статьи',
    description: 'Изменяет статус статьи блога (черновик, модерация, опубликован, архив). Используется для модерации в админке.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiBody({
    type: ChangeBlogStatusDto,
    examples: {
      publish: {
        summary: 'Опубликовать статью',
        value: { status: 'PUBLISHED', comment: 'Статья готова к публикации' }
      },
      moderation: {
        summary: 'Отправить на модерацию',
        value: { status: 'MODERATION', comment: 'Нужна проверка контента' }
      },
      archive: {
        summary: 'Архивировать статью',
        value: { status: 'ARCHIVED', comment: 'Статья устарела' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Статус статьи успешно изменен',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changeStatusDto: ChangeBlogStatusDto,
  ) {
    return this.blogService.changeStatus(id, changeStatusDto);
  }

  @Post(':id/publish')
  @ApiOperation({ 
    summary: 'Опубликовать статью блога',
    description: 'Публикует статью блога с возможностью указания времени публикации. Автоматически меняет статус на PUBLISHED.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiBody({
    type: PublishBlogPostDto,
    required: false,
    examples: {
      immediate: {
        summary: 'Опубликовать сейчас',
        value: {}
      },
      scheduled: {
        summary: 'Запланированная публикация',
        value: { publishedAt: '2024-01-25T10:00:00.000Z' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Статья успешно опубликована',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  publish(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() publishDto: PublishBlogPostDto = {},
  ) {
    return this.blogService.publish(id, publishDto);
  }

  @Post(':id/unpublish')
  @ApiOperation({ 
    summary: 'Снять статью с публикации',
    description: 'Снимает статью с публикации, переводя её в статус черновика. Статья остается доступной в админке для редактирования.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ 
    status: 200, 
    description: 'Статья снята с публикации',
    type: BlogPostResponse
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  unpublish(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.unpublish(id);
  }

  @Post(':id/like')
  @ApiOperation({ 
    summary: 'Поставить лайк статье',
    description: 'Увеличивает счетчик лайков статьи блога. Используется на фронтенде для взаимодействия с читателями.'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ 
    status: 200, 
    description: 'Лайк успешно добавлен',
    example: { likes: 46 }
  })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  like(@Param('id', ParseUUIDPipe) id: string) {
    return this.blogService.like(id);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Удалить статью блога',
    description: 'Полностью удаляет статью блога из системы. Только автор может удалить свою статью. Внимание: операция необратима!'
  })
  @ApiParam({ name: 'id', description: 'UUID идентификатор статьи', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ status: 204, description: 'Статья успешно удалена' })
  @ApiResponse({ status: 404, description: 'Статья не найдена' })
  @ApiResponse({ status: 403, description: 'Недостаточно прав для удаления статьи' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    // TODO: Получать userId из JWT токена
    const userId = await this.getDefaultAuthor();
    return this.blogService.remove(id, userId);
  }
}
