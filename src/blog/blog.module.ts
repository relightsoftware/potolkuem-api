import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { PublicBlogController } from './public-blog.controller';
import { BlogPostsRepository } from './repositories/blog-posts.repository';
import { PushService } from '../notification/push.service';

@Module({
  imports: [PrismaModule],
  controllers: [BlogController, PublicBlogController],
  providers: [BlogService, BlogPostsRepository, PrismaService, PushService],
  exports: [BlogService, BlogPostsRepository],
})
export class BlogModule {}
