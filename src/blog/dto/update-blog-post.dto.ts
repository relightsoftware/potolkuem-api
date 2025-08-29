import { PartialType } from '@nestjs/mapped-types';
import { CreateBlogPostDto } from './create-blog-post.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsIn } from 'class-validator';

export class UpdateBlogPostDto extends PartialType(CreateBlogPostDto) {}

export class PublishBlogPostDto {
  @ApiProperty({ 
    description: 'Дата публикации в ISO формате', 
    required: false,
    example: '2024-01-20T10:30:00.000Z'
  })
  @IsOptional()
  publishedAt?: string;
}

export class ChangeBlogStatusDto {
  @ApiProperty({ 
    description: 'Новый статус статьи блога', 
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'MODERATION'],
    example: 'PUBLISHED'
  })
  @IsIn(['DRAFT', 'PUBLISHED', 'ARCHIVED', 'MODERATION'])
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'MODERATION';

  @ApiProperty({ 
    description: 'Комментарий к смене статуса (для модерации)', 
    required: false,
    example: 'Статья готова к публикации'
  })
  @IsOptional()
  comment?: string;
}
