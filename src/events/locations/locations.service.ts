import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateLocationRequest,
  UpdateLocationRequest,
} from './dto/locations.dto';

@Injectable()
export class LocationsService {
  public constructor(private readonly prismaService: PrismaService) {}

  public async findAll() {
    return await this.prismaService.location.findMany();
  }

  public async findOne(id: string) {
    return await this.prismaService.location.findUnique({
      where: {
        id,
      },
    });
  }

  public async create(dto: CreateLocationRequest) {
    return await this.prismaService.location.create({
      data: dto,
    });
  }

  public async update(id: string, dto: UpdateLocationRequest) {
    const game = await this.prismaService.location.findUnique({
      where: {
        id,
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    return await this.prismaService.location.update({
      where: {
        id,
      },
      data: dto,
    });
  }

  public async delete(id: string) {
    const game = await this.prismaService.location.findUnique({
      where: {
        id,
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    return await this.prismaService.location.delete({
      where: {
        id,
      },
    });
  }
}
