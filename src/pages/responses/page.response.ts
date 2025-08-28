export class PageSEOSettingsResponse {
  metaTitle: string;
  metaDescription: string;
  urlSlug: string;
  altTags: Record<string, string>;
  isIndexable: boolean;
}

export class PageResponse {
  id: string;
  name: string;
  path: string;
  title: string;
  description?: string;
  pageType: string;
  isActive: boolean;
  seoSettings: PageSEOSettingsResponse;
  createdAt: string;
  updatedAt: string;
}

export class PaginatedPagesResponse {
  data: PageResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
