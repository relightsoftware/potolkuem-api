import { Body, Controller, Post } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketRequest } from './dto/tickets.dto';

@Controller()
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  public async create(@Body() dto: CreateTicketRequest) {
    return await this.ticketsService.create(dto);
  }
}
