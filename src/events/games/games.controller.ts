import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { GamesService } from './games.service';
import { CreateGameRequest, UpdateGameRequest } from './dto/games.dto';

@Controller()
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get()
  public async findAll() {
    return await this.gamesService.findAll();
  }

  @Get(':id')
  public async findOne(@Param('id') id: string) {
    return await this.gamesService.findOne(id);
  }

  @Post()
  public async create(@Body() dto: CreateGameRequest) {
    return await this.gamesService.create(dto);
  }

  @Put(':id')
  public async update(@Param('id') id: string, @Body() dto: UpdateGameRequest) {
    return await this.gamesService.update(id, dto);
  }

  @Delete(':id')
  public async delete(@Param('id') id: string) {
    return await this.gamesService.delete(id);
  }
}
