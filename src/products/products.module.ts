import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from './products.service';
import { AdminProductsController } from './products.controller';
import { PublicProductsController } from './public-products.controller';
import { ProductsRepository } from './repositories/products.repository';

@Module({
  imports: [PrismaModule],
  controllers: [AdminProductsController, PublicProductsController],
  providers: [ProductsService, ProductsRepository, PrismaService],
  exports: [ProductsService, ProductsRepository],
})
export class ProductsModule {}
