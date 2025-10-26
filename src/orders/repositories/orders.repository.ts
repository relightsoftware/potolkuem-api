import { Injectable } from '@nestjs/common';
import { Prisma, OrderStatus, DeliveryMethod, PaymentMethod } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto, OrderItemDto } from '../dto/create-order.dto';
import { UpdateOrderDto, AdminCommentDto } from '../dto/update-order.dto';

export interface OrderFilters {
  search?: string;
  status?: OrderStatus;
  deliveryMethod?: DeliveryMethod;
  paymentMethod?: PaymentMethod;
  dateFrom?: string;
  dateTo?: string;
  processedBy?: string;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}

@Injectable()
export class OrdersRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateOrderDto, discount: number = 0, promoCodeId?: string): Promise<any> {
    const orderNumber = await this.generateOrderNumber();
    
    return this.prisma.$transaction(async (prisma) => {
      // Создаем заказ
      const order = await prisma.order.create({
        data: {
          orderNumber,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail,
          deliveryAddress: data.deliveryAddress,
          deliveryMethod: data.deliveryMethod,
          paymentMethod: data.paymentMethod,
          totalAmount: data.totalAmount,
          discount,
          promoCode: data.promoCode?.toUpperCase(),
          promoCodeId,
          status: OrderStatus.PENDING,
          adminComments: [],
        },
      });

      // Создаем элементы заказа
      const orderItems = await Promise.all(
        data.items.map(item =>
          prisma.orderItem.create({
            data: {
              orderId: order.id,
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            },
          })
        )
      );

      // Если применен промокод - увеличиваем счетчик использований
      if (promoCodeId) {
        await prisma.promoCode.update({
          where: { id: promoCodeId },
          data: {
            usedCount: {
              increment: 1
            }
          }
        });
      }

      // Возвращаем базовый заказ
      return {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        deliveryAddress: order.deliveryAddress,
        deliveryMethod: order.deliveryMethod,
        paymentMethod: order.paymentMethod,
        totalAmount: order.totalAmount,
        discount: order.discount,
        promoCode: order.promoCode,
        status: order.status,
        items: orderItems.map(item => ({
          id: item.id,
          quantity: item.quantity,
          price: item.price,
          productId: item.productId
        })),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      };
    });
  }

  async findMany(
    page = 1,
    limit = 10,
    filters: OrderFilters = {}
  ): Promise<{ data: any[]; total: number }> {
    const skip = (page - 1) * limit;
    
    const where: Prisma.OrderWhereInput = {};

    // Поиск по номеру заказа, имени или email
    if (filters.search) {
      where.OR = [
        { orderNumber: { contains: filters.search, mode: 'insensitive' } },
        { customerName: { contains: filters.search, mode: 'insensitive' } },
        { customerEmail: { contains: filters.search, mode: 'insensitive' } },
        { customerPhone: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Фильтр по статусу
    if (filters.status) {
      where.status = filters.status;
    }

    // Фильтр по способу доставки
    if (filters.deliveryMethod) {
      where.deliveryMethod = filters.deliveryMethod;
    }

    // Фильтр по способу оплаты
    if (filters.paymentMethod) {
      where.paymentMethod = filters.paymentMethod;
    }

    // Фильтр по дате создания
    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) {
        where.createdAt.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        where.createdAt.lte = new Date(filters.dateTo);
      }
    }

    // Фильтр по обрабатывающему администратору
    if (filters.processedBy) {
      where.processedById = filters.processedBy;
    }

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  packagingFaceImage: true,
                },
              },
            },
          },
          processedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string): Promise<any | null> {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                packagingFaceImage: true,
              },
            },
          },
        },
        processedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findByOrderNumber(orderNumber: string): Promise<any | null> {
    return this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                packagingFaceImage: true,
              },
            },
          },
        },
        processedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async update(id: string, data: UpdateOrderDto): Promise<any> {
    const updateData: Prisma.OrderUpdateInput = {
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail,
      deliveryAddress: data.deliveryAddress,
      deliveryMethod: data.deliveryMethod,
      paymentMethod: data.paymentMethod,
      updatedAt: new Date(),
    };

    return this.prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                packagingFaceImage: true,
              },
            },
          },
        },
        processedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: OrderStatus, processedById?: string): Promise<any> {
    return this.prisma.order.update({
      where: { id },
      data: { 
        status, 
        processedById,
        updatedAt: new Date() 
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                packagingFaceImage: true,
              },
            },
          },
        },
        processedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async addComment(id: string, comment: string, authorId: string, authorName: string): Promise<any> {
    // Получаем текущие комментарии
    const order = await this.prisma.order.findUnique({
      where: { id },
      select: { adminComments: true },
    });

    const existingComments = (order?.adminComments as unknown as AdminCommentDto[]) || [];
    const newComment: AdminCommentDto = {
      comment,
      author: authorName,
      createdAt: new Date().toISOString(),
    };

    const updatedComments = [...existingComments, newComment];

    return this.prisma.order.update({
      where: { id },
      data: { 
        adminComments: updatedComments as unknown as Prisma.InputJsonValue,
        updatedAt: new Date() 
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                packagingFaceImage: true,
              },
            },
          },
        },
        processedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<any> {
    return this.prisma.order.delete({
      where: { id },
    });
  }

  async getStats(): Promise<OrderStats> {
    const [
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      cancelledOrders,
      revenue,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
      this.prisma.order.count({ where: { status: OrderStatus.PROCESSING } }),
      this.prisma.order.count({ where: { status: OrderStatus.COMPLETED } }),
      this.prisma.order.count({ where: { status: OrderStatus.CANCELLED } }),
      this.prisma.order.aggregate({
        _sum: {
          totalAmount: true,
        },
        where: { 
          status: { 
            not: OrderStatus.CANCELLED 
          } 
        },
      }),
    ]);

    const totalRevenue = revenue._sum.totalAmount || 0;
    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    return {
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue,
      averageOrderValue,
    };
  }

  private async generateOrderNumber(): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Находим последний заказ за сегодня
    const lastOrder = await this.prisma.order.findFirst({
      where: {
        orderNumber: {
          startsWith: `ORD-${dateStr}-`,
        },
      },
      orderBy: {
        orderNumber: 'desc',
      },
    });

    let nextNumber = 1;
    if (lastOrder) {
      const lastNumber = parseInt(lastOrder.orderNumber.split('-').pop() || '0');
      nextNumber = lastNumber + 1;
    }

    return `ORD-${dateStr}-${nextNumber.toString().padStart(3, '0')}`;
  }
}
