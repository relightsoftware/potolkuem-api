import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEventRequest, OrderTicketRequst } from './dto/events.dto';
import { TicketsService } from './tickets/tickets.service';

@Injectable()
export class EventsService {
  public constructor(private readonly prismaService: PrismaService) {}

  public async findAll() {
    return await this.prismaService.event.findMany({
      include: {
        game: {
          include: {
            product: true,
          },
        },
        host: true,
        location: true,
        tickets: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  public async create(dto: CreateEventRequest) {
    return await this.prismaService.event.create({
      data: {
        startDate: dto.startDate,
        endDate: dto.endDate,
        price: dto.price,
        maxTickets: dto.maxTickets,
        game: {
          connect: {
            id: dto.gameId,
          },
        },
        ...(dto.hostId
          ? {
              host: {
                connect: {
                  id: dto.hostId,
                },
              },
            }
          : {}),
        location: {
          connect: {
            id: dto.locationId,
          },
        },
      },
    });
  }

  public async delete(id: string) {
    const event = await this.prismaService.event.findUnique({
      where: {
        id,
      },
    });

    if (!event) throw new NotFoundException('Событие не найдено');

    return await this.prismaService.event.delete({
      where: {
        id,
      },
    });
  }
}
