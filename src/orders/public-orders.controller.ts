import { Controller, Post, Body, Get, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponse } from './responses/order.response';

@ApiTags('Public Orders (Публичные заказы)')
@Controller('orders')
export class PublicOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({
    summary: 'Создать заказ',
    description: 'Создает новый заказ через публичное API. Используется на фронтенде для оформления заказов.'
  })
  @ApiResponse({
    status: 201,
    description: 'Заказ успешно создан',
    type: OrderResponse
  })
  @ApiResponse({ status: 400, description: 'Неверные данные запроса или некорректная сумма' })
  async create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Получить заказ по ID',
    description: 'Возвращает информацию о заказе по его ID. Используется для отслеживания статуса заказа.'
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
  @ApiResponse({ status: 404, description: 'Заказ не найден' })
  findOne(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  @Get('number/:orderNumber')
  @ApiOperation({
    summary: 'Получить заказ по номеру',
    description: 'Возвращает заказ по его номеру. Используется для отслеживания заказа по номеру.'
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
}
