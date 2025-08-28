import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsUUID } from 'class-validator';

export class CreateArticleDto {
  @ApiProperty({
    description: 'Title of the article',
    example: 'My First Blog Post',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Content of the article (HTML)',
    example: '<h2>Introduction</h2><p>This is my first blog post...</p>',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: 'Short excerpt of the article',
    example: 'This is a brief summary of the article',
    required: false,
  })
  @IsString()
  @IsOptional()
  excerpt?: string;

  @ApiProperty({
    description: 'URL of the cover image',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  coverImage?: string;

  @ApiProperty({
    description: 'ID of the category',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty({
    description: 'Whether to publish the article immediately',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  // SEO fields
  @ApiProperty({
    description: 'Meta title for SEO',
    example: 'My First Blog Post - SEO Title',
    required: false,
  })
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @ApiProperty({
    description: 'Meta description for SEO',
    example: 'This is a meta description for SEO purposes',
    required: false,
  })
  @IsString()
  @IsOptional()
  metaDescription?: string;

  @ApiProperty({
    description: 'Meta keywords for SEO',
    example: 'blog, technology, tutorial',
    required: false,
  })
  @IsString()
  @IsOptional()
  metaKeywords?: string;

  @ApiProperty({
    description: 'Whether the article should be indexed by search engines',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isIndexable?: boolean;
}
