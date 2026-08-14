import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventRequest, UpdateEventRequest } from './dto/events.dto';

@Controller()
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  public async findAll() {
    return await this.eventsService.findAll();
  }

  @Post()
  public async create(@Body() dto: CreateEventRequest) {
    return await this.eventsService.create(dto);
  }

  @Put(':id')
  public async update(@Param('id') id: string, @Body() dto: UpdateEventRequest) {
    return await this.eventsService.update(id, dto);
  }

  @Delete(':id')
  public async delete(@Param('id') id: string) {
    return await this.eventsService.delete(id);
  }
}
