import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { KitService } from './kit.service';
import { CalculateDto } from './dto/calculate.dto';

@Controller('kit')
export class KitController {
  constructor(private readonly kitService: KitService) {}

  @Get('cities')
  async getCities(@Query('name') name: string) {
    return await this.kitService.getCities(name);
  }

  @Get('points')
  async getPoints(@Query('code') code: string) {
    return await this.kitService.getPoints(code);
  }

  @Post('calculate')
  async calculate(@Body() dto: CalculateDto) {
    return await this.kitService.calculate(dto);
  }

  @Post('create')
  async create(@Body('orderId') orderId: string) {
    return await this.kitService.create(orderId);
  }
}
