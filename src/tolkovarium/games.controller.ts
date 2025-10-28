import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GamesService } from './games.service';
import {
  CreateGameDto,
  UpdateGameDto,
  Game,
  GameWithPhrasesCount,
} from './tolkovarium.types';

@Controller('games')
export class GamesController {
  constructor(private gamesService: GamesService) {}

  @Get()
  async findAll(): Promise<GameWithPhrasesCount[]> {
    return this.gamesService.findAll();
  }

  @Get(':slug')
  async findBySlug(@Param('slug') slug: string): Promise<Game> {
    return this.gamesService.findBySlug(slug);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(@Body() data: CreateGameDto): Promise<Game> {
    return this.gamesService.create(data);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  async update(
    @Param('id') id: string,
    @Body() data: UpdateGameDto,
  ): Promise<Game> {
    return this.gamesService.update(Number(id), data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  async delete(@Param('id') id: string): Promise<Game> {
    return this.gamesService.delete(Number(id));
  }
}

