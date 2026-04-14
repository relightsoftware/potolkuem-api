import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketRequest } from './dto/tickets.dto';

@Controller()
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  public async fingAllByEventId(@Query('event_id') eventId: string) {
    return await this.ticketsService.findAllByEventId(eventId);
  }

  @Post()
  public async create(@Body() dto: CreateTicketRequest) {
    return await this.ticketsService.create(dto);
  }

  @Get('send')
  public async sendTicket() {
    return await this.ticketsService.sendTicket(null);
  }
}
