import { Module } from '@nestjs/common';
import { KitService } from './kit.service';
import { KitController } from './kit.controller';
import { BoxPackingService } from './box-packing.service';

@Module({
  controllers: [KitController],
  providers: [KitService, BoxPackingService],
  exports: [KitService],
})
export class KitModule {}
