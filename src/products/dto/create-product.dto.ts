import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, Min, Max, IsBoolean, IsArray, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class ProductRuleDto {
  @ApiProperty({
    description: 'Заголовок правила',
    example: 'Подготовка к игре'
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Описание правила',
    example: 'Разложите карты и жетоны согласно инструкции'
  })
  @IsString()
  description: string;
}

export class GameFeatureDto {
  @ApiProperty({
    description: 'Заголовок особенности',
    example: 'Развитие речи'
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Описание особенности',
    example: 'Игра способствует развитию устной речи и словарного запаса'
  })
  @IsString()
  description: string;
}

export class ContentImageDto {
  @ApiProperty({
    description: 'URL изображения',
    example: '/images/content-1.jpg'
  })
  @IsString()
  url: string;

  @ApiProperty({
    description: 'Позиция изображения (1-6)',
    example: 1,
    minimum: 1,
    maximum: 6
  })
  @IsInt()
  @Min(1)
  position: number;
}

export class CreateProductDto {
  @ApiProperty({
    description: 'Название товара',
    example: 'Московская промышленность'
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'URL ЧПУ товара (необязательно, генерируется автоматически)',
    example: 'moskovskaya-promyshlennost',
    required: false
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({
    description: 'Описание товара',
    example: 'Настольная игра «Потолкуем»',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Цена в копейках',
    example: 349900,
    minimum: 0
  })
  @IsInt()
  @Min(0)
  price: number;



  @ApiProperty({
    description: 'Количество на складе',
    example: 10,
    minimum: 0,
    default: 0
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({
    description: 'Уровень сложности (от 1 до 5 звезд)',
    example: 3,
    minimum: 1,
    maximum: 5,
    default: 3
  })
  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Сложность должна быть от 1 до 5' })
  @Max(5, { message: 'Сложность должна быть от 1 до 5' })
  difficulty?: number;

  @ApiProperty({
    description: 'Правила игры',
    type: [ProductRuleDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductRuleDto)
  rules?: ProductRuleDto[];

  @ApiProperty({
    description: 'Meta заголовок для SEO',
    example: 'Московская промышленность - настольная игра Потолкуем',
    required: false
  })
  @IsOptional()
  @IsString()
  metaTitle?: string;

  @ApiProperty({
    description: 'Meta описание для SEO',
    example: 'Увлекательная настольная игра о развитии промышленности Москвы',
    required: false
  })
  @IsOptional()
  @IsString()
  metaDescription?: string;

  @ApiProperty({
    description: 'SEO ключевые слова',
    example: 'настольная игра, потолкуем, москва, промышленность',
    required: false
  })
  @IsOptional()
  @IsString()
  seoKeywords?: string;

  @ApiProperty({
    description: 'Начальный цвет градиента (hex код)',
    example: '#108D66',
    required: false
  })
  @IsOptional()
  @IsString()
  colorStart?: string;

  @ApiProperty({
    description: 'Средний цвет градиента (hex код)',
    example: '#DAFFE2',
    required: false
  })
  @IsOptional()
  @IsString()
  colorMiddle?: string;

  @ApiProperty({
    description: 'Конечный цвет градиента (hex код)',
    example: '#A7D284',
    required: false
  })
  @IsOptional()
  @IsString()
  colorEnd?: string;

  @ApiProperty({
    description: 'URL изображения планеты',
    example: '/planets/planet-moscow.png',
    required: false
  })
  @IsOptional()
  @IsString()
  planetImage?: string;

  @ApiProperty({
    description: 'Заголовок истории игры',
    example: 'История создания',
    required: false
  })
  @IsOptional()
  @IsString()
  storyTitle?: string;

  @ApiProperty({
    description: 'Описание истории игры',
    example: 'Игра была создана на основе реальных событий...',
    required: false
  })
  @IsOptional()
  @IsString()
  storyDescription?: string;

  @ApiProperty({
    description: 'Ссылка на видео истории',
    example: 'https://youtube.com/watch?v=123',
    required: false
  })
  @IsOptional()
  @IsString()
  storyVideoUrl?: string;

  @ApiProperty({
    description: 'URL превью видео истории',
    example: '/images/video-preview.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  storyVideoPreview?: string;

  @ApiProperty({
    description: 'Заголовок видео блока',
    example: 'Видео о игре',
    required: false
  })
  @IsOptional()
  @IsString()
  videoTitle?: string;

  @ApiProperty({
    description: 'Ссылка на видео',
    example: 'https://youtube.com/watch?v=123',
    required: false
  })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiProperty({
    description: 'URL превью видео',
    example: '/images/video-preview.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  videoPreview?: string;

  @ApiProperty({
    description: 'Особенности игры (максимум 3)',
    type: [GameFeatureDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GameFeatureDto)
  gameFeatures?: GameFeatureDto[];

  @ApiProperty({
    description: 'URL изображения для особенностей',
    example: '/images/features.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  featuresImage?: string;

  @ApiProperty({
    description: 'Изображения содержания (максимум 6)',
    type: [ContentImageDto],
    required: false
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContentImageDto)
  contentImages?: ContentImageDto[];

  @ApiProperty({
    description: 'Материалы игры',
    example: 'Карты, жетоны, игровое поле',
    required: false
  })
  @IsOptional()
  @IsString()
  materials?: string;

  @ApiProperty({
    description: 'Лейбл блока материалов',
    example: 'Материалы',
    required: false
  })
  @IsOptional()
  @IsString()
  materialsLabel?: string;

  @ApiProperty({
    description: 'Фразы из игры',
    example: 'Потолкуем о важном',
    required: false
  })
  @IsOptional()
  @IsString()
  phrases?: string;

  @ApiProperty({
    description: 'Лейбл блока фраз',
    example: 'Фразы',
    required: false
  })
  @IsOptional()
  @IsString()
  phrasesLabel?: string;

  @ApiProperty({
    description: 'Персонажи игры',
    example: 'Мудрый наставник, любопытный ученик',
    required: false
  })
  @IsOptional()
  @IsString()
  characters?: string;

  @ApiProperty({
    description: 'Лейбл блока персонажей',
    example: 'Персонажи',
    required: false
  })
  @IsOptional()
  @IsString()
  charactersLabel?: string;

  @ApiProperty({
    description: 'Дополнительное содержание',
    example: 'Бонусные правила и варианты игры',
    required: false
  })
  @IsOptional()
  @IsString()
  additional?: string;

  @ApiProperty({
    description: 'Лейбл блока дополнительного содержания',
    example: 'Дополнительное содержание',
    required: false
  })
  @IsOptional()
  @IsString()
  additionalLabel?: string;

  @ApiProperty({
    description: 'URL лицевой картинки упаковки (обязательная)',
    example: '/images/packaging/face.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  packagingFaceImage?: string;

  @ApiProperty({
    description: 'URL 3D картинки упаковки (опциональная)',
    example: '/images/packaging/3d.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  packaging3dImage?: string;

  @ApiProperty({
    description: 'URL картинки обратной стороны упаковки (опциональная)',
    example: '/images/packaging/back.jpg',
    required: false
  })
  @IsOptional()
  @IsString()
  packagingBackImage?: string;

  @ApiProperty({
    description: 'Активен ли товар',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Длина коробки(см)',
    example: 10
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  length: number

  @ApiProperty({
    description: 'Ширина коробки(см)',
    example: 10
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  width: number

  @ApiProperty({
    description: 'Высота коробки(см)',
    example: 10
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  height: number

  @ApiProperty({
    description: 'Вес (г)',
    example: 1000
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  weight: number
}
