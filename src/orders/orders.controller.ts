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
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto, ChangeOrderStatusDto, AddOrderCommentDto } from './dto/update-order.dto';
import { OrderFilters } from './repositories/orders.repository';
import { OrderResponse, PaginatedOrdersResponse, OrderStatsResponse } from './responses/order.response';
import { OrderStatus, DeliveryMethod, PaymentMethod } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Orders (Заказы)')
@Controller('admin/orders')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly prismaService: PrismaService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Создать заказ',
    description: 'Создает новый заказ с товарами и автоматически генерирует номер заказа. Используется для создания заказов через админку или API интеграцию.'
  })
  @ApiBody({
    type: CreateOrderDto,
    description: 'Данные для создания заказа'
  })
  @ApiResponse({
    status: 201,
    description: 'Заказ успешно создан',
    type: OrderResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса или некорректная сумма' })
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Получить список заказов',
    description: 'Возвращает список всех заказов с фильтрацией по статусу, дате, способу доставки/оплаты и поиском. Поддерживает пагинацию и сортировку. Используется в админке для управления заказами.'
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
    description: 'Количество заказов на странице (максимум 50)',
    example: 10,
    type: Number
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Поиск по номеру заказа, имени, email или телефону покупателя',
    example: 'Дмитрий'
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Фильтр по статусу заказа',
    enum: OrderStatus
  })
  @ApiQuery({
    name: 'deliveryMethod',
    required: false,
    description: 'Фильтр по способу доставки',
    enum: DeliveryMethod
  })
  @ApiQuery({
    name: 'paymentMethod',
    required: false,
    description: 'Фильтр по способу оплаты',
    enum: PaymentMethod
  })
  @ApiQuery({
    name: 'dateFrom',
    required: false,
    description: 'Фильтр по дате создания (от)',
    example: '2024-01-01'
  })
  @ApiQuery({
    name: 'dateTo',
    required: false,
    description: 'Фильтр по дате создания (до)',
    example: '2024-12-31'
  })
  @ApiQuery({
    name: 'processedBy',
    required: false,
    description: 'Фильтр по ID администратора, обрабатывающего заказ'
  })
  @ApiResponse({
    status: 200,
    description: 'Список заказов получен',
    type: PaginatedOrdersResponse
  })
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
    @Query('status') status?: OrderStatus,
    @Query('deliveryMethod') deliveryMethod?: DeliveryMethod,
    @Query('paymentMethod') paymentMethod?: PaymentMethod,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('processedBy') processedBy?: string,
  ) {
    const filters: OrderFilters = {
      search,
      status,
      deliveryMethod,
      paymentMethod,
      dateFrom,
      dateTo,
      processedBy,
    };

    return this.ordersService.findMany(
      parseInt(page.toString()) || 1,
      Math.min(parseInt(limit.toString()) || 10, 50),
      filters
    );
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Получить статистику заказов',
    description: 'Возвращает общую статистику по заказам: количество по статусам, общую выручку, средний чек. Используется на дашборде админки.'
  })
  @ApiResponse({
    status: 200,
    description: 'Статистика заказов',
    type: OrderStatsResponse
  })
  getStats() {
    return this.ordersService.getStats();
  }

  @Get('number/:orderNumber')
  @ApiOperation({
    summary: 'Получить заказ по номеру',
    description: 'Возвращает заказ по его номеру. Используется для быстрого поиска заказа по номеру в админке.'
  })
  @ApiParam({
    name: 'orderNumber',
    description: 'Номер заказа',
    example: 'ORD-20240115-001'
  })
  @ApiResponse({
    status: 200,
    description: 'Заказ найден',
    type: OrderResponse
  })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  findByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.findByOrderNumber(orderNumber);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить заказ по ID',
    description: 'Возвращает подробную информацию о заказе по его уникальному ID. Используется в админке для просмотра и редактирования заказа.'
  })
  @ApiParam({
    name: 'id',
    description: 'Уникальный ID заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: 200,
    description: 'Заказ найден',
    type: OrderResponse
  })
  @ApiResponse({ status: 400, description: 'Неверный формат ID' })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Обновить информацию о заказе',
    description: 'Обновляет контактные данные покупателя и информацию о доставке. Используется в админке для корректировки данных заказа.'
  })
  @ApiParam({
    name: 'id',
    description: 'Уникальный ID заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({
    type: UpdateOrderDto,
    description: 'Данные для обновления заказа'
  })
  @ApiResponse({
    status: 200,
    description: 'Заказ успешно обновлен',
    type: OrderResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса' })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateOrderDto: UpdateOrderDto
  ) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Изменить статус заказа',
    description: 'Изменяет статус заказа (в ожидании → в работе → завершен). Валидирует корректность перехода статусов. Используется в админке для модерации заказов.'
  })
  @ApiParam({
    name: 'id',
    description: 'Уникальный ID заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({
    type: ChangeOrderStatusDto,
    description: 'Новый статус заказа'
  })
  @ApiResponse({
    status: 200,
    description: 'Статус заказа изменен',
    type: OrderResponse
  })
  @ApiResponse({ status: 400, description: 'Неверный переход статуса' })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changeStatusDto: ChangeOrderStatusDto
  ) {
    // Получаем реального администратора из базы данных
    const adminUser = await this.prismaService.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!adminUser) {
      throw new Error('Администратор не найден');
    }

    return this.ordersService.updateStatus(id, changeStatusDto.status, adminUser.id);
  }

  @Post(':id/comments')
  @ApiOperation({
    summary: 'Добавить комментарий к заказу',
    description: 'Добавляет комментарий администратора к заказу. Комментарии сохраняются с указанием автора и времени создания. Используется для ведения истории обработки заказа.'
  })
  @ApiParam({
    name: 'id',
    description: 'Уникальный ID заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiBody({
    type: AddOrderCommentDto,
    description: 'Комментарий администратора'
  })
  @ApiResponse({
    status: 200,
    description: 'Комментарий добавлен',
    type: OrderResponse
  })
  @ApiResponse({ status: 400, description: 'Пустой комментарий' })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  @HttpCode(HttpStatus.OK)
  async addComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() addCommentDto: AddOrderCommentDto
  ) {
    // Получаем реального администратора из базы данных
    const adminUser = await this.prismaService.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!adminUser) {
      throw new Error('Администратор не найден');
    }

    // TODO: Получать данные администратора из JWT токена
    const authorId = adminUser.id;
    const authorName = adminUser.name;
    return this.ordersService.addComment(id, addCommentDto.comment, authorId, authorName);
  }

  @Delete(':id')
  @Roles('ADMIN')  // Только администраторы могут удалять заказы
  @ApiOperation({
    summary: 'Удалить заказ',
    description: '⚠️ ТОЛЬКО ДЛЯ ADMIN. Удаляет заказ из системы. Нельзя удалить завершенные заказы. Используется для удаления ошибочно созданных или отмененных заказов.'
  })
  @ApiParam({
    name: 'id',
    description: 'Уникальный ID заказа',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: 200,
    description: 'Заказ успешно удален'
  })
  @ApiResponse({ status: 400, description: 'Нельзя удалить завершенный заказ' })
  @ApiResponse({ status: 403, description: 'Доступ запрещен (требуется роль ADMIN)' })
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.delete(id);
  }
}