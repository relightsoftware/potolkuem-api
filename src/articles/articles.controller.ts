import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import {
  ArticleListResponse,
  SingleArticleResponse,
} from './responses/article.response';

@ApiTags('Articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get all articles',
    description: 'Returns a list of all articles with their details',
  })
  @ApiResponse({
    status: 200,
    description: 'Articles retrieved successfully',
    type: ArticleListResponse,
  })
  async findAll() {
    const articles = await this.articlesService.findAll();
    return {
      success: true,
      articles,
    };
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get article by ID',
    description: 'Returns a specific article by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the article',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Article retrieved successfully',
    type: SingleArticleResponse,
  })
  @ApiNotFoundResponse({
    description: 'Article not found',
  })
  async findOne(@Param('id') id: string) {
    const article = await this.articlesService.findOne(id);
    return {
      success: true,
      article,
    };
  }

  @Get('slug/:slug')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get article by slug',
    description: 'Returns a specific article by its slug',
  })
  @ApiParam({
    name: 'slug',
    description: 'Slug of the article',
    example: 'my-first-blog-post',
  })
  @ApiResponse({
    status: 200,
    description: 'Article retrieved successfully',
    type: SingleArticleResponse,
  })
  @ApiNotFoundResponse({
    description: 'Article not found',
  })
  async findBySlug(@Param('slug') slug: string) {
    const article = await this.articlesService.findBySlug(slug);
    return {
      success: true,
      article,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create new article',
    description: 'Creates a new article. Note: This is a simplified version without authentication',
  })
  @ApiResponse({
    status: 201,
    description: 'Article created successfully',
    type: SingleArticleResponse,
  })
  async create(@Body() createArticleDto: CreateArticleDto) {
    // TODO: Replace with actual user ID from JWT token
    const mockAuthorId = 'mock-author-id';
    
    const article = await this.articlesService.create(
      createArticleDto,
      mockAuthorId,
    );
    return {
      success: true,
      article,
    };
  }
}
