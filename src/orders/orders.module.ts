import { Module, forwardRef } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { PublicOrdersController } from './public-orders.controller';
import { OrdersRepository } from './repositories/orders.repository';
import { PromoCodesModule } from '../promo-codes/promo-codes.module';

@Module({
  imports: [PrismaModule, forwardRef(() => PromoCodesModule)],
  controllers: [OrdersController, PublicOrdersController],
  providers: [OrdersService, OrdersRepository, PrismaService],
  exports: [OrdersService, OrdersRepository],
})
export class OrdersModule {}
