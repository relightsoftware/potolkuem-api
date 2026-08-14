import { Injectable, BadRequestException } from '@nestjs/common';
import { S3Service } from './s3.service';

export enum UploadFolder {
  PRODUCTS = 'products',
  BLOG = 'blog',
  PAGES = 'pages',
  GENERAL = 'general',
  TOLKOVARIUM = 'tolkovarium',
  HOSTS = 'hosts',
  EVENTS = 'events',
}

export interface UploadResult {
  url: string;
  key: string;
  originalName: string;
  size: number;
  mimetype: string;
}

@Injectable()
export class UploadService {
  constructor(private s3Service: S3Service) {}

  /**
   * Загружает одиночный файл
   */
  async uploadSingle(
    file: Express.Multer.File,
    folder: UploadFolder = UploadFolder.GENERAL,
    allowedMimeTypes?: string[]
  ): Promise<UploadResult> {
    this.validateFile(file, allowedMimeTypes);

    const result = await this.s3Service.uploadFile(file, folder);

    return {
      url: result.url,
      key: result.key,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  /**
   * Загружает множественные файлы
   */
  async uploadMultiple(
    files: Express.Multer.File[],
    folder: UploadFolder = UploadFolder.GENERAL,
    allowedMimeTypes?: string[]
  ): Promise<UploadResult[]> {
    const uploadPromises = files.map(file => 
      this.uploadSingle(file, folder, allowedMimeTypes)
    );

    return Promise.all(uploadPromises);
  }

  /**
   * Загружает изображения (только image/* типы)
   */
  async uploadImage(
    file: Express.Multer.File,
    folder: UploadFolder = UploadFolder.GENERAL
  ): Promise<UploadResult> {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    return this.uploadSingle(file, folder, allowedTypes);
  }

  /**
   * Удаляет файл по ключу
   */
  async deleteFile(key: string): Promise<void> {
    await this.s3Service.deleteFile(key);
  }

  /**
   * Извлекает ключ из URL файла
   */
  extractKeyFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      // Убираем пустую строку и название бакета
      pathParts.shift(); // убираем ""
      pathParts.shift(); // убираем название бакета
      return pathParts.join('/');
    } catch {
      return null;
    }
  }

  /**
   * Валидация файла
   */
  private validateFile(file: Express.Multer.File, allowedMimeTypes?: string[]): void {
    if (!file) {
      throw new BadRequestException('Файл не предоставлен');
    }

    // Проверка размера файла (максимум 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB в байтах
    if (file.size > maxSize) {
      throw new BadRequestException('Размер файла не должен превышать 10MB');
    }

    // Проверка типа файла
    if (allowedMimeTypes && !allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Недопустимый тип файла. Разрешенные типы: ${allowedMimeTypes.join(', ')}`
      );
    }
  }
}
