import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import {
  BlogPostsRepository,
  BlogPostFilters,
} from './repositories/blog-posts.repository';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import {
  UpdateBlogPostDto,
  PublishBlogPostDto,
  ChangeBlogStatusDto,
} from './dto/update-blog-post.dto';
import {
  BlogPostResponse,
  BlogStatsResponse,
} from './responses/blog-post.response';

@Injectable()
export class BlogService {
  constructor(private readonly blogPostsRepository: BlogPostsRepository) {}

  async create(
    createBlogPostDto: CreateBlogPostDto,
    authorId: string,
  ): Promise<BlogPostResponse> {
    // Проверяем уникальность slug
    if (createBlogPostDto.slug) {
      const existingPost = await this.blogPostsRepository.findBySlug(
        createBlogPostDto.slug,
      );
      if (existingPost) {
        throw new ConflictException('Статья с таким URL уже существует');
      }
    }

    const blogPost = await this.blogPostsRepository.create(
      createBlogPostDto,
      authorId,
    );
    return this.mapToResponse(blogPost);
  }

  async findAll(filters: BlogPostFilters) {
    const result = await this.blogPostsRepository.findAll(filters);

    return {
      data: result.blogPosts.map((post) => this.mapToResponse(post)),
      pagination: result.pagination,
    };
  }

  async findById(
    id: string,
    requirePublished: boolean = false,
  ): Promise<BlogPostResponse> {
    const blogPost = await this.blogPostsRepository.findById(id);
    if (!blogPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    if (requirePublished && !blogPost.isPublished) {
      throw new NotFoundException('Статья блога не найдена');
    }

    return this.mapToResponse(blogPost);
  }

  async findBySlug(
    slug: string,
    incrementViews: boolean = false,
  ): Promise<BlogPostResponse> {
    const blogPost = await this.blogPostsRepository.findBySlug(slug);
    if (!blogPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    // Проверяем, что статья опубликована для публичного доступа
    if (!blogPost.isPublished) {
      throw new NotFoundException('Статья блога не найдена');
    }

    // Увеличиваем счетчик просмотров только если запрошено
    if (incrementViews) {
      await this.blogPostsRepository.incrementViews(blogPost.id);
    }

    return this.mapToResponse(blogPost);
  }

  async update(
    id: string,
    updateBlogPostDto: UpdateBlogPostDto,
    userId: string,
    userRole: string,
  ): Promise<BlogPostResponse> {
    const existingPost = await this.blogPostsRepository.findById(id);
    if (!existingPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    // Проверка прав доступа - админ и редактор могут редактировать любые статьи
    const isAdminOrEditor = userRole === 'ADMIN' || userRole === 'EDITOR';
    if (!isAdminOrEditor && existingPost.authorId !== userId) {
      throw new ForbiddenException(
        'Недостаточно прав для редактирования статьи',
      );
    }

    if (
      updateBlogPostDto.slug &&
      updateBlogPostDto.slug !== existingPost.slug
    ) {
      const postWithSameSlug = await this.blogPostsRepository.findBySlug(
        updateBlogPostDto.slug,
      );
      if (postWithSameSlug) {
        throw new ConflictException('Статья с таким URL уже существует');
      }
    }

    const updatedPost = await this.blogPostsRepository.update(
      id,
      updateBlogPostDto,
    );
    return this.mapToResponse(updatedPost);
  }

  async changeStatus(
    id: string,
    changeStatusDto: ChangeBlogStatusDto,
  ): Promise<BlogPostResponse> {
    const existingPost = await this.blogPostsRepository.findById(id);
    if (!existingPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    const publishedAt =
      changeStatusDto.status === 'PUBLISHED' ? new Date() : undefined;
    const updatedPost = await this.blogPostsRepository.changeStatus(
      id,
      changeStatusDto.status,
      publishedAt,
    );

    return this.mapToResponse(updatedPost);
  }

  async publish(
    id: string,
    publishDto: PublishBlogPostDto = {},
  ): Promise<BlogPostResponse> {
    const existingPost = await this.blogPostsRepository.findById(id);
    if (!existingPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    const publishedAt = publishDto.publishedAt
      ? new Date(publishDto.publishedAt)
      : new Date();
    const updatedPost = await this.blogPostsRepository.changeStatus(
      id,
      'PUBLISHED',
      publishedAt,
    );

    return this.mapToResponse(updatedPost);
  }

  async unpublish(id: string): Promise<BlogPostResponse> {
    const existingPost = await this.blogPostsRepository.findById(id);
    if (!existingPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    const updatedPost = await this.blogPostsRepository.changeStatus(
      id,
      'DRAFT',
    );
    return this.mapToResponse(updatedPost);
  }

  async remove(id: string, userId: string): Promise<void> {
    const existingPost = await this.blogPostsRepository.findById(id);
    if (!existingPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    // Проверка прав доступа
    if (existingPost.authorId !== userId) {
      throw new ForbiddenException('Недостаточно прав для удаления статьи');
    }

    await this.blogPostsRepository.delete(id);
  }

  async getStats(): Promise<BlogStatsResponse> {
    return this.blogPostsRepository.getStats();
  }

  async like(id: string): Promise<{ likes: number }> {
    const existingPost = await this.blogPostsRepository.findById(id);
    if (!existingPost) {
      throw new NotFoundException('Статья блога не найдена');
    }

    const updatedPost = await this.blogPostsRepository.incrementLikes(id);
    return { likes: updatedPost.likes };
  }

  private mapToResponse(blogPost: any): BlogPostResponse {
    return {
      id: blogPost.id,
      title: blogPost.title,
      slug: blogPost.slug,
      excerpt: blogPost.excerpt,
      content: blogPost.content,
      sections: blogPost.sections || [],
      postType: blogPost.postType || 'LEGACY',
      desktopLayout: blogPost.desktopLayout || {
        width: 1200,
        height: 1800,
        blocks: [],
      },
      mobileLayout: blogPost.mobileLayout || {
        width: 390,
        height: 1200,
        blocks: [],
      },
      metaTitle: blogPost.metaTitle,
      metaDescription: blogPost.metaDescription,
      seoKeywords: blogPost.seoKeywords,
      altTags: blogPost.altTags || {},
      status: blogPost.status,
      isPublished: blogPost.isPublished,
      publishedAt: blogPost.publishedAt?.toISOString(),
      coverImage: blogPost.coverImage,
      images: blogPost.images || [],
      tags: blogPost.tags || [],
      views: blogPost.views,
      likes: blogPost.likes,
      readTime: blogPost.readTime,
      socialLinks: (blogPost.socialLinks as any) || {},
      author: {
        id: blogPost.author.id,
        name: blogPost.author.name,
        email: blogPost.author.email,
      },
      createdAt: blogPost.createdAt.toISOString(),
      updatedAt: blogPost.updatedAt.toISOString(),
    };
  }
}
