import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { BlogPostsRepository } from './repositories/blog-posts.repository';

@Module({
  imports: [PrismaModule],
  controllers: [BlogController],
  providers: [BlogService, BlogPostsRepository, PrismaService],
  exports: [BlogService, BlogPostsRepository],
})
export class BlogModule {}
