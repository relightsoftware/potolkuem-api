import { Injectable, NotFoundException } from '@nestjs/common';
import { ArticlesRepository } from './repositories/articles.repository';
import { CreateArticleDto } from './dto/create-article.dto';

@Injectable()
export class ArticlesService {
  constructor(private readonly articlesRepository: ArticlesRepository) {}

  async findAll() {
    return this.articlesRepository.findAll();
  }

  async findOne(id: string) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException('Article not found');
    }
    return article;
  }

  async findBySlug(slug: string) {
    const article = await this.articlesRepository.findBySlug(slug);
    if (!article) {
      throw new NotFoundException('Article not found');
    }
    return article;
  }

  async create(createArticleDto: CreateArticleDto, authorId: string) {
    return this.articlesRepository.create(createArticleDto, authorId);
  }
}
