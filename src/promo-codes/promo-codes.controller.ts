import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PromoCodesService } from './promo-codes.service';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto, TogglePromoCodeStatusDto } from './dto/update-promo-code.dto';
import { PromoCodeFilters } from './repositories/promo-codes.repository';
import { PromoCodeResponse, PaginatedPromoCodesResponse, PromoCodeStatsResponse } from './responses/promo-code.response';

@ApiTags('Promo Codes (Промокоды)')
@Controller('admin/promo-codes')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
export class PromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Post()
  @ApiOperation({
    summary: 'Создать промокод',
    description: 'Создает новый промокод с автоматической генерацией кода (8 заглавных букв) или ручным вводом'
  })
  @ApiBody({
    type: CreatePromoCodeDto,
    description: 'Данные для создания промокода'
  })
  @ApiResponse({
    status: 201,
    description: 'Промокод успешно создан',
    type: PromoCodeResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 409, description: 'Промокод с таким кодом уже существует' })
  create(@Body() createPromoCodeDto: CreatePromoCodeDto) {
    return this.promoCodesService.create(createPromoCodeDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Получить список промокодов',
    description: 'Возвращает список всех промокодов с фильтрацией и пагинацией'
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Номер страницы',
    example: 1,
    type: Number
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Количество промокодов на странице (максимум 50)',
    example: 10,
    type: Number
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Поиск по коду промокода',
    example: 'SUMMER'
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Фильтр по активности',
    type: Boolean
  })
  @ApiResponse({
    status: 200,
    description: 'Список промокодов получен',
    type: PaginatedPromoCodesResponse
  })
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
  ) {
    const filters: PromoCodeFilters = {
      search,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
    };

    return this.promoCodesService.findMany(
      parseInt(page.toString()) || 1,
      Math.min(parseInt(limit.toString()) || 10, 50),
      filters
    );
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Получить статистику промокодов',
    description: 'Возвращает общую статистику по промокодам'
  })
  @ApiResponse({
    status: 200,
    description: 'Статистика промокодов',
    type: PromoCodeStatsResponse
  })
  getStats() {
    return this.promoCodesService.getStats();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить промокод по ID',
    description: 'Возвращает информацию о промокоде по его ID'
  })
  @ApiParam({
    name: 'id',
    description: 'ID промокода',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: 200,
    description: 'Промокод найден',
    type: PromoCodeResponse
  })
  @ApiResponse({ status: 404, description: 'Промокод не найден' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.promoCodesService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Обновить промокод',
    description: 'Обновляет информацию о промокоде'
  })
  @ApiParam({
    name: 'id',
    description: 'ID промокода',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({
    type: UpdatePromoCodeDto,
    description: 'Данные для обновления промокода'
  })
  @ApiResponse({
    status: 200,
    description: 'Промокод успешно обновлен',
    type: PromoCodeResponse
  })
  @ApiResponse({ status: 404, description: 'Промокод не найден' })
  @ApiResponse({ status: 409, description: 'Промокод с таким кодом уже существует' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePromoCodeDto: UpdatePromoCodeDto
  ) {
    return this.promoCodesService.update(id, updatePromoCodeDto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Изменить статус активности промокода',
    description: 'Активирует или деактивирует промокод'
  })
  @ApiParam({
    name: 'id',
    description: 'ID промокода',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({
    type: TogglePromoCodeStatusDto,
    description: 'Новый статус активности'
  })
  @ApiResponse({
    status: 200,
    description: 'Статус промокода изменен',
    type: PromoCodeResponse
  })
  @ApiResponse({ status: 404, description: 'Промокод не найден' })
  toggleStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() toggleStatusDto: TogglePromoCodeStatusDto
  ) {
    return this.promoCodesService.toggleStatus(id, toggleStatusDto.isActive);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Удалить промокод',
    description: 'Удаляет промокод из системы. Нельзя удалить промокод который использовался в заказах.'
  })
  @ApiParam({
    name: 'id',
    description: 'ID промокода',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: 200,
    description: 'Промокод успешно удален'
  })
  @ApiResponse({ status: 404, description: 'Промокод не найден' })
  @ApiResponse({ status: 409, description: 'Невозможно удалить промокод с активными заказами' })
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.promoCodesService.delete(id);
  }
}

