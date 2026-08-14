import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateHostRequest, UpdateHostRequest } from './dto/hosts.dto';

@Injectable()
export class HostsService {
  public constructor(private readonly prismaService: PrismaService) {}

  public async findAll() {
    return await this.prismaService.host.findMany();
  }

  public async findOne(id: string) {
    return await this.prismaService.host.findUnique({
      where: {
        id,
      },
    });
  }

  public async create(dto: CreateHostRequest) {
    return await this.prismaService.host.create({
      data: {
        avatar: dto.avatar?.trim() || null,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
      },
    });
  }

  public async update(id: string, dto: UpdateHostRequest) {
    const game = await this.prismaService.host.findUnique({
      where: {
        id,
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    return await this.prismaService.host.update({
      where: {
        id,
      },
      data: {
        avatar: dto.avatar?.trim() || null,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
      },
    });
  }

  public async delete(id: string) {
    const game = await this.prismaService.host.findUnique({
      where: {
        id,
      },
    });

    if (!game) throw new NotFoundException('Игра не найдена');

    return await this.prismaService.host.delete({
      where: {
        id,
      },
    });
  }
}
