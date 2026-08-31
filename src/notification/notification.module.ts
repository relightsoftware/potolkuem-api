import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MailModule } from 'src/mail/mail.module';
import { PushService } from './push.service';
import { PushController } from './push.controller';

@Module({
  controllers: [NotificationController, PushController],
  providers: [NotificationService, PushService],
  imports: [PrismaModule, MailModule],
})
export class NotificationModule {}
