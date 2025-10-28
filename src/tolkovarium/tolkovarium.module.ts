import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { GamesController } from './games.controller';
import { PhrasesController } from './phrases.controller';
import { GamesService } from './games.service';
import { PhrasesService } from './phrases.service';
import { GamesRepository } from './repositories/games.repository';
import { PhrasesRepository } from './repositories/phrases.repository';

@Module({
  imports: [PrismaModule],
  controllers: [GamesController, PhrasesController],
  providers: [
    GamesService,
    PhrasesService,
    GamesRepository,
    PhrasesRepository,
  ],
  exports: [GamesService, PhrasesService],
})
export class TolkovariumModule {}

