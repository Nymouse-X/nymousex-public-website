export type BlogCategory =
  | 'AI & Bisnis Digital'
  | 'Tutorial & Tools'
  | 'Ads & Growth'
  | 'Arsip & Linux';

export type BlogTemplateType = 'tutorial' | 'case-study' | 'listicle';

/**
 * ID template artikel. Selain 3 template klasik, tersedia library 50+
 * template variasi (lihat `src/data/blogTemplates.ts`).
 */
export type BlogTemplateId = string;

export type BlogStatus = 'published' | 'draft';

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  category: BlogCategory;
  status: BlogStatus;
  templateType: BlogTemplateId;
  coverImage?: string;
  contentMarkdown: string;
  ctaBoxTitle?: string;
  ctaBoxDescription?: string;
  ctaBoxButtonLabel?: string;
  relatedProductId?: string;
  views: number;
  readTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  isFeatured?: boolean;
  isArchiveImport?: boolean;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'AI & Bisnis Digital',
  'Tutorial & Tools',
  'Ads & Growth',
  'Arsip & Linux',
];

export const BLOG_TEMPLATE_LABELS: Record<BlogTemplateType, string> = {
  tutorial: 'Tutorial & Panduan',
  'case-study': 'Studi Kasus / Bedah Produk',
  listicle: 'Listicle / Tips Cepat',
};

export function slugifyBlogTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 72) || `artikel-${Date.now().toString(36)}`
  );
}

export function estimateReadTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}
