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
import { EventsModule } from './events/events.module';
import { RouterModule } from '@nestjs/core';
import { GamesModule } from './events/games/games.module';
import { HostsModule } from './events/hosts/hosts.module';
import { LocationsModule } from './events/locations/locations.module';
import { TicketsModule } from './events/tickets/tickets.module';
import { MailModule } from './mail/mail.module';
import { KitModule } from './kit/kit.module';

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
    EventsModule,
    RouterModule.register([
      {
        path: 'events',
        module: EventsModule,
        children: [
          {
            path: 'games',
            module: GamesModule,
          },
          {
            path: 'hosts',
            module: HostsModule,
          },
          {
            path: 'locations',
            module: LocationsModule,
          },
          {
            path: 'tickets',
            module: TicketsModule,
          },
        ],
      },
    ]),
    MailModule,
    KitModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
