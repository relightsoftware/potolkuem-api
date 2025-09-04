import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PagesRepository, PageFilters } from './repositories/pages.repository';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto, UpdatePageSEOSettingsDto } from './dto/update-page.dto';
import { PageResponse, PageSEOSettingsResponse } from './responses/page.response';

@Injectable()
export class PagesService {
  constructor(private readonly pagesRepository: PagesRepository) {}

  async create(createPageDto: CreatePageDto): Promise<PageResponse> {
    // Проверяем, что страница с таким путем не существует
    const existingPage = await this.pagesRepository.findByPath(createPageDto.path);
    if (existingPage) {
      throw new ConflictException('Страница с таким путем уже существует');
    }

    const page = await this.pagesRepository.create(createPageDto);
    return this.mapToResponse(page);
  }

  async findAll(filters: PageFilters) {
    const result = await this.pagesRepository.findAll(filters);
    
    return {
      data: result.pages.map(page => this.mapToResponse(page)),
      pagination: result.pagination,
    };
  }

  async findById(id: string): Promise<PageResponse> {
    const page = await this.pagesRepository.findById(id);
    if (!page) {
      throw new NotFoundException('Страница не найдена');
    }
    return this.mapToResponse(page);
  }

  async findByPath(path: string): Promise<PageResponse> {
    const page = await this.pagesRepository.findByPath(path);
    if (!page) {
      throw new NotFoundException('Страница не найдена');
    }
    return this.mapToResponse(page);
  }

  async findByPathOrType(path?: string, pageType?: string): Promise<PageResponse | null> {
    console.log(`[Pages API] Поиск страницы: path="${path}", pageType="${pageType}"`);
    
    const page = await this.pagesRepository.findByPathOrType(path, pageType);
    if (!page) {
      console.log(`[Pages API] Страница не найдена`);
      return null;
    }
    
    console.log(`[Pages API] Страница найдена: ${page.name}`);
    return this.mapToResponse(page);
  }

  async update(id: string, updatePageDto: UpdatePageDto): Promise<PageResponse> {
    // Проверяем, что страница существует
    const existingPage = await this.pagesRepository.findById(id);
    if (!existingPage) {
      throw new NotFoundException('Страница не найдена');
    }

    // Проверяем уникальность пути, если он изменяется
    if (updatePageDto.path && updatePageDto.path !== existingPage.path) {
      const pageWithSamePath = await this.pagesRepository.findByPath(updatePageDto.path);
      if (pageWithSamePath) {
        throw new ConflictException('Страница с таким путем уже существует');
      }
    }

    const updatedPage = await this.pagesRepository.update(id, updatePageDto);
    return this.mapToResponse(updatedPage);
  }

  async updateSEOSettings(id: string, seoSettings: UpdatePageSEOSettingsDto): Promise<PageResponse> {
    const existingPage = await this.pagesRepository.findById(id);
    if (!existingPage) {
      throw new NotFoundException('Страница не найдена');
    }

    const updatedPage = await this.pagesRepository.updateSEOSettings(id, seoSettings);
    return this.mapToResponse(updatedPage);
  }

  async remove(id: string): Promise<void> {
    const existingPage = await this.pagesRepository.findById(id);
    if (!existingPage) {
      throw new NotFoundException('Страница не найдена');
    }

    await this.pagesRepository.delete(id);
  }

  async getSystemPages(): Promise<PageResponse[]> {
    const pages = await this.pagesRepository.getSystemPages();
    return pages.map(page => this.mapToResponse(page));
  }

  private mapToResponse(page: any): PageResponse {
    const seoSettings: PageSEOSettingsResponse = {
      metaTitle: page.metaTitle || '',
      metaDescription: page.metaDescription || '',
      urlSlug: page.urlSlug || page.path,
      altTags: page.altTags || {},
      isIndexable: page.isIndexable ?? true,
    };

    return {
      id: page.id,
      name: page.name,
      path: page.path,
      title: page.title,
      description: page.description,
      pageType: page.pageType,
      isActive: page.isActive,
      seoSettings,
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
    };
  }
}
