import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PromoCodesRepository, PromoCodeFilters, PromoCodeStats } from './repositories/promo-codes.repository';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';

const WELCOME_PROMO_DISCOUNT = 10;
const WELCOME_PROMO_MAX_USES = 1;

@Injectable()
export class PromoCodesService {
  constructor(private promoCodesRepository: PromoCodesRepository) {}

  async create(createPromoCodeDto: CreatePromoCodeDto) {
    if (createPromoCodeDto.code) {
      const codeExists = await this.promoCodesRepository.checkCodeExists(createPromoCodeDto.code);
      if (codeExists) {
        throw new ConflictException('Промокод с таким кодом уже существует');
      }
    }

    return this.promoCodesRepository.create(createPromoCodeDto);
  }

  async createWelcomePromoCode() {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = this.generateWelcomePromoCode();
      const codeExists = await this.promoCodesRepository.checkCodeExists(code);

      if (!codeExists) {
        return this.promoCodesRepository.create({
          code,
          discount: WELCOME_PROMO_DISCOUNT,
          maxUses: WELCOME_PROMO_MAX_USES,
          isActive: true,
        });
      }
    }

    throw new ConflictException('Не удалось сгенерировать уникальный промокод');
  }

  async findMany(
    page = 1,
    limit = 10,
    filters: PromoCodeFilters = {}
  ): Promise<{ data: any[]; total: number; page: number; limit: number; totalPages: number }> {
    const result = await this.promoCodesRepository.findMany(page, limit, filters);
    const totalPages = Math.ceil(result.total / limit);

    return {
      ...result,
      page,
      limit,
      totalPages,
    };
  }

  async findById(id: string) {
    const promoCode = await this.promoCodesRepository.findById(id);
    
    if (!promoCode) {
      throw new NotFoundException('Промокод не найден');
    }

    return promoCode;
  }

  async findByCode(code: string) {
    const promoCode = await this.promoCodesRepository.findByCode(code);
    
    if (!promoCode) {
      throw new NotFoundException('Промокод не найден');
    }

    return promoCode;
  }

  async validatePromoCode(code: string): Promise<{ valid: boolean; discount?: number; promoCodeId?: string; message?: string }> {
    const promoCode = await this.promoCodesRepository.findByCode(code);

    if (!promoCode) {
      return { valid: false, message: 'Промокод не найден' };
    }

    if (!promoCode.isActive) {
      return { valid: false, message: 'Промокод неактивен' };
    }

    if (promoCode.maxUses > 0 && promoCode.usedCount >= promoCode.maxUses) {
      return { valid: false, message: 'Промокод исчерпал лимит использований' };
    }

    return { 
      valid: true, 
      discount: promoCode.discount,
      promoCodeId: promoCode.id
    };
  }

  async update(id: string, updatePromoCodeDto: UpdatePromoCodeDto) {
    await this.findById(id);

    if (updatePromoCodeDto.code) {
      const codeExists = await this.promoCodesRepository.checkCodeExists(updatePromoCodeDto.code, id);
      if (codeExists) {
        throw new ConflictException('Промокод с таким кодом уже существует');
      }
    }

    return this.promoCodesRepository.update(id, updatePromoCodeDto);
  }

  async toggleStatus(id: string, isActive: boolean) {
    await this.findById(id);
    return this.promoCodesRepository.update(id, { isActive });
  }

  async delete(id: string) {
    await this.findById(id);

    try {
      return await this.promoCodesRepository.delete(id);
    } catch (error) {
      if (error.message && error.message.includes('используется в')) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  async getStats(): Promise<PromoCodeStats> {
    return this.promoCodesRepository.getStats();
  }

  private generateWelcomePromoCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let suffix = '';

    for (let i = 0; i < 8; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return `WELCOME${suffix}`;
  }
}
