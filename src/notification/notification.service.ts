import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateNotificationDto } from './dto/create.dto';
import { UpdateNotificationDto } from './dto/update.dto';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateNotificationDto) {
    return await this.prisma.notification.create({
      data: dto,
    });
  }

  async update(id: string, dto: UpdateNotificationDto) {
    const notification = await this.prisma.notification.update({
      where: {
        id,
      },
      data: dto,
    });

    if (!notification) throw new NotFoundException('Notification not found');

    return notification;
  }

  async delete(id: string) {
    const notification = await this.prisma.notification.delete({
      where: {
        id,
      },
    });

    if (!notification) throw new NotFoundException('Notification not found');

    return notification;
  }

  async findOne(id: string) {
    const notification = await this.prisma.notification.findUnique({
      where: {
        id,
      },
    });

    if (!notification) throw new NotFoundException('Notification not found');

    return notification;
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        skip,
        take: limit,
        orderBy: [
          {
            isRead: 'asc',
          },
          {
            createdAt: 'desc',
          },
        ],
      }),
      this.prisma.notification.count(),
    ]);

    const lastPage = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        lastPage,
        currentPage: page,
        perPage: limit,
        prev: page > 1 ? page - 1 : null,
        next: page < lastPage ? page + 1 : null,
      },
    };
  }
}
