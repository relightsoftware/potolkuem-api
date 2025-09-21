import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { UploadFolder } from '../upload.service';

export class UploadFileDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Файл для загрузки'
  })
  file: Express.Multer.File;

  @ApiProperty({
    description: 'Папка для загрузки файла',
    enum: UploadFolder,
    default: UploadFolder.GENERAL,
    required: false
  })
  @IsOptional()
  @IsEnum(UploadFolder)
  folder?: UploadFolder;
}

export class UploadMultipleFilesDto {
  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary'
    },
    description: 'Файлы для загрузки'
  })
  files: Express.Multer.File[];

  @ApiProperty({
    description: 'Папка для загрузки файлов',
    enum: UploadFolder,
    default: UploadFolder.GENERAL,
    required: false
  })
  @IsOptional()
  @IsEnum(UploadFolder)
  folder?: UploadFolder;
}

export class DeleteFileDto {
  @ApiProperty({
    description: 'URL или ключ файла для удаления',
    example: 'products/abc123-456def.jpg'
  })
  @IsString()
  key: string;
}
