import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEventRequest, UpdateEventRequest } from './dto/events.dto';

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
        // Pending and failed payments must not consume event capacity.
        tickets: {
          where: {
            status: 'SUCCESS',
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  public async create(dto: CreateEventRequest) {
    return await this.prismaService.event.create({
      data: this.buildCreateEventData(dto),
    });
  }

  public async update(id: string, dto: UpdateEventRequest) {
    const event = await this.prismaService.event.findUnique({
      where: {
        id,
      },
    });

    if (!event) throw new NotFoundException('Событие не найдено');

    return await this.prismaService.event.update({
      where: {
        id,
      },
      data: this.buildUpdateEventData(dto),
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

  private buildBaseEventData(dto: CreateEventRequest | UpdateEventRequest) {
    const dates = this.getEventDates(dto);

    return {
      ...dates,
      isMonthly: dto.isMonthly ?? false,
      price: dto.price ?? null,
      maxTickets: dto.maxTickets ?? null,
      eventImage: dto.eventImage?.trim() || null,
      game: {
        connect: {
          id: dto.gameId,
        },
      },
      location: {
        connect: {
          id: dto.locationId,
        },
      },
    };
  }

  private getEventDates(dto: CreateEventRequest | UpdateEventRequest) {
    if (!dto.isMonthly) {
      return {
        startDate: dto.startDate,
        endDate: dto.endDate,
      };
    }

    const selectedDate = new Date(dto.startDate);
    const startDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth(),
        1,
        selectedDate.getUTCHours(),
        selectedDate.getUTCMinutes(),
      ),
    );
    const selectedEndDate = new Date(dto.endDate);
    const endDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth() + 1,
        1,
        selectedEndDate.getUTCHours(),
        selectedEndDate.getUTCMinutes(),
      ),
    );

    return { startDate, endDate };
  }

  private buildCreateEventData(dto: CreateEventRequest) {
    return {
      ...this.buildBaseEventData(dto),
      ...(dto.hostId?.trim()
        ? {
            host: {
              connect: {
                id: dto.hostId,
              },
            },
          }
        : {}),
    };
  }

  private buildUpdateEventData(dto: UpdateEventRequest) {
    return {
      ...this.buildBaseEventData(dto),
      host: dto.hostId?.trim()
        ? {
            connect: {
              id: dto.hostId,
            },
          }
        : {
            disconnect: true,
          },
    };
  }
}
