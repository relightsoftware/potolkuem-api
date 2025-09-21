import { ApiProperty } from '@nestjs/swagger';

export class UploadResponse {
  @ApiProperty({
    description: 'Публичный URL загруженного файла',
    example: 'https://hb.bizmrg.com/potolkuem-bucket/products/abc123-456def.jpg'
  })
  url: string;

  @ApiProperty({
    description: 'Ключ файла в S3',
    example: 'products/abc123-456def.jpg'
  })
  key: string;

  @ApiProperty({
    description: 'Оригинальное имя файла',
    example: 'product-photo.jpg'
  })
  originalName: string;

  @ApiProperty({
    description: 'Размер файла в байтах',
    example: 1024567
  })
  size: number;

  @ApiProperty({
    description: 'MIME тип файла',
    example: 'image/jpeg'
  })
  mimetype: string;
}

export class MultipleUploadResponse {
  @ApiProperty({
    description: 'Список загруженных файлов',
    type: [UploadResponse]
  })
  files: UploadResponse[];

  @ApiProperty({
    description: 'Количество успешно загруженных файлов',
    example: 3
  })
  count: number;
}

export class DeleteFileResponse {
  @ApiProperty({
    description: 'Статус операции удаления',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'Сообщение об операции',
    example: 'Файл успешно удален'
  })
  message: string;
}
