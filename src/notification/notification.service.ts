import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateNotificationDto } from './dto/create.dto';
import { UpdateNotificationDto } from './dto/update.dto';
import { MailService } from 'src/mail/mail.service';
import { orderNotificationRows } from './order-notification-rows';

@Injectable()
export class NotificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async create(dto: CreateNotificationDto) {
    let message = dto.message;
    if (
      dto.theme === 'Новый заказ' &&
      typeof message['Номер заказа'] === 'string'
    ) {
      const order = await this.prisma.order.findUnique({
        where: { orderNumber: message['Номер заказа'] },
        include: { items: { include: { product: true } }, delivery: true },
      });
      if (order) message = { ...message, ...orderNotificationRows(order) };
    }
    const notification = await this.prisma.notification.create({
      data: { ...dto, message },
    });

    await this.mailService.sendMail({
      to: [
        'kiptilaya@a-dat.ru',
        'potolkuem13@gmail.com',
        'makarova@a-dat.ru',
        'budanov@a-dat.ru',
      ],
      subject: dto.theme,
      html: this.objectToHtml(message),
      noReply: true,
    });

    return notification;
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

  private objectToHtml(message: Record<string, any>): string {
    const escapeHtml = (value: unknown) =>
      String(value ?? '-')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    return `
    <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse;">
      ${Object.entries(message)
        .map(
          ([key, value]) => `
            <tr>
              <td><b>${escapeHtml(key)}</b></td>
              <td>${escapeHtml(value)}</td>
            </tr>
          `,
        )
        .join('')}
    </table>
  `;
  }
}
