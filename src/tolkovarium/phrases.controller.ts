import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PhrasesService } from './phrases.service';
import {
  CreatePhraseDto,
  UpdatePhraseDto,
  GetPhrasesDto,
  PaginatedResponse,
  Phrase,
} from './tolkovarium.types';

@Controller('phrases')
export class PhrasesController {
  constructor(private phrasesService: PhrasesService) {}

  @Get()
  async findAll(
    @Query('gameId') gameId?: string,
    @Query('gameSlug') gameSlug?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<PaginatedResponse<Phrase>> {
    const params: GetPhrasesDto = {
      gameId: gameId ? Number(gameId) : undefined,
      gameSlug,
      search,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    };
    return this.phrasesService.findAll(params);
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<Phrase> {
    return this.phrasesService.findById(Number(id));
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(@Body() data: CreatePhraseDto): Promise<Phrase> {
    return this.phrasesService.create(data);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  async update(
    @Param('id') id: string,
    @Body() data: UpdatePhraseDto,
  ): Promise<Phrase> {
    return this.phrasesService.update(Number(id), data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  async delete(@Param('id') id: string): Promise<Phrase> {
    return this.phrasesService.delete(Number(id));
  }
}

