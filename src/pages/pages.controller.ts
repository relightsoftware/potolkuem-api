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
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto, UpdatePageSEOSettingsDto } from './dto/update-page.dto';
import { PageFilters } from './repositories/pages.repository';
import {
  PageResponse,
  PaginatedPagesResponse,
} from './responses/page.response';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Pages (Страницы)')
@Controller('admin/pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN') // Весь контроллер доступен только администраторам
  @ApiBearerAuth()
  @Post()
  @ApiOperation({
    summary: 'Создать новую страницу',
    description:
      '⚠️ ТОЛЬКО ДЛЯ ADMIN. Создает новую страницу сайта с SEO настройками. Используется для создания кастомных страниц помимо системных.',
  })
  @ApiBody({
    type: CreatePageDto,
    description: 'Данные для создания страницы',
    examples: {
      example1: {
        summary: 'Пример создания страницы блога',
        value: {
          name: 'Статья о русском языке',
          path: '/blog/russian-language',
          title: 'Красота русского языка',
          description: 'Статья о красоте и богатстве русского языка',
          pageType: 'BLOG',
          isActive: true,
          metaTitle: 'Красота русского языка | Потолкуем',
          metaDescription:
            'Узнайте о красоте и богатстве русского языка. Интересные факты и наблюдения от команды Потолкуем.',
          urlSlug: '/blog/russian-language',
          altTags: {
            '.hero-image': 'Изображение статьи о русском языке',
            '.article-gallery img': 'Иллюстрация к статье',
          },
          isIndexable: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Страница успешно создана',
    type: PageResponse,
    example: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Статья о русском языке',
      path: '/blog/russian-language',
      title: 'Красота русского языка',
      description: 'Статья о красоте и богатстве русского языка',
      pageType: 'BLOG',
      isActive: true,
      seoSettings: {
        metaTitle: 'Красота русского языка | Потолкуем',
        metaDescription: 'Узнайте о красоте и богатстве русского языка.',
        urlSlug: '/blog/russian-language',
        altTags: { '.hero-image': 'Изображение статьи о русском языке' },
        isIndexable: true,
      },
      createdAt: '2024-01-15T10:30:00.000Z',
      updatedAt: '2024-01-15T10:30:00.000Z',
    },
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({
    status: 409,
    description: 'Страница с таким путем уже существует',
  })
  create(@Body() createPageDto: CreatePageDto) {
    return this.pagesService.create(createPageDto);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN') // Весь контроллер доступен только администраторам
  @ApiBearerAuth()
  @Get()
  @ApiOperation({
    summary: 'Получить список страниц',
    description:
      'Возвращает список всех страниц сайта с возможностью фильтрации, поиска и пагинации. Используется в админке для управления страницами.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Поиск по названию, пути или заголовку страницы',
    example: 'главная',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Фильтр по статусу активности страницы',
    enum: ['true', 'false'],
    example: 'true',
  })
  @ApiQuery({
    name: 'pageType',
    required: false,
    description: 'Фильтр по типу страницы',
    enum: [
      'MAIN',
      'ABOUT',
      'BLOG',
      'JOURNAL',
      'BUSINESS',
      'CONTACTS',
      'TOLKOVARIUM',
      'UNIVERSE',
      'MULT',
    ],
    example: 'BLOG',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Номер страницы для пагинации',
    example: 1,
    type: 'integer',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Количество элементов на странице',
    example: 10,
    type: 'integer',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    description: 'Поле для сортировки',
    enum: ['name', 'createdAt', 'updatedAt'],
    example: 'createdAt',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    description: 'Порядок сортировки',
    enum: ['asc', 'desc'],
    example: 'desc',
  })
  @ApiResponse({
    status: 200,
    description: 'Список страниц получен успешно',
    type: PaginatedPagesResponse,
    example: {
      data: [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Главная страница',
          path: '/',
          title: 'Потолкуем - Настольные игры для развития речи',
          description: 'Основная страница сайта с играми',
          pageType: 'MAIN',
          isActive: true,
          seoSettings: {
            metaTitle: 'Потолкуем - Настольные игры для развития речи',
            metaDescription:
              'Уникальные настольные игры для развития речи и мышления',
            urlSlug: '/',
            altTags: { '.hero-image': 'Главное изображение игры Потолкуем' },
            isIndexable: true,
          },
          createdAt: '2024-01-15T10:30:00.000Z',
          updatedAt: '2024-01-15T10:30:00.000Z',
        },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 8,
        totalPages: 1,
      },
    },
  })
  findAll(
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
    @Query('pageType') pageType?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    const filters: PageFilters = {
      search,
      isActive:
        isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      pageType,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 10,
      sortBy: sortBy || 'createdAt',
      sortOrder: sortOrder || 'desc',
    };

    return this.pagesService.findAll(filters);
  }

  @Get('system')
  @ApiOperation({
    summary: 'Получить системные страницы',
    description:
      'Возвращает список всех системных страниц сайта. Системные страницы создаются автоматически на основе структуры фронтенда (главная, о нас, блог и т.д.). Используется для инициализации админки.',
  })
  @ApiResponse({
    status: 200,
    description: 'Список системных страниц получен успешно',
    type: [PageResponse],
    example: [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Главная страница',
        path: '/',
        title: 'Потолкуем - Настольные игры для развития речи',
        description: 'Основная страница сайта с играми',
        pageType: 'MAIN',
        isActive: true,
        seoSettings: {
          metaTitle: 'Потолкуем - Настольные игры для развития речи',
          metaDescription:
            'Уникальные настольные игры для развития речи и мышления',
          urlSlug: '/',
          altTags: {},
          isIndexable: true,
        },
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:30:00.000Z',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: 'О нас',
        path: '/about',
        title: 'О проекте Потолкуем',
        description: 'История создания игры и команды',
        pageType: 'ABOUT',
        isActive: true,
        seoSettings: {
          metaTitle: 'О проекте Потолкуем',
          metaDescription: 'О проекте Потолкуем - О нас',
          urlSlug: '/about',
          altTags: {},
          isIndexable: true,
        },
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:30:00.000Z',
      },
    ],
  })
  getSystemPages() {
    return this.pagesService.getSystemPages();
  }

  @Get('by-path')
  @ApiOperation({
    summary: 'Получить страницу по пути',
    description:
      'Возвращает страницу и её SEO настройки по URL пути. Используется для генерации metadata на фронтенде.',
  })
  @ApiQuery({
    name: 'path',
    description: 'URL путь страницы',
    example: '/',
    required: true,
  })
  @ApiQuery({
    name: 'pageType',
    description: 'Тип страницы как fallback',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Страница найдена успешно',
    type: PageResponse,
  })
  @ApiResponse({ status: 404, description: 'Страница не найдена' })
  findByPath(
    @Query('path') path?: string,
    @Query('pageType') pageType?: string,
  ) {
    if (!path && !pageType) {
      throw new NotFoundException('Не указан ни путь ни тип страницы');
    }

    return this.pagesService.findByPathOrType(path, pageType);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN') // Весь контроллер доступен только администраторам
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({
    summary: 'Получить страницу по ID',
    description:
      'Возвращает подробную информацию о странице и её SEO настройках. Используется в админке для редактирования конкретной страницы.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID идентификатор страницы',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Страница найдена успешно',
    type: PageResponse,
    example: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Главная страница',
      path: '/',
      title: 'Потолкуем - Настольные игры для развития речи',
      description: 'Основная страница сайта с играми',
      pageType: 'MAIN',
      isActive: true,
      seoSettings: {
        metaTitle:
          'Потолкуем - Настольные игры для развития речи | Официальный сайт',
        metaDescription:
          'Уникальные настольные игры для развития речи, мышления и креативности. Откройте мир красивой русской речи с играми Потолкуем.',
        urlSlug: '/',
        altTags: {
          '.hero-image': 'Главное изображение игры Потолкуем',
          '.game-cards img': 'Карточки игры',
          '.testimonials .avatar': 'Фото участника',
        },
        isIndexable: true,
      },
      createdAt: '2024-01-15T10:30:00.000Z',
      updatedAt: '2024-01-15T12:45:00.000Z',
    },
  })
  @ApiResponse({ status: 404, description: 'Страница не найдена' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.pagesService.findById(id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN') // Весь контроллер доступен только администраторам
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({
    summary: 'Обновить страницу',
    description:
      'Обновляет основную информацию о странице (название, заголовок, описание, статус активности и SEO настройки).',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID идентификатор страницы',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    type: UpdatePageDto,
    description: 'Данные для обновления страницы',
    examples: {
      example1: {
        summary: 'Обновление SEO настроек главной страницы',
        value: {
          title: 'Потолкуем - Игры для развития речи',
          metaTitle:
            'Потолкуем - Настольные игры для развития речи | Новое издание',
          metaDescription:
            'Обновленная коллекция настольных игр для развития речи, мышления и креативности.',
          isIndexable: true,
          altTags: {
            '.hero-image': 'Обновленное главное изображение игры Потолкуем',
            '.new-features img': 'Новые возможности игры',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Страница успешно обновлена',
    type: PageResponse,
  })
  @ApiResponse({ status: 404, description: 'Страница не найдена' })
  @ApiResponse({
    status: 409,
    description: 'Страница с таким путем уже существует (при изменении path)',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePageDto: UpdatePageDto,
  ) {
    return this.pagesService.update(id, updatePageDto);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN') // Весь контроллер доступен только администраторам
  @ApiBearerAuth()
  @Patch(':id/seo')
  @ApiOperation({
    summary: 'Обновить SEO настройки страницы',
    description:
      'Обновляет только SEO настройки конкретной страницы: meta title, meta description, URL-алиас, alt-теги изображений и индексацию. Основной эндпоинт для SEO редактора в админке.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID идентификатор страницы',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({
    description: 'SEO настройки для обновления',
    examples: {
      example1: {
        summary: 'Обновление SEO настроек страницы "О нас"',
        value: {
          seoSettings: {
            metaTitle: 'О проекте Потолкуем - История создания уникальных игр',
            metaDescription:
              'Узнайте историю создания настольных игр Потолкуем, познакомьтесь с командой и философией проекта.',
            urlSlug: '/about',
            altTags: {
              '.team-photo': 'Фотография команды разработчиков Потолкуем',
              '.history-timeline img': 'Этапы развития проекта',
              '.philosophy-icons': 'Иконки философии проекта',
            },
            isIndexable: true,
          },
        },
      },
      example2: {
        summary: 'Отключение индексации технической страницы',
        value: {
          seoSettings: {
            isIndexable: false,
            metaTitle: 'Техническая страница - Потолкуем',
            metaDescription: 'Служебная страница сайта',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'SEO настройки успешно обновлены',
    type: PageResponse,
    example: {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'О нас',
      path: '/about',
      title: 'О проекте Потолкуем',
      description: 'История создания игры и команды',
      pageType: 'ABOUT',
      isActive: true,
      seoSettings: {
        metaTitle: 'О проекте Потолкуем - История создания уникальных игр',
        metaDescription:
          'Узнайте историю создания настольных игр Потолкуем, познакомьтесь с командой и философией проекта.',
        urlSlug: '/about',
        altTags: {
          '.team-photo': 'Фотография команды разработчиков Потолкуем',
          '.history-timeline img': 'Этапы развития проекта',
        },
        isIndexable: true,
      },
      createdAt: '2024-01-15T10:30:00.000Z',
      updatedAt: '2024-01-15T14:20:00.000Z',
    },
  })
  @ApiResponse({ status: 404, description: 'Страница не найдена' })
  updateSEOSettings(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { seoSettings: UpdatePageSEOSettingsDto },
  ) {
    return this.pagesService.updateSEOSettings(id, body.seoSettings);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN') // Весь контроллер доступен только администраторам
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({
    summary: 'Удалить страницу',
    description:
      'Удаляет страницу из системы. Внимание: системные страницы (главная, о нас, контакты и т.д.) удалять не рекомендуется, так как они необходимы для работы сайта.',
  })
  @ApiParam({
    name: 'id',
    description: 'UUID идентификатор страницы',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({ status: 204, description: 'Страница успешно удалена' })
  @ApiResponse({ status: 404, description: 'Страница не найдена' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.pagesService.remove(id);
  }
}
