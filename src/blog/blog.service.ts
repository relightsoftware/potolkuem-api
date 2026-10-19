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
import { PushService } from '../notification/push.service';

@Injectable()
export class BlogService {
  constructor(private readonly blogPostsRepository: BlogPostsRepository, private readonly pushService: PushService) {}

  private normalizeSlug(value: string): string {
    const translitMap: Record<string, string> = {
      а: 'a',
      б: 'b',
      в: 'v',
      г: 'g',
      д: 'd',
      е: 'e',
      ё: 'yo',
      ж: 'zh',
      з: 'z',
      и: 'i',
      й: 'y',
      к: 'k',
      л: 'l',
      м: 'm',
      н: 'n',
      о: 'o',
      п: 'p',
      р: 'r',
      с: 's',
      т: 't',
      у: 'u',
      ф: 'f',
      х: 'kh',
      ц: 'ts',
      ч: 'ch',
      ш: 'sh',
      щ: 'sch',
      ъ: '',
      ы: 'y',
      ь: '',
      э: 'e',
      ю: 'yu',
      я: 'ya',
    };

    const slug = value
      .toLowerCase()
      .split('')
      .map((char) => translitMap[char] || char)
      .join('')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 100);

    return slug || `post-${Date.now()}`;
  }

  async create(
    createBlogPostDto: CreateBlogPostDto,
    authorId: string,
  ): Promise<BlogPostResponse> {
    createBlogPostDto.slug = this.normalizeSlug(
      createBlogPostDto.slug || createBlogPostDto.title,
    );

    // Объединяем тег «Красноречие» с «Классикой» и чередуем баннеры
    if (Array.isArray(createBlogPostDto.tags)) {
      const hasClassic = createBlogPostDto.tags.some((tag) => tag === 'Классика' || tag === 'Красноречие');
      createBlogPostDto.tags = Array.from(new Set(createBlogPostDto.tags.map((tag) => tag === 'Красноречие' ? 'Классика' : tag)));
      if (hasClassic) {
        const classicCount = await this.blogPostsRepository.countByTag('Классика');
        createBlogPostDto.altTags = { ...(createBlogPostDto.altTags || {}), bannerTag: classicCount % 2 === 0 ? 'классика' : 'красноречие' };
      }
    }

    // Проверяем уникальность slug
    const existingPost = await this.blogPostsRepository.findBySlug(
      createBlogPostDto.slug,
    );
    if (existingPost) {
      throw new ConflictException('Статья с таким URL уже существует');
    }

    const blogPost = await this.blogPostsRepository.create(createBlogPostDto, authorId);
    if ((createBlogPostDto as any).status === 'PUBLISHED' || (createBlogPostDto as any).isPublished === true) {
      await this.pushService.sendToAll({ title: 'Новая статья в Журнале «Потолкуем?»', body: blogPost.title, icon: '/icon.png', data: { url: `/blog/${blogPost.slug}?utm_source=push&utm_medium=notification` }, articleId: blogPost.id });
    }
    return this.mapToResponse(blogPost);
  }

  async findAll(filters: BlogPostFilters) {
    const result = await this.blogPostsRepository.findAll(filters);

    return {
      data: result.blogPosts.map((post) => this.mapToListResponse(post)),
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
    const decodedSlug = decodeURIComponent(slug);
    const normalizedSlug = this.normalizeSlug(decodedSlug);
    const blogPost =
      (await this.blogPostsRepository.findBySlug(normalizedSlug)) ||
      (normalizedSlug !== decodedSlug
        ? await this.blogPostsRepository.findBySlug(decodedSlug)
        : null);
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

    if (Array.isArray(updateBlogPostDto.tags)) {
      updateBlogPostDto.tags = Array.from(new Set(updateBlogPostDto.tags.map((tag) => tag === 'Красноречие' ? 'Классика' : tag)));
    }

    if (
      updateBlogPostDto.slug
    ) {
      updateBlogPostDto.slug = this.normalizeSlug(updateBlogPostDto.slug);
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
      changeStatusDto.status === 'PUBLISHED' && !existingPost.publishedAt
        ? new Date()
        : undefined;
    const updatedPost = await this.blogPostsRepository.changeStatus(id, changeStatusDto.status, publishedAt);
    if (changeStatusDto.status === 'PUBLISHED' && !existingPost.isPublished) {
      await this.pushService.sendToAll({ title: 'Новая статья в Журнале «Потолкуем?»', body: updatedPost.title, icon: '/icon.png', data: { url: `/blog/${updatedPost.slug}?utm_source=push&utm_medium=notification` }, articleId: updatedPost.id });
    }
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
      : existingPost.publishedAt || new Date();
    const updatedPost = await this.blogPostsRepository.changeStatus(id, 'PUBLISHED', publishedAt);
    if (!existingPost.isPublished) await this.pushService.sendToAll({ title: 'Новая статья в Журнале «Потолкуем?»', body: updatedPost.title, icon: '/icon.png', data: { url: `/blog/${updatedPost.slug}?utm_source=push&utm_medium=notification` }, articleId: updatedPost.id });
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

  private mapToListResponse(blogPost: any): BlogPostResponse {
    const response = this.mapToResponse(blogPost);

    return {
      ...response,
      content: undefined,
      sections: [],
      desktopLayout: { width: 1200, height: 1800, blocks: [] },
      mobileLayout: { width: 390, height: 1200, blocks: [] },
      images: [],
    };
  }
}
