import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ProductsRepository, ProductFilters, ProductStats } from './repositories/products.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private productsRepository: ProductsRepository) {}

  async create(createProductDto: CreateProductDto) {
    // Проверяем уникальность slug
    const slug = createProductDto.slug || this.generateSlug(createProductDto.name);
    const slugExists = await this.productsRepository.checkSlugExists(slug);
    
    if (slugExists) {
      throw new ConflictException('Товар с таким URL уже существует');
    }

    return this.productsRepository.create(createProductDto);
  }

  async findMany(
    page = 1,
    limit = 10,
    filters: ProductFilters = {}
  ): Promise<{ data: any[]; total: number; page: number; limit: number; totalPages: number }> {
    const result = await this.productsRepository.findMany(page, limit, filters);
    const totalPages = Math.ceil(result.total / limit);

    return {
      ...result,
      data: result.data.map(product => this.transformProductResponse(product)),
      page,
      limit,
      totalPages,
    };
  }

  async findById(id: string) {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException('Товар не найден');
    }

    return this.transformProductResponse(product);
  }

  async findBySlug(slug: string) {
    const product = await this.productsRepository.findBySlug(slug);

    if (!product) {
      throw new NotFoundException('Товар не найден');
    }

    return this.transformProductResponse(product);
  }

  private transformProductResponse(product: any) {
    return {
      ...product,
      materialsLabel: product.materialsLabel || 'Материалы',
      phrasesLabel: product.phrasesLabel || 'Фразы',
      charactersLabel: product.charactersLabel || 'Персонажи',
      additionalLabel: product.additionalLabel || 'Дополнительное содержание',
    };
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    // Проверяем существование товара
    await this.findById(id);

    // Проверяем уникальность slug если он изменился
    if (updateProductDto.slug) {
      const slugExists = await this.productsRepository.checkSlugExists(updateProductDto.slug, id);
      if (slugExists) {
        throw new ConflictException('Товар с таким URL уже существует');
      }
    }

    const updatedProduct = await this.productsRepository.update(id, updateProductDto);
    return this.transformProductResponse(updatedProduct);
  }

  async updateStock(id: string, stock: number) {
    // Проверяем существование товара
    await this.findById(id);

    const updatedProduct = await this.productsRepository.updateStock(id, stock);
    return this.transformProductResponse(updatedProduct);
  }

  async updateActiveStatus(id: string, isActive: boolean) {
    // Проверяем существование товара
    await this.findById(id);

    const updatedProduct = await this.productsRepository.updateActiveStatus(id, isActive);
    return this.transformProductResponse(updatedProduct);
  }

  async delete(id: string) {
    // Проверяем существование товара
    await this.findById(id);

    try {
      return await this.productsRepository.delete(id);
    } catch (error) {
      if (error.message && error.message.includes('используется в')) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  async checkCanDelete(id: string): Promise<{ canDelete: boolean; ordersCount: number }> {
    // Проверяем существование товара
    await this.findById(id);
    
    return this.productsRepository.checkProductUsageInOrders(id);
  }

  async getStats(): Promise<ProductStats> {
    return this.productsRepository.getStats();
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
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 100);
  }
}
