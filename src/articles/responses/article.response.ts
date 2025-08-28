import { ApiProperty } from '@nestjs/swagger';

export class AuthorResponse {
  @ApiProperty({
    description: 'ID of the author',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the author',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'Email of the author',
    example: 'john@example.com',
  })
  email: string;
}

export class CategoryResponse {
  @ApiProperty({
    description: 'ID of the category',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the category',
    example: 'Technology',
  })
  name: string;

  @ApiProperty({
    description: 'Slug of the category',
    example: 'technology',
  })
  slug: string;
}

export class ArticleResponse {
  @ApiProperty({
    description: 'ID of the article',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Title of the article',
    example: 'My First Blog Post',
  })
  title: string;

  @ApiProperty({
    description: 'Slug of the article',
    example: 'my-first-blog-post',
  })
  slug: string;

  @ApiProperty({
    description: 'Content of the article',
    example: '<h2>Introduction</h2><p>This is my first blog post...</p>',
  })
  content: string;

  @ApiProperty({
    description: 'Excerpt of the article',
    example: 'This is a brief summary...',
    required: false,
  })
  excerpt?: string;

  @ApiProperty({
    description: 'Cover image URL',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  coverImage?: string;

  @ApiProperty({
    description: 'Publication status',
    example: 'PUBLISHED',
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
  })
  status: string;

  @ApiProperty({
    description: 'Whether the article is published',
    example: true,
  })
  isPublished: boolean;

  @ApiProperty({
    description: 'Publication date',
    example: '2024-12-01T12:00:00Z',
    required: false,
  })
  publishedAt?: Date;

  @ApiProperty({
    description: 'Author information',
    type: AuthorResponse,
  })
  author: AuthorResponse;

  @ApiProperty({
    description: 'Category information',
    type: CategoryResponse,
  })
  category: CategoryResponse;

  @ApiProperty({
    description: 'Meta title for SEO',
    example: 'My First Blog Post - SEO Title',
    required: false,
  })
  metaTitle?: string;

  @ApiProperty({
    description: 'Meta description for SEO',
    example: 'This is a meta description...',
    required: false,
  })
  metaDescription?: string;

  @ApiProperty({
    description: 'Whether the article is indexable',
    example: true,
  })
  isIndexable: boolean;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-12-01T12:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2024-12-01T12:00:00Z',
  })
  updatedAt: Date;
}

export class ArticleListResponse {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'List of articles',
    type: [ArticleResponse],
  })
  articles: ArticleResponse[];
}

export class SingleArticleResponse {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Article details',
    type: ArticleResponse,
  })
  article: ArticleResponse;
}
