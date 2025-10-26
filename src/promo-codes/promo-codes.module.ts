import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PromoCodesService } from './promo-codes.service';
import { PromoCodesController } from './promo-codes.controller';
import { PublicPromoCodesController } from './public-promo-codes.controller';
import { PromoCodesRepository } from './repositories/promo-codes.repository';

@Module({
  imports: [PrismaModule],
  controllers: [PromoCodesController, PublicPromoCodesController],
  providers: [PromoCodesService, PromoCodesRepository],
  exports: [PromoCodesService, PromoCodesRepository],
})
export class PromoCodesModule {}

