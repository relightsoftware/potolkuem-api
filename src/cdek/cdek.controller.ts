import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CdekService } from './cdek.service';
import { CalculateDto } from './dto/calculate.dto';

@Controller('cdek')
export class CdekController {
  constructor(private readonly cdekService: CdekService) {}

  @Get('cities')
  async getCities(@Query('name') name: string) {
    return await this.cdekService.getCities(name);
  }

  @Get('deliverypoints')
  async getDeliveryPoints(@Query('cityCode') cityCode: string) {
    return await this.cdekService.getDeliveryPoints(cityCode);
  }

  @Post('calculate')
  async calculate(@Body() dto: CalculateDto) {
    return await this.cdekService.calculate(dto);
  }

  @Post('create')
  async create(@Body() dto: any) {
    console.log(dto);
    return await this.cdekService.create(dto.orderId);
  }
}
