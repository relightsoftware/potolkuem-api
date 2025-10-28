import { Injectable, NotFoundException } from '@nestjs/common';
import { GamesRepository } from './repositories/games.repository';
import { PhrasesRepository } from './repositories/phrases.repository';
import {
  CreateGameDto,
  UpdateGameDto,
  Game,
  GameWithPhrasesCount,
} from './tolkovarium.types';

@Injectable()
export class GamesService {
  constructor(
    private gamesRepo: GamesRepository,
    private phrasesRepo: PhrasesRepository,
  ) {}

  async findAll(): Promise<GameWithPhrasesCount[]> {
    return this.gamesRepo.findAll();
  }

  async findBySlug(slug: string): Promise<Game> {
    const game = await this.gamesRepo.findBySlug(slug);
    if (!game) {
      throw new NotFoundException(`Игра с slug "${slug}" не найдена`);
    }
    return game;
  }

  async findById(id: number): Promise<Game> {
    const game = await this.gamesRepo.findById(id);
    if (!game) {
      throw new NotFoundException(`Игра с ID ${id} не найдена`);
    }
    return game;
  }

  async create(data: CreateGameDto): Promise<Game> {
    return this.gamesRepo.create(data);
  }

  async update(id: number, data: UpdateGameDto): Promise<Game> {
    await this.findById(id); // Проверка существования
    return this.gamesRepo.update(id, data);
  }

  async delete(id: number): Promise<Game> {
    await this.findById(id); // Проверка существования
    return this.gamesRepo.delete(id);
  }
}

