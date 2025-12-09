// Типы для Толковариума
import { GameCategory } from '@prisma/client';
import { IsString, IsEnum, IsInt, IsBoolean, IsOptional, IsArray } from 'class-validator';

export { GameCategory };

export interface Game {
  id: number;
  name: string;
  slug: string;
  description?: string;
  category: GameCategory;
  order: number;
  isActive: boolean;
  baseImage?: string;
  accentImage?: string;
  additionalImages: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Phrase {
  id: number;
  gameId: number;
  phrase: string;
  definition: string;
  example?: string; // Пример использования фразы
  image?: string; // Ссылка на картинку (может быть "game:base", "game:accent", "game:additional:0" или URL)
  imageUrl?: string; // Резолвенная ссылка на картинку (только для чтения)
  externalId?: number;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  game?: Game;
}

// DTOs
export class CreateGameDto {
  @IsString()
  name: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(GameCategory)
  category: GameCategory;

  @IsInt()
  order: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  baseImage?: string;

  @IsOptional()
  @IsString()
  accentImage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  additionalImages?: string[];
}

export class UpdateGameDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(GameCategory)
  category?: GameCategory;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  baseImage?: string;

  @IsOptional()
  @IsString()
  accentImage?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  additionalImages?: string[];
}

export class CreatePhraseDto {
  @IsInt()
  gameId: number;

  @IsString()
  phrase: string;

  @IsString()
  definition: string;

  @IsOptional()
  @IsString()
  example?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsInt()
  externalId?: number;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePhraseDto {
  @IsOptional()
  @IsInt()
  gameId?: number;

  @IsOptional()
  @IsString()
  phrase?: string;

  @IsOptional()
  @IsString()
  definition?: string;

  @IsOptional()
  @IsString()
  example?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsInt()
  externalId?: number;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class GetPhrasesDto {
  @IsOptional()
  @IsInt()
  gameId?: number;

  @IsOptional()
  @IsString()
  gameSlug?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// Response types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GameWithPhrasesCount extends Game {
  phrasesCount: number;
}

