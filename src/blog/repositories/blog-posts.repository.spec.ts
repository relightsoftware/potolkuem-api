import { BlogPostsRepository } from './blog-posts.repository';
import { PrismaService } from '../../prisma/prisma.service';

describe('BlogPostsRepository publication date', () => {
  const originalDate = new Date('2026-01-10T12:00:00Z');
  let post: { status: string; publishedAt: Date | null; title: string };
  let repository: BlogPostsRepository;

  beforeEach(() => {
    post = { status: 'PUBLISHED', publishedAt: originalDate, title: 'Old title' };
    const prisma = {
      blogPost: {
        findUnique: jest.fn(async () => ({ ...post })),
        update: jest.fn(async ({ data }) => Object.assign(post, data)),
      },
    };
    repository = new BlogPostsRepository(prisma as unknown as PrismaService);
  });

  it('keeps an edited article behind a newer publication', async () => {
    const newerDate = new Date('2026-02-10T12:00:00Z');
    await repository.update('old-post', { title: 'Edited title', status: 'PUBLISHED' });

    expect(post.title).toBe('Edited title');
    expect(post.publishedAt).toEqual(originalDate);
    expect(post.publishedAt!.getTime()).toBeLessThan(newerDate.getTime());
  });

  it('assigns a date when publishing a draft for the first time', async () => {
    post.status = 'DRAFT';
    post.publishedAt = null;
    const before = Date.now();

    await repository.update('draft', { status: 'PUBLISHED' });

    expect(post.publishedAt).toBeInstanceOf(Date);
    expect(post.publishedAt!.getTime()).toBeGreaterThanOrEqual(before);
  });

  it('preserves the original date after unpublishing and publishing again', async () => {
    await repository.update('old-post', { status: 'DRAFT' });
    await repository.update('old-post', { status: 'PUBLISHED' });

    expect(post.publishedAt).toEqual(originalDate);
  });
});
