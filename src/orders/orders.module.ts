import { Module, forwardRef } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { PublicOrdersController } from './public-orders.controller';
import { OrdersRepository } from './repositories/orders.repository';
import { PromoCodesModule } from '../promo-codes/promo-codes.module';
import { PaymentsModule } from 'src/payments/payments.module';
import { KitModule } from '../kit/kit.module';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => PromoCodesModule),
    forwardRef(() => PaymentsModule),
    KitModule,
  ],
  controllers: [OrdersController, PublicOrdersController],
  providers: [OrdersService, OrdersRepository, PrismaService],
  exports: [OrdersService, OrdersRepository],
})
export class OrdersModule {}
