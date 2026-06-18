import { IsString, IsOptional, IsBoolean, IsObject, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreatePageDto {
  @IsString()
  name: string;

  @IsString()
  path: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsIn(['MAIN', 'ABOUT', 'BLOG', 'JOURNAL', 'BUSINESS', 'CONTACTS', 'TOLKOVARIUM', 'UNIVERSE', 'MEDIA'])
  pageType: 'MAIN' | 'ABOUT' | 'BLOG' | 'JOURNAL' | 'BUSINESS' | 'CONTACTS' | 'TOLKOVARIUM' | 'UNIVERSE' | 'MEDIA';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  metaTitle?: string;

  @IsOptional()
  @IsString()
  metaDescription?: string;

  @IsOptional()
  @IsString()
  urlSlug?: string;

  @IsOptional()
  @IsObject()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return {};
      }
    }
    return value || {};
  })
  altTags?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  isIndexable?: boolean;
}
