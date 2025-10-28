import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreatePhraseDto,
  UpdatePhraseDto,
  GetPhrasesDto,
  PaginatedResponse,
  Phrase,
} from '../tolkovarium.types';

@Injectable()
export class PhrasesRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(params: GetPhrasesDto): Promise<PaginatedResponse<Phrase>> {
    const {
      gameId,
      gameSlug,
      search,
      page = 1,
      limit = 20,
      isActive,
    } = params;

    const where: any = {};

    // Фильтр по активности (если указан)
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Фильтр по игре
    if (gameId) {
      where.gameId = gameId;
    } else if (gameSlug) {
      where.game = { slug: gameSlug };
    }

    // Поиск по фразе или определению
    if (search) {
      where.OR = [
        { phrase: { contains: search, mode: 'insensitive' } },
        { definition: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.phrase.findMany({
        where,
        include: { game: true },
        orderBy: { order: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.phrase.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: number): Promise<Phrase | null> {
    return this.prisma.phrase.findUnique({
      where: { id },
      include: { game: true },
    });
  }

  async create(data: CreatePhraseDto): Promise<Phrase> {
    return this.prisma.phrase.create({
      data,
      include: { game: true },
    });
  }

  async update(id: number, data: UpdatePhraseDto): Promise<Phrase> {
    return this.prisma.phrase.update({
      where: { id },
      data,
      include: { game: true },
    });
  }

  async delete(id: number): Promise<Phrase> {
    return this.prisma.phrase.delete({
      where: { id },
    });
  }

  async count(gameId?: number): Promise<number> {
    return this.prisma.phrase.count({
      where: gameId ? { gameId } : undefined,
    });
  }
}

