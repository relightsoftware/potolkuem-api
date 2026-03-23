import { Controller, Get, Param, Query } from '@nestjs/common';
import { CdekService } from './cdek.service';

@Controller('cdek')
export class CdekController {
  constructor(private readonly cdekService: CdekService) {}

  @Get('cities')
  async getCities(@Query('name') name: string) {
    return await this.cdekService.getCities(name);
  }

  @Get('deliverypoints/:cityCode')
  async getDeliveryPoints(@Param('cityCode') cityCode: string) {
    return await this.cdekService.getDeliveryPoints();
  }
}
