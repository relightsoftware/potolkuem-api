import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import configuration from './config/configuration';
import { validate } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { ArticlesModule } from './articles/articles.module';
import { PagesModule } from './pages/pages.module';
import { AuthModule } from './auth/auth.module';
import { BlogModule } from './blog/blog.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { UploadModule } from './upload/upload.module';
import { PromoCodesModule } from './promo-codes/promo-codes.module';
import { TolkovariumModule } from './tolkovarium/tolkovarium.module';
import { NotificationModule } from './notification/notification.module';
import { CdekModule } from './cdek/cdek.module';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
      load: [configuration],
      cache: true,
    }),
    PrismaModule,
    AuthModule,
    ArticlesModule,
    PagesModule,
    BlogModule,
    ProductsModule,
    OrdersModule,
    UploadModule,
    PromoCodesModule,
    TolkovariumModule,
    NotificationModule,
    CdekModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
