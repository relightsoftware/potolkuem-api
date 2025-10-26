import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePromoCodeDto } from '../dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from '../dto/update-promo-code.dto';

export interface PromoCodeFilters {
  search?: string;
  isActive?: boolean;
}

export interface PromoCodeStats {
  totalPromoCodes: number;
  activePromoCodes: number;
  inactivePromoCodes: number;
  totalUsages: number;
}

@Injectable()
export class PromoCodesRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePromoCodeDto): Promise<any> {
    const code = data.code || this.generatePromoCode();
    
    return this.prisma.promoCode.create({
      data: {
        code: code.toUpperCase(),
        discount: data.discount,
        maxUses: data.maxUses || 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  async findMany(
    page = 1,
    limit = 10,
    filters: PromoCodeFilters = {}
  ): Promise<{ data: any[]; total: number }> {
    const skip = (page - 1) * limit;
    
    const where: Prisma.PromoCodeWhereInput = {};

    if (filters.search) {
      where.code = { contains: filters.search, mode: 'insensitive' };
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    const [data, total] = await Promise.all([
      this.prisma.promoCode.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.promoCode.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string): Promise<any | null> {
    return this.prisma.promoCode.findUnique({
      where: { id },
    });
  }

  async findByCode(code: string): Promise<any | null> {
    return this.prisma.promoCode.findUnique({
      where: { code: code.toUpperCase() },
    });
  }

  async update(id: string, data: UpdatePromoCodeDto): Promise<any> {
    const updateData: Prisma.PromoCodeUpdateInput = {};

    if (data.code !== undefined) updateData.code = data.code.toUpperCase();
    if (data.discount !== undefined) updateData.discount = data.discount;
    if (data.maxUses !== undefined) updateData.maxUses = data.maxUses;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    return this.prisma.promoCode.update({
      where: { id },
      data: updateData,
    });
  }

  async incrementUsage(id: string): Promise<any> {
    return this.prisma.promoCode.update({
      where: { id },
      data: {
        usedCount: {
          increment: 1
        }
      }
    });
  }

  async delete(id: string): Promise<any> {
    const ordersCount = await this.prisma.order.count({
      where: { promoCodeId: id },
    });

    if (ordersCount > 0) {
      throw new Error(`Нельзя удалить промокод, так как он используется в ${ordersCount} заказе(ах)`);
    }

    return this.prisma.promoCode.delete({
      where: { id },
    });
  }

  async getStats(): Promise<PromoCodeStats> {
    const [
      totalPromoCodes,
      activePromoCodes,
      inactivePromoCodes,
      usagesSum,
    ] = await Promise.all([
      this.prisma.promoCode.count(),
      this.prisma.promoCode.count({ where: { isActive: true } }),
      this.prisma.promoCode.count({ where: { isActive: false } }),
      this.prisma.promoCode.aggregate({
        _sum: {
          usedCount: true,
        },
      }),
    ]);

    return {
      totalPromoCodes,
      activePromoCodes,
      inactivePromoCodes,
      totalUsages: usagesSum._sum.usedCount || 0,
    };
  }

  async checkCodeExists(code: string, excludeId?: string): Promise<boolean> {
    const where: Prisma.PromoCodeWhereInput = { 
      code: code.toUpperCase() 
    };
    
    if (excludeId) {
      where.NOT = { id: excludeId };
    }

    const count = await this.prisma.promoCode.count({ where });
    return count > 0;
  }

  private generatePromoCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}

