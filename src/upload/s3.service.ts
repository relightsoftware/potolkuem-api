import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class S3Service {
  private s3Client: S3Client;
  private bucket: string;

  constructor(private configService: ConfigService) {
    this.bucket = this.configService.get<string>('s3.bucket');

    this.s3Client = new S3Client({
      credentials: {
        accessKeyId: this.configService.get<string>('s3.accessKeyId'),
        secretAccessKey: this.configService.get<string>('s3.secretAccessKey'),
      },
      endpoint: this.configService.get<string>('s3.endpoint'),
      region: this.configService.get<string>('s3.region'),
      forcePathStyle: true,
    });
  }

  /**
   * Загружает файл в S3 бакет
   */
  async uploadFile(
    file: Express.Multer.File,
    folder: string = '',
  ): Promise<{ url: string; key: string }> {
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const key = folder ? `${folder}/${fileName}` : fileName;

    try {
      const upload = new Upload({
        client: this.s3Client,
        params: {
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
          // Делаем файл публично доступным
          ACL: 'public-read',
        },
      });

      await upload.done();

      const url = `${this.configService.get<string>('s3.endpoint')}/${this.bucket}/${key}`;

      return { url, key };
    } catch (error) {
      throw new Error(`Ошибка загрузки файла в S3: ${error.message}`);
    }
  }

  /**
   * Удаляет файл из S3 бакета
   */
  async deleteFile(key: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
    } catch (error) {
      throw new Error(`Ошибка удаления файла из S3: ${error.message}`);
    }
  }

  /**
   * Проверяет существование файла в S3
   */
  async fileExists(key: string): Promise<boolean> {
    try {
      await this.s3Client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Получает публичный URL файла
   */
  getPublicUrl(key: string): string {
    return `${this.configService.get<string>('s3.endpoint')}/${this.bucket}/${key}`;
  }
}
