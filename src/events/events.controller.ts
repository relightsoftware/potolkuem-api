import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventRequest, OrderTicketRequst } from './dto/events.dto';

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

  @Delete(':id')
  public async delete(@Param('id') id: string) {
    return await this.eventsService.delete(id);
  }
}
