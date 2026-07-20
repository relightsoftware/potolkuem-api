import {
  IsString,
  IsOptional,
  IsArray,
  IsBoolean,
  IsInt,
  IsIn,
  IsObject,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class BlogSectionDto {
  @ApiProperty({ description: 'Уникальный ID секции', example: 'section-1' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Заголовок секции', example: 'Язык = мышление' })
  @IsString()
  @MinLength(1, { message: 'Заголовок секции не может быть пустым' })
  title: string;

  @ApiProperty({
    description: 'Содержимое секции',
    example: 'Мы думаем словами. Мы чувствуем словами...',
  })
  @IsString()
  @MinLength(1, { message: 'Содержимое секции не может быть пустым' })
  content: string;

  @ApiProperty({
    description: 'URL изображения для секции',
    required: false,
    example: '/images/section-image.jpg',
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({
    description: 'Alt-текст для изображения секции',
    required: false,
    example: 'Иллюстрация к разделу о языке',
  })
  @IsOptional()
  @IsString()
  imageAlt?: string;

  @ApiProperty({ description: 'Порядок секции в статье', example: 1 })
  @IsInt()
  @Type(() => Number)
  order: number;
}

export class CreateBlogPostDto {
  @ApiProperty({
    description: 'Заголовок статьи блога',
    example:
      'Быть умным — модно. Почему русский язык — это роскошь, которую мы теряем',
    minLength: 5,
    maxLength: 200,
  })
  @IsString()
  @MinLength(5, { message: 'Заголовок должен содержать минимум 5 символов' })
  @MaxLength(200, { message: 'Заголовок должен быть не более 200 символов' })
  title: string;

  @ApiProperty({
    description: 'URL ЧПУ для публикации (уникальный)',
    required: false,
    example: 'russian-language-luxury',
    pattern: '^[a-z0-9-]+$',
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({
    description: 'Краткое описание статьи',
    required: false,
    example: 'О том, как обедняется современная речь и что с этим делать',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message: 'Краткое описание должно быть не более 500 символов',
  })
  excerpt?: string;

  @ApiProperty({
    description: 'Основное содержимое статьи в markdown или HTML',
    required: false,
    example:
      'Когда вы в последний раз слышали, как человек использует слово «некстати»?...',
  })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({
    description: 'Массив секций статьи с заголовками',
    required: false,
    type: [BlogSectionDto],
    example: [
      {
        id: 'section-1',
        title: 'Язык = мышление',
        content: 'Мы думаем словами. Мы чувствуем словами.',
        order: 1,
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @Type(() => BlogSectionDto)
  sections?: BlogSectionDto[];

  @ApiProperty({
    description:
      'Тип редактора статьи: старые секции или новый блочный редактор',
    enum: ['LEGACY', 'BUILDER'],
    example: 'LEGACY',
    required: false,
  })
  @IsOptional()
  @IsIn(['LEGACY', 'BUILDER'])
  postType?: 'LEGACY' | 'BUILDER';

  @ApiProperty({
    description: 'Desktop-макет нового блочного редактора',
    required: false,
    example: { width: 1200, height: 1800, blocks: [] },
  })
  @IsOptional()
  @IsObject()
  desktopLayout?: Record<string, any>;

  @ApiProperty({
    description: 'Mobile-макет нового блочного редактора',
    required: false,
    example: { width: 390, height: 1200, blocks: [] },
  })
  @IsOptional()
  @IsObject()
  mobileLayout?: Record<string, any>;

  @ApiProperty({
    description: 'SEO заголовок для поисковых систем',
    required: false,
    maxLength: 60,
  })
  @IsOptional()
  @IsString()
  @MaxLength(60, { message: 'Meta title должен быть не более 60 символов' })
  metaTitle?: string;

  @ApiProperty({
    description: 'SEO описание для поисковых систем',
    required: false,
    maxLength: 160,
  })
  @IsOptional()
  @IsString()
  @MaxLength(160, {
    message: 'Meta description должно быть не более 160 символов',
  })
  metaDescription?: string;

  @ApiProperty({
    description: 'Ключевые слова через запятую',
    required: false,
    example: 'русский язык, речь, развитие',
  })
  @IsOptional()
  @IsString()
  seoKeywords?: string;

  @ApiProperty({
    description: 'Alt-теги для изображений и настройки в JSON формате',
    required: false,
    example: {
      '.hero-image': 'Главное изображение статьи',
      imageStyle: 'WITH_PADDING',
    },
  })
  @IsOptional()
  @IsObject()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return {};
      }
    }
    return value || {};
  })
  altTags?: Record<string, any>;

  @ApiProperty({
    description: 'Статус публикации',
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'MODERATION'],
    example: 'DRAFT',
  })
  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED', 'MODERATION'])
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'MODERATION';

  @ApiProperty({
    description: 'URL обложки статьи',
    required: false,
    example: '/images/blog/cover.jpg',
  })
  @IsOptional()
  @IsString()
  coverImage?: string;

  @ApiProperty({
    description: 'Массив URL изображений статьи',
    required: false,
    example: ['/images/blog/img1.jpg', '/images/blog/img2.jpg'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({
    description: 'Теги игр, к которым относится статья',
    required: false,
    type: [String],
    example: ['Классика', 'Красноречие'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({
    description: 'Время чтения в минутах',
    required: false,
    example: 5,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  readTime?: number;

  @ApiProperty({
    description: 'Ссылки на социальные сети',
    required: false,
    example: {
      telegram: 'https://t.me/potolkuem',
      vk: 'https://vk.com/potolkuem',
      youtube: 'https://youtube.com/@potolkuem',
      yandexZen: 'https://zen.yandex.ru/potolkuem',
      max: 'https://max.ru/potolkuemgame',
    },
  })
  @IsOptional()
  @IsObject()
  socialLinks?: {
    telegram?: string;
    vk?: string;
    youtube?: string;
    yandexZen?: string;
    max?: string;
  };
}
