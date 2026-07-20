import { ApiProperty } from '@nestjs/swagger';

export class BlogSectionResponse {
  @ApiProperty({ description: 'Уникальный ID секции' })
  id: string;

  @ApiProperty({ description: 'Заголовок секции' })
  title: string;

  @ApiProperty({ description: 'Содержимое секции' })
  content: string;

  @ApiProperty({ description: 'URL изображения для секции', required: false })
  imageUrl?: string;

  @ApiProperty({
    description: 'Alt-текст для изображения секции',
    required: false,
  })
  imageAlt?: string;

  @ApiProperty({ description: 'Порядок секции в статье' })
  order: number;
}

export class BlogAuthorResponse {
  @ApiProperty({ description: 'ID автора' })
  id: string;

  @ApiProperty({ description: 'Имя автора' })
  name: string;

  @ApiProperty({ description: 'Email автора' })
  email: string;
}

export class BlogPostResponse {
  @ApiProperty({ description: 'Уникальный ID статьи блога' })
  id: string;

  @ApiProperty({ description: 'Заголовок статьи' })
  title: string;

  @ApiProperty({ description: 'URL ЧПУ статьи' })
  slug: string;

  @ApiProperty({ description: 'Краткое описание', required: false })
  excerpt?: string;

  @ApiProperty({ description: 'Основное содержимое статьи' })
  content: string;

  @ApiProperty({
    description: 'Секции статьи с заголовками',
    type: [BlogSectionResponse],
  })
  sections: BlogSectionResponse[];

  @ApiProperty({
    description: 'Тип редактора статьи',
    enum: ['LEGACY', 'BUILDER'],
  })
  postType: string;

  @ApiProperty({
    description: 'Desktop-макет нового блочного редактора',
    example: { width: 1200, height: 1800, blocks: [] },
  })
  desktopLayout: Record<string, any>;

  @ApiProperty({
    description: 'Mobile-макет нового блочного редактора',
    example: { width: 390, height: 1200, blocks: [] },
  })
  mobileLayout: Record<string, any>;

  @ApiProperty({ description: 'SEO заголовок', required: false })
  metaTitle?: string;

  @ApiProperty({ description: 'SEO описание', required: false })
  metaDescription?: string;

  @ApiProperty({ description: 'Ключевые слова', required: false })
  seoKeywords?: string;

  @ApiProperty({ description: 'Alt-теги изображений' })
  altTags: Record<string, string>;

  @ApiProperty({
    description: 'Статус публикации',
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'MODERATION'],
  })
  status: string;

  @ApiProperty({ description: 'Опубликована ли статья' })
  isPublished: boolean;

  @ApiProperty({ description: 'Дата публикации', required: false })
  publishedAt?: string;

  @ApiProperty({ description: 'URL обложки', required: false })
  coverImage?: string;

  @ApiProperty({ description: 'Массив URL изображений', type: [String] })
  images: string[];

  @ApiProperty({ description: 'Теги игр статьи', type: [String] })
  tags: string[];

  @ApiProperty({ description: 'Количество просмотров' })
  views: number;

  @ApiProperty({ description: 'Количество лайков' })
  likes: number;

  @ApiProperty({ description: 'Время чтения в минутах' })
  readTime: number;

  @ApiProperty({
    description: 'Ссылки на социальные сети',
    required: false,
    example: {
      telegram: 'https://t.me/potolkuem',
      vk: 'https://vk.com/potolkuem',
      youtube: 'https://youtube.com/@potolkuem',
      yandexZen: 'https://dzen.ru/potolkuemgame',
      max: 'https://max.ru/potolkuemgame',
    },
  })
  socialLinks?: {
    telegram?: string;
    vk?: string;
    youtube?: string;
    yandexZen?: string;
    max?: string;
  };

  @ApiProperty({
    description: 'Информация об авторе',
    type: BlogAuthorResponse,
  })
  author: BlogAuthorResponse;

  @ApiProperty({ description: 'Дата создания' })
  createdAt: string;

  @ApiProperty({ description: 'Дата обновления' })
  updatedAt: string;
}

export class PaginatedBlogPostsResponse {
  @ApiProperty({ description: 'Массив статей блога', type: [BlogPostResponse] })
  data: BlogPostResponse[];

  @ApiProperty({
    description: 'Информация о пагинации',
    example: {
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    },
  })
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class BlogStatsResponse {
  @ApiProperty({ description: 'Общее количество статей блога' })
  totalPosts: number;

  @ApiProperty({ description: 'Количество опубликованных статей' })
  publishedPosts: number;

  @ApiProperty({ description: 'Количество черновиков' })
  draftPosts: number;

  @ApiProperty({ description: 'Статей на модерации' })
  moderationPosts: number;

  @ApiProperty({ description: 'Архивированных статей' })
  archivedPosts: number;

  @ApiProperty({ description: 'Общее количество просмотров' })
  totalViews: number;

  @ApiProperty({ description: 'Общее количество лайков' })
  totalLikes: number;

  @ApiProperty({ description: 'Среднее время чтения в минутах' })
  avgReadTime: number;
}
