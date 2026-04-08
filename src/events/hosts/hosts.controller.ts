import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { HostsService } from './hosts.service';
import { CreateHostRequest, UpdateHostRequest } from './dto/hosts.dto';

@Controller()
export class HostsController {
  constructor(private readonly hostsService: HostsService) {}

  @Get()
  public async findAll() {
    return await this.hostsService.findAll();
  }

  @Get(':id')
  public async findOne(@Param('id') id: string) {
    return await this.hostsService.findOne(id);
  }

  @Post()
  public async create(@Body() dto: CreateHostRequest) {
    return await this.hostsService.create(dto);
  }

  @Put(':id')
  public async update(@Param('id') id: string, @Body() dto: UpdateHostRequest) {
    return await this.hostsService.update(id, dto);
  }

  @Delete(':id')
  public async delete(@Param('id') id: string) {
    return await this.hostsService.delete(id);
  }
}
