import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PagesService } from './pages.service';
import { PagesController } from './pages.controller';
import { PagesRepository } from './repositories/pages.repository';

@Module({
  imports: [PrismaModule],
  controllers: [PagesController],
  providers: [PagesService, PagesRepository],
  exports: [PagesService, PagesRepository],
})
export class PagesModule {}
