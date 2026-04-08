import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { LocationsService } from './locations.service';
import {
  CreateLocationRequest,
  UpdateLocationRequest,
} from './dto/locations.dto';

@Controller()
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get()
  public async findAll() {
    return await this.locationsService.findAll();
  }

  @Get(':id')
  public async findOne(@Param('id') id: string) {
    return await this.locationsService.findOne(id);
  }

  @Post()
  public async create(@Body() dto: CreateLocationRequest) {
    return await this.locationsService.create(dto);
  }

  @Put(':id')
  public async update(
    @Param('id') id: string,
    @Body() dto: UpdateLocationRequest,
  ) {
    return await this.locationsService.update(id, dto);
  }

  @Delete(':id')
  public async delete(@Param('id') id: string) {
    return await this.locationsService.delete(id);
  }
}
