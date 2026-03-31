import { Module } from '@nestjs/common';
import { CdekService } from './cdek.service';
import { CdekController } from './cdek.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CdekController],
  providers: [CdekService],
  exports: [CdekService],
})
export class CdekModule {}
