import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePageDto } from '../dto/create-page.dto';
import {
  UpdatePageDto,
  UpdatePageSEOSettingsDto,
} from '../dto/update-page.dto';
import { Prisma } from '@prisma/client';

export interface PageFilters {
  search?: string;
  isActive?: boolean;
  pageType?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

@Injectable()
export class PagesRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePageDto) {
    const pageData: Prisma.PageCreateInput = {
      name: data.name,
      path: data.path,
      title: data.title,
      description: data.description,
      pageType: data.pageType as any,
      isActive: data.isActive ?? true,
      metaTitle: data.metaTitle || '',
      metaDescription: data.metaDescription || '',
      urlSlug: data.urlSlug || data.path,
      altTags: data.altTags || {},
      isIndexable: data.isIndexable ?? true,
    };

    return this.prisma.page.create({
      data: pageData,
    });
  }

  async findAll(filters: PageFilters = {}) {
    const {
      search,
      isActive,
      pageType,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = filters;

    const where: Prisma.PageWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { path: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (typeof isActive === 'boolean') {
      where.isActive = isActive;
    }

    if (pageType && pageType !== 'all') {
      where.pageType = pageType as any;
    }

    const orderBy: Prisma.PageOrderByWithRelationInput = {};
    orderBy[sortBy] = sortOrder;

    const [pages, total] = await Promise.all([
      this.prisma.page.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.page.count({ where }),
    ]);

    return {
      pages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    return this.prisma.page.findUnique({
      where: { id },
    });
  }

  async findByPath(path: string) {
    return this.prisma.page.findUnique({
      where: { path },
    });
  }

  async findByPathOrType(path?: string, pageType?: string) {
    let page = null;

    // Если указан путь, ищем по пути ИЛИ по urlSlug
    if (path) {
      page = await this.prisma.page.findFirst({
        where: {
          OR: [{ path }, { urlSlug: path }],
        },
      });
    }

    // Если не найдено по пути (или путь не указан), ищем по типу
    if (!page && pageType) {
      page = await this.prisma.page.findFirst({
        where: { pageType: pageType as any },
      });
    }

    return page;
  }

  async update(id: string, data: UpdatePageDto) {
    const updateData: Prisma.PageUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.metaTitle !== undefined) updateData.metaTitle = data.metaTitle;
    if (data.metaDescription !== undefined)
      updateData.metaDescription = data.metaDescription;
    if (data.urlSlug !== undefined) updateData.urlSlug = data.urlSlug;
    if (data.altTags !== undefined) updateData.altTags = data.altTags;
    if (data.isIndexable !== undefined)
      updateData.isIndexable = data.isIndexable;

    return this.prisma.page.update({
      where: { id },
      data: updateData,
    });
  }

  async updateSEOSettings(id: string, seoSettings: UpdatePageSEOSettingsDto) {
    const updateData: Prisma.PageUpdateInput = {};

    if (seoSettings.metaTitle !== undefined)
      updateData.metaTitle = seoSettings.metaTitle;
    if (seoSettings.metaDescription !== undefined)
      updateData.metaDescription = seoSettings.metaDescription;
    if (seoSettings.urlSlug !== undefined)
      updateData.urlSlug = seoSettings.urlSlug;
    if (seoSettings.altTags !== undefined)
      updateData.altTags = seoSettings.altTags;
    if (seoSettings.isIndexable !== undefined)
      updateData.isIndexable = seoSettings.isIndexable;

    return this.prisma.page.update({
      where: { id },
      data: updateData,
    });
  }

  async delete(id: string) {
    return this.prisma.page.delete({
      where: { id },
    });
  }

  async getSystemPages() {
    // Системные страницы, которые должны существовать
    const systemPages = [
      {
        name: 'Главная страница',
        path: '/',
        pageType: 'MAIN',
        title: 'Потолкуем - Настольные игры для развития речи',
      },
      {
        name: 'О нас',
        path: '/about',
        pageType: 'ABOUT',
        title: 'О проекте Потолкуем',
      },
      {
        name: 'Блог',
        path: '/blog',
        pageType: 'BLOG',
        title: 'Блог Потолкуем',
      },
      {
        name: 'Журнал',
        path: '/journal',
        pageType: 'JOURNAL',
        title: 'Журнал “Потолкуем?”',
      },
      {
        name: 'Для бизнеса',
        path: '/business',
        pageType: 'BUSINESS',
        title: 'Потолкуем для бизнеса',
      },
      {
        name: 'Контакты',
        path: '/contacts',
        pageType: 'CONTACTS',
        title: 'Контакты Потолкуем',
      },
      {
        name: 'Толковариум',
        path: '/tolkovarium',
        pageType: 'TOLKOVARIUM',
        title: 'Толковариум - поиск фраз',
      },
      {
        name: 'Вселенная игр',
        path: '/universe',
        pageType: 'UNIVERSE',
        title: 'Вселенная игр Потолкуем',
      },
      { name: 'Мультик', path: '/mult', pageType: 'MULT', title: 'Мультик' },
      {
        name: 'Играть музыку',
        path: '/play-music',
        pageType: 'PLAYMUSIC',
        title: 'Играть музыку',
      },
      {
        name: 'Муызка - Кинематограф',
        path: '/cinema-play',
        pageType: 'CINEMAPLAY',
        title: 'Муызка - Кинематограф',
      },
      {
        name: 'Классика 2.0',
        path: '/klassika-pravila',
        pageType: 'KLASSIKA_PRAVILA',
        title: 'Классика 2.0',
      },
      {
        name: 'Гастрономия - Правила',
        path: '/gastronomiya-pravila',
        pageType: 'GASTRONOMIYA_PRAVILA',
        title: 'Гастрономия - Правила',
      },
      {
        name: 'Живопись - Правила',
        path: '/jivopis-pravila ',
        pageType: 'JIVOPIS_PRAVILA',
        title: 'Живопись - Правила',
      },
      {
        name: 'Музыка - Правила',
        path: '/music-pravila',
        pageType: 'MUSIC_PRAVILA',
        title: 'Музыка - Правила',
      },
      {
        name: 'Анкета для стойки',
        path: '/form',
        pageType: 'FORM',
        title: 'Анкета',
      },
      {
        name: 'Анкета для ведущих',
        path: '/hosts-form',
        pageType: 'HOSTS_FORM',
        title: 'Анкета для ведущих',
      },
      {
        name: 'Карта',
        path: '/map',
        pageType: 'MAP',
        title: 'Карта знакомства с “Потолкуем?”',
      },
      {
        name: 'Интерактивный киоск',
        path: '/kiosk',
        pageType: 'KIOSK',
        title: 'Интерактивный киоск',
      },
      {
        name: 'Бизнес-ателье',
        path: '/studio',
        pageType: 'STUDIO',
        title: 'Бизнес-ателье',
      },
      {
        name: 'Ментальный инжиниринг',
        path: '/mental',
        pageType: 'MENTAL',
        title: 'Ментальный инжиниринг',
      },
      {
        name: 'Все игры Вселенной «Потолкуем?»',
        path: '/games',
        pageType: 'GAMES',
        title: 'Все игры Вселенной «Потолкуем?»',
      },
      {
        name: 'СМИ',
        path: '/media',
        pageType: 'MEDIA',
        title: 'СМИ о нас — «Потолкуем?» в публикациях, журналах и наградах',
      },
      {
        name: 'А что, если интеллект — это суперсила?',
        path: '/mircosmos',
        pageType: 'MIRCOSMOS',
        title: 'А что, если интеллект — это суперсила?',
      },
      {
        name: 'Потолкуем? Классика: первая серия и настольная игра',
        path: '/mir',
        pageType: 'MIR',
        title: 'Потолкуем? Классика: первая серия и настольная игра',
      },
      {
        name: 'Потолкуем? История: карточки с персонажами и описаниями',
        path: '/istoriya-game',
        pageType: 'ISTORIYAGAME',
        title: 'Потолкуем? История: карточки с персонажами и описаниями',
      },
      {
        name: 'Потолкуем? История: карточки с описаниями и итогами',
        path: '/istoriya-events',
        pageType: 'ISTORIYAEVENTS',
        title: 'Потолкуем? История: карточки с описаниями и итогами',
      },
      {
        name: 'Потолкуем? История: викторина',
        path: '/istoriya-quiz',
        pageType: 'ISTORIYAQUIZ',
        title: 'Потолкуем? История: викторина',
      },
    ];

    // Проверяем какие страницы уже существуют
    const existingPages = await this.prisma.page.findMany({
      where: {
        path: {
          in: systemPages.map((p) => p.path),
        },
      },
    });

    const existingPaths = existingPages.map((p) => p.path);

    // Создаем недостающие системные страницы
    const pagesToCreate = systemPages.filter(
      (p) => !existingPaths.includes(p.path),
    );

    if (pagesToCreate.length > 0) {
      await this.prisma.page.createMany({
        data: pagesToCreate.map((page) => ({
          name: page.name,
          path: page.path,
          pageType: page.pageType as any,
          title: page.title,
          metaTitle: page.title,
          metaDescription: `${page.title} - ${page.name}`,
          urlSlug: page.path,
          altTags: {},
          isIndexable: true,
          isActive: true,
        })),
      });
    }

    return this.prisma.page.findMany({
      where: {
        path: {
          in: systemPages.map((p) => p.path),
        },
      },
      orderBy: {
        path: 'asc',
      },
    });
  }
}
