import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateGameRequest, UpdateGameRequest } from './dto/games.dto';

@Injectable()
export class GamesService {
  public constructor(private readonly prismaService: PrismaService) {}

  public async findAll() {
    return await this.prismaService.eventGame.findMany({
      include: {
        product: true,
      },
    });
  }

  public async findOne(id: string) {
    return await this.prismaService.eventGame.findUnique({
      where: {
        id,
      },
      include: {
        product: true,
      },
    });
  }

  public async create(dto: CreateGameRequest) {
    return await this.prismaService.eventGame.create({
      data: {
        preview: dto.preview,
        description: dto.description,
        primaryColor: dto.primaryColor,
        secondaryColor: dto.secondaryColor,
        product: {
          connect: {
            id: dto.productId,
          },
        },
      },
    });
  }

  public async update(id: string, dto: UpdateGameRequest) {
    const game = await this.prismaService.eventGame.findUnique({
      where: {
        id,
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    return await this.prismaService.eventGame.update({
      where: {
        id,
      },
      data: dto,
    });
  }

  public async delete(id: string) {
    const game = await this.prismaService.eventGame.findUnique({
      where: {
        id,
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    return await this.prismaService.eventGame.delete({
      where: {
        id,
      },
    });
  }
}
