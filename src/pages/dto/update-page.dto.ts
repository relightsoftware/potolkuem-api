import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsOptional, IsObject } from 'class-validator';
import { Transform } from 'class-transformer';
import { CreatePageDto } from './create-page.dto';

export class UpdatePageDto extends PartialType(
  OmitType(CreatePageDto, ['pageType'] as const)
) {}

export class UpdatePageSEODto {
  @IsOptional()
  @IsObject()
  seoSettings?: {
    metaTitle?: string;
    metaDescription?: string;
    urlSlug?: string;
    altTags?: Record<string, string>;
    isIndexable?: boolean;
  };
}

export class UpdatePageSEOSettingsDto {
  @IsOptional()
  metaTitle?: string;

  @IsOptional()
  metaDescription?: string;

  @IsOptional()
  urlSlug?: string;

  @IsOptional()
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
  isIndexable?: boolean;
}
