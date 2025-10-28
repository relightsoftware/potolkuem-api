import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateGameDto,
  UpdateGameDto,
  Game,
  GameWithPhrasesCount,
} from '../tolkovarium.types';

@Injectable()
export class GamesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<GameWithPhrasesCount[]> {
    const games = await this.prisma.game.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { phrases: { where: { isActive: true } } },
        },
      },
    });

    return games.map((game) => ({
      ...game,
      phrasesCount: game._count.phrases,
      _count: undefined,
    })) as any;
  }

  async findBySlug(slug: string): Promise<Game | null> {
    return this.prisma.game.findUnique({
      where: { slug },
    });
  }

  async findById(id: number): Promise<Game | null> {
    return this.prisma.game.findUnique({
      where: { id },
    });
  }

  async create(data: CreateGameDto): Promise<Game> {
    return this.prisma.game.create({
      data,
    });
  }

  async update(id: number, data: UpdateGameDto): Promise<Game> {
    return this.prisma.game.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Game> {
    return this.prisma.game.delete({
      where: { id },
    });
  }
}

