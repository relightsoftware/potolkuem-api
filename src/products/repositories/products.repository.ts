import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto, ProductRuleDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';

export interface ProductFilters {
  search?: string;
  difficulty?: number;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface ProductStats {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  totalValue: number;
  lowStockProducts: number;
}

@Injectable()
export class ProductsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateProductDto): Promise<any> {
    const slug = data.slug || this.generateSlug(data.name);
    
    return this.prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        price: data.price,
        stock: data.stock || 0,
        difficulty: data.difficulty || 3,
        rules: (data.rules || []) as unknown as Prisma.InputJsonValue,
        
        // Новые поля Hero секции
        colorStart: data.colorStart,
        colorMiddle: data.colorMiddle,
        colorEnd: data.colorEnd,
        planetImage: data.planetImage,
        
        // История игры
        storyTitle: data.storyTitle,
        storyDescription: data.storyDescription,
        storyVideoUrl: data.storyVideoUrl,
        storyVideoPreview: data.storyVideoPreview,

        // Отдельный блок видео
        videoTitle: data.videoTitle,
        videoUrl: data.videoUrl,
        videoPreview: data.videoPreview,
        
        // Особенности игры
        gameFeatures: (data.gameFeatures || []) as unknown as Prisma.InputJsonValue,
        featuresImage: data.featuresImage,
        
        // Содержание игры
        contentImages: (data.contentImages || []) as unknown as Prisma.InputJsonValue,
        materials: data.materials,
        materialsLabel: data.materialsLabel,
        phrases: data.phrases,
        phrasesLabel: data.phrasesLabel,
        characters: data.characters,
        charactersLabel: data.charactersLabel,
        additional: data.additional,
        additionalLabel: data.additionalLabel,

        // Картинки упаковки товара
        packagingFaceImage: data.packagingFaceImage,
        packaging3dImage: data.packaging3dImage,
        packagingBackImage: data.packagingBackImage,

        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        seoKeywords: data.seoKeywords,
        isActive: data.isActive ?? true,

        length: data.length,
        width: data.width,
        height: data.height,
        weight: data.weight
      },
    });
  }

  async findMany(
    page = 1,
    limit = 10,
    filters: ProductFilters = {}
  ): Promise<{ data: any[]; total: number }> {
    const skip = (page - 1) * limit;
    
    const where: Prisma.ProductWhereInput = {};

    // Поиск по названию и описанию
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { slug: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Фильтр по сложности
    if (filters.difficulty) {
      where.difficulty = filters.difficulty;
    }

    // Фильтр по активности
    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    // Фильтр по цене
    if (
      (filters.minPrice !== undefined && !isNaN(filters.minPrice)) || 
      (filters.maxPrice !== undefined && !isNaN(filters.maxPrice))
    ) {
      where.price = {};
      if (filters.minPrice !== undefined && !isNaN(filters.minPrice)) {
        where.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined && !isNaN(filters.maxPrice)) {
        where.price.lte = filters.maxPrice;
      }
    }

    // Фильтр по наличию на складе
    if (filters.inStock) {
      where.stock = { gt: 0 };
    }

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string): Promise<any | null> {
    return this.prisma.product.findUnique({
      where: { id },
    });
  }

  async findBySlug(slug: string): Promise<any | null> {
    return this.prisma.product.findUnique({
      where: { slug },
    });
  }

  async update(id: string, data: UpdateProductDto): Promise<any> {
    const updateData: Prisma.ProductUpdateInput = {
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.price,
      stock: data.stock,
      difficulty: data.difficulty,
      
      // Новые поля Hero секции
      colorStart: data.colorStart,
      colorMiddle: data.colorMiddle,
      colorEnd: data.colorEnd,
      planetImage: data.planetImage,
      
      // История игры
      storyTitle: data.storyTitle,
      storyDescription: data.storyDescription,
      storyVideoUrl: data.storyVideoUrl,
      storyVideoPreview: data.storyVideoPreview,

      // Отдельный блок видео
      videoTitle: data.videoTitle,
      videoUrl: data.videoUrl,
      videoPreview: data.videoPreview,
      
      // Особенности игры
      featuresImage: data.featuresImage,
      
      // Содержание игры
      materials: data.materials,
      materialsLabel: data.materialsLabel,
      phrases: data.phrases,
      phrasesLabel: data.phrasesLabel,
      characters: data.characters,
      charactersLabel: data.charactersLabel,
      additional: data.additional,
      additionalLabel: data.additionalLabel,

      // Картинки упаковки товара
      packagingFaceImage: data.packagingFaceImage,
      packaging3dImage: data.packaging3dImage,
      packagingBackImage: data.packagingBackImage,

      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      seoKeywords: data.seoKeywords,
      isActive: data.isActive,
      updatedAt: new Date(),

      length: data.length,
      width: data.width,
      height: data.height,
      weight: data.weight
    };

    if (data.rules !== undefined) {
      updateData.rules = data.rules as unknown as Prisma.InputJsonValue;
    }

    if (data.gameFeatures !== undefined) {
      updateData.gameFeatures = data.gameFeatures as unknown as Prisma.InputJsonValue;
    }

    if (data.contentImages !== undefined) {
      updateData.contentImages = data.contentImages as unknown as Prisma.InputJsonValue;
    }

    if (data.materialsLabel !== undefined) {
      updateData.materialsLabel = data.materialsLabel;
    }

    if (data.phrasesLabel !== undefined) {
      updateData.phrasesLabel = data.phrasesLabel;
    }

    if (data.charactersLabel !== undefined) {
      updateData.charactersLabel = data.charactersLabel;
    }

    if (data.additionalLabel !== undefined) {
      updateData.additionalLabel = data.additionalLabel;
    }

    if (data.name && !data.slug) {
      updateData.slug = this.generateSlug(data.name);
    }

    return this.prisma.product.update({
      where: { id },
      data: updateData,
    });
  }

  async updateStock(id: string, stock: number): Promise<any> {
    return this.prisma.product.update({
      where: { id },
      data: { stock, updatedAt: new Date() },
    });
  }

  async updateActiveStatus(id: string, isActive: boolean): Promise<any> {
    return this.prisma.product.update({
      where: { id },
      data: { isActive, updatedAt: new Date() },
    });
  }

  async delete(id: string): Promise<any> {
    // Проверяем, используется ли товар в заказах
    const orderItemsCount = await this.prisma.orderItem.count({
      where: { productId: id },
    });

    if (orderItemsCount > 0) {
      throw new Error(`Товар нельзя удалить, так как он используется в ${orderItemsCount} заказе(ах)`);
    }

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async checkProductUsageInOrders(id: string): Promise<{ canDelete: boolean; ordersCount: number }> {
    const ordersCount = await this.prisma.orderItem.count({
      where: { productId: id },
    });

    return {
      canDelete: ordersCount === 0,
      ordersCount,
    };
  }

  async getStats(): Promise<ProductStats> {
    const [
      totalProducts,
      activeProducts,
      inactiveProducts,
      totalValue,
      lowStockProducts,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.product.count({ where: { isActive: false } }),
      this.prisma.product.aggregate({
        _sum: {
          price: true,
        },
        where: { isActive: true },
      }).then(result => result._sum.price || 0),
      this.prisma.product.count({
        where: { stock: { lt: 5 }, isActive: true },
      }),
    ]);

    return {
      totalProducts,
      activeProducts,
      inactiveProducts,
      totalValue,
      lowStockProducts,
    };
  }

  async checkSlugExists(slug: string, excludeId?: string): Promise<boolean> {
    const where: Prisma.ProductWhereInput = { slug };
    
    if (excludeId) {
      where.NOT = { id: excludeId };
    }

    const count = await this.prisma.product.count({ where });
    return count > 0;
  }

  private generateSlug(name: string): string {
    // Транслитерация русских букв
    const translitMap: { [key: string]: string } = {
      'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh',
      'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
      'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts',
      'ч': 'ch', 'ш': 'sh', 'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
    };

    return name
      .toLowerCase()
      .split('')
      .map(char => translitMap[char] || char)
      .join('')
      .replace(/[^a-z0-9\s-]/g, '') // Убираем оставшиеся спецсимволы
      .replace(/\s+/g, '-')         // Заменяем пробелы на дефисы
      .replace(/-+/g, '-')          // Убираем дублирующие дефисы
      .replace(/^-+|-+$/g, '')      // Убираем дефисы в начале и конце
      .substring(0, 100);           // Ограничиваем длину
  }
}
