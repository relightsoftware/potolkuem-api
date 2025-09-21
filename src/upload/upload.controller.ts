import {
  Controller,
  Post,
  Delete,
  Body,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  ParseEnumPipe,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UploadService, UploadFolder } from './upload.service';
import { DeleteFileDto } from './dto/upload.dto';
import { UploadResponse, MultipleUploadResponse, DeleteFileResponse } from './responses/upload.response';

@ApiTags('Upload (Загрузка файлов)')
@ApiBearerAuth()
@Controller('admin/upload')
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @Post('single')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Загрузить один файл',
    description: 'Загружает один файл в S3 бакет. Поддерживает все типы файлов с ограничением по размеру 10MB.'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Файл для загрузки'
        },
      },
    },
  })
  @ApiQuery({
    name: 'folder',
    enum: UploadFolder,
    required: false,
    description: 'Папка для сохранения файла'
  })
  @ApiResponse({
    status: 201,
    description: 'Файл успешно загружен',
    type: UploadResponse
  })
  @ApiResponse({ status: 400, description: 'Ошибка валидации файла' })
  async uploadSingle(
    @UploadedFile() file: Express.Multer.File,
    @Query('folder', new ParseEnumPipe(UploadFolder, { optional: true })) folder?: UploadFolder
  ): Promise<UploadResponse> {
    if (!file) {
      throw new BadRequestException('Файл не предоставлен');
    }

    return this.uploadService.uploadSingle(file, folder || UploadFolder.GENERAL);
  }

  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files', 10))
  @ApiOperation({
    summary: 'Загрузить несколько файлов',
    description: 'Загружает несколько файлов (до 10 штук) в S3 бакет одновременно.'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary'
          },
          description: 'Файлы для загрузки (максимум 10)'
        },
      },
    },
  })
  @ApiQuery({
    name: 'folder',
    enum: UploadFolder,
    required: false,
    description: 'Папка для сохранения файлов'
  })
  @ApiResponse({
    status: 201,
    description: 'Файлы успешно загружены',
    type: MultipleUploadResponse
  })
  @ApiResponse({ status: 400, description: 'Ошибка валидации файлов' })
  async uploadMultiple(
    @UploadedFiles() files: Express.Multer.File[],
    @Query('folder', new ParseEnumPipe(UploadFolder, { optional: true })) folder?: UploadFolder
  ): Promise<MultipleUploadResponse> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Файлы не предоставлены');
    }

    const uploadedFiles = await this.uploadService.uploadMultiple(
      files, 
      folder || UploadFolder.GENERAL
    );

    return {
      files: uploadedFiles,
      count: uploadedFiles.length,
    };
  }

  @Post('image')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Загрузить изображение',
    description: 'Загружает изображение в S3 бакет. Принимает только файлы изображений (JPEG, PNG, WebP, SVG).'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Изображение для загрузки'
        },
      },
    },
  })
  @ApiQuery({
    name: 'folder',
    enum: UploadFolder,
    required: false,
    description: 'Папка для сохранения изображения'
  })
  @ApiResponse({
    status: 201,
    description: 'Изображение успешно загружено',
    type: UploadResponse
  })
  @ApiResponse({ status: 400, description: 'Неверный формат изображения' })
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Query('folder', new ParseEnumPipe(UploadFolder, { optional: true })) folder?: UploadFolder
  ): Promise<UploadResponse> {
    if (!file) {
      throw new BadRequestException('Изображение не предоставлено');
    }

    return this.uploadService.uploadImage(file, folder || UploadFolder.GENERAL);
  }

  @Delete('file')
  @ApiOperation({
    summary: 'Удалить файл',
    description: 'Удаляет файл из S3 бакета по его ключу или URL.'
  })
  @ApiBody({
    type: DeleteFileDto,
    description: 'Ключ или URL файла для удаления'
  })
  @ApiResponse({
    status: 200,
    description: 'Файл успешно удален',
    type: DeleteFileResponse
  })
  @ApiResponse({ status: 404, description: 'Файл не найден' })
  async deleteFile(@Body() deleteFileDto: DeleteFileDto): Promise<DeleteFileResponse> {
    let key = deleteFileDto.key;

    // Если передан URL, извлекаем ключ из него
    if (key.startsWith('http')) {
      const extractedKey = this.uploadService.extractKeyFromUrl(key);
      if (!extractedKey) {
        throw new BadRequestException('Невозможно извлечь ключ из URL');
      }
      key = extractedKey;
    }

    await this.uploadService.deleteFile(key);

    return {
      success: true,
      message: 'Файл успешно удален',
    };
  }
}
