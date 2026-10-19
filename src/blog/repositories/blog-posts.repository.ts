import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBlogPostDto } from '../dto/create-blog-post.dto';
import { UpdateBlogPostDto } from '../dto/update-blog-post.dto';
import { Prisma } from '@prisma/client';

export interface BlogPostFilters {
  search?: string;
  status?: string;
  authorId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  tag?: string;
}

@Injectable()
export class BlogPostsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateBlogPostDto, authorId: string) {
    const slug = this.generateSlug(data.slug || data.title);

    const blogPostData: Prisma.BlogPostCreateInput = {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      sections: (data.sections || []) as unknown as Prisma.InputJsonValue,
      postType: data.postType || 'LEGACY',
      desktopLayout: (data.desktopLayout || {
        width: 1200,
        height: 1800,
        blocks: [],
      }) as Prisma.InputJsonValue,
      mobileLayout: (data.mobileLayout || {
        width: 390,
        height: 1200,
        blocks: [],
      }) as Prisma.InputJsonValue,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      seoKeywords: data.seoKeywords,
      altTags: (data.altTags || {}) as Prisma.InputJsonValue,
      status: data.status || 'DRAFT',
      isPublished: data.status === 'PUBLISHED',
      publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
      coverImage: data.coverImage,
      images: data.images || [],
      tags: this.normalizeTags(data.tags),
      readTime:
        data.readTime ||
        (data.content ? this.calculateReadTime(data.content) : 0),
      socialLinks: this.withDefaultSocialLinks(data.socialLinks),
      author: {
        connect: { id: authorId },
      },
    };

    return this.prisma.blogPost.create({
      data: blogPostData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }


  async countByTag(tag: string) {
    return this.prisma.blogPost.count({ where: { tags: { has: tag } } });
  }

  async findAll(filters: BlogPostFilters = {}) {
    const {
      search,
      status,
      authorId,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      tag,
    } = filters;

    const where: Prisma.BlogPostWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { not: null, contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && status !== 'all') {
      where.status = status as any;
    }

    if (authorId) {
      where.authorId = authorId;
    }

    if (tag) {
      where.tags = { has: tag === 'Красноречие' ? 'Классика' : tag };
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) {
        where.createdAt.gte = new Date(dateFrom);
      }
      if (dateTo) {
        where.createdAt.lte = new Date(dateTo);
      }
    }

    const orderBy: Prisma.BlogPostOrderByWithRelationInput = {};
    orderBy[sortBy] = sortOrder;

    const [blogPosts, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return {
      blogPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    return this.prisma.blogPost.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.blogPost.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async update(id: string, data: UpdateBlogPostDto) {
    const updateData: Prisma.BlogPostUpdateInput = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.slug !== undefined) updateData.slug = this.generateSlug(data.slug);
    if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.sections !== undefined)
      updateData.sections = data.sections as unknown as Prisma.InputJsonValue;
    if (data.postType !== undefined) updateData.postType = data.postType;
    if (data.desktopLayout !== undefined)
      updateData.desktopLayout = data.desktopLayout as Prisma.InputJsonValue;
    if (data.mobileLayout !== undefined)
      updateData.mobileLayout = data.mobileLayout as Prisma.InputJsonValue;
    if (data.metaTitle !== undefined) updateData.metaTitle = data.metaTitle;
    if (data.metaDescription !== undefined)
      updateData.metaDescription = data.metaDescription;
    if (data.seoKeywords !== undefined)
      updateData.seoKeywords = data.seoKeywords;
    if (data.altTags !== undefined)
      updateData.altTags = data.altTags as Prisma.InputJsonValue;
    if (data.status !== undefined) {
      updateData.status = data.status as any;
      updateData.isPublished = data.status === 'PUBLISHED';
      if (data.status === 'PUBLISHED') {
        const existingPost = await this.findById(id);
        // Редактирование и повторная публикация сохраняют место статьи в блоге.
        if (!existingPost?.publishedAt) {
          updateData.publishedAt = new Date();
        }
      }
    }
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
    if (data.images !== undefined) updateData.images = data.images;
    if (data.tags !== undefined) updateData.tags = this.normalizeTags(data.tags);
    if (data.readTime !== undefined) updateData.readTime = data.readTime;
    if (data.socialLinks !== undefined)
      updateData.socialLinks = this.withDefaultSocialLinks(data.socialLinks);

    return this.prisma.blogPost.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async changeStatus(id: string, status: string, publishedAt?: Date) {
    const updateData: Prisma.BlogPostUpdateInput = {
      status: status as any,
      isPublished: status === 'PUBLISHED',
    };

    if (status === 'PUBLISHED' && publishedAt) {
      updateData.publishedAt = publishedAt;
    }

    return this.prisma.blogPost.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.blogPost.delete({
      where: { id },
    });
  }

  async getStats() {
    const [
      totalPosts,
      publishedPosts,
      draftPosts,
      moderationPosts,
      archivedPosts,
      viewsSum,
      likesSum,
      avgReadTime,
    ] = await Promise.all([
      this.prisma.blogPost.count(),
      this.prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
      this.prisma.blogPost.count({ where: { status: 'DRAFT' } }),
      this.prisma.blogPost.count({ where: { status: 'MODERATION' } }),
      this.prisma.blogPost.count({ where: { status: 'ARCHIVED' } }),
      this.prisma.blogPost.aggregate({ _sum: { views: true } }),
      this.prisma.blogPost.aggregate({ _sum: { likes: true } }),
      this.prisma.blogPost.aggregate({ _avg: { readTime: true } }),
    ]);

    return {
      totalPosts,
      publishedPosts,
      draftPosts,
      moderationPosts,
      archivedPosts,
      totalViews: viewsSum._sum.views || 0,
      totalLikes: likesSum._sum.likes || 0,
      avgReadTime: Math.round(avgReadTime._avg.readTime || 0),
    };
  }

  async incrementViews(id: string) {
    return this.prisma.blogPost.update({
      where: { id },
      data: {
        views: {
          increment: 1,
        },
      },
    });
  }

  async incrementLikes(id: string) {
    return this.prisma.blogPost.update({
      where: { id },
      data: {
        likes: {
          increment: 1,
        },
      },
    });
  }

  private generateSlug(title: string): string {
    // Транслитерация русских букв
    const translitMap: { [key: string]: string } = {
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

    const slug = title
      .toLowerCase()
      .split('')
      .map((char) => translitMap[char] || char)
      .join('')
      .replace(/[^a-z0-9\s-]/g, '') // Убираем оставшиеся спецсимволы
      .replace(/\s+/g, '-') // Заменяем пробелы на дефисы
      .replace(/-+/g, '-') // Убираем дублирующие дефисы
      .replace(/^-+|-+$/g, '') // Убираем дефисы в начале и конце
      .substring(0, 100); // Ограничиваем длину

    return slug || `post-${Date.now()}`;
  }

  private normalizeTags(tags?: string[]) {
    if (!tags) return [];
    const normalized = tags.map((tag) => tag === 'Красноречие' ? 'Классика' : tag);
    return Array.from(new Set(normalized));
  }

  private withDefaultSocialLinks(
    links?: CreateBlogPostDto['socialLinks'],
  ): Prisma.InputJsonValue {
    return {
      telegram: links?.telegram || 'https://telegram.me/potolkuemgame',
      vk: links?.vk || 'https://vk.com/potolkuemgame',
      youtube: links?.youtube || 'https://www.youtube.com/@potolkuemrussian',
      yandexZen: links?.yandexZen || 'https://dzen.ru/potolkuemgame',
      max: links?.max || 'https://max.ru/potolkuemgame',
    } as Prisma.InputJsonValue;
  }

  private calculateReadTime(content?: string): number {
    if (!content) return 0;
    const wordsPerMinute = 200; // Средняя скорость чтения
    const words = content.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  }
}
