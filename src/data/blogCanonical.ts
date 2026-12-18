/**
 * Tipe & helper untuk konten blog kanonik (berbasis file di `content/blog/`).
 *
 * Sumber kebenaran artikel adalah file markdown di repo, BUKAN localStorage.
 * localStorage hanya dipakai sebagai lapisan override lokal untuk draft &
 * hasil generate dari Admin Portal (agar admin tetap bisa bereksperimen
 * tanpa menyentuh repo).
 */

import { BlogArticle, BlogCategory, BlogStatus } from './blogTypes';

/** Artikel kanonik versi ringkas (tanpa isi markdown) — dipakai untuk daftar & sitemap. */
export interface CanonicalBlogManifestItem {
  slug: string;
  title: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  category: BlogCategory;
  templateId: string;
  coverImage?: string;
  relatedProductId?: string;
  ctaBoxTitle?: string;
  ctaBoxDescription?: string;
  ctaBoxButtonLabel?: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  views: number;
  isFeatured?: boolean;
}

/** Artikel kanonik lengkap (termasuk isi markdown). */
export interface CanonicalBlogArticle extends CanonicalBlogManifestItem {
  contentMarkdown: string;
}

export const CANONICAL_BLOG_INDEX_URL = '/api/blog-index.json';
export const CANONICAL_BLOG_ARTICLE_URL = (slug: string) =>
  `/api/blog/${encodeURIComponent(slug)}.json`;

export function estimateReadTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

/** Mapping artikel kanonik -> model BlogArticle yang dipakai seluruh UI. */
export function canonicalToBlogArticle(item: CanonicalBlogArticle): BlogArticle {
  return {
    id: `canonical-${item.slug}`,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    metaTitle: item.metaTitle,
    metaDescription: item.metaDescription,
    keywords: item.keywords,
    category: item.category,
    status: 'published' as BlogStatus,
    templateType: item.templateId,
    coverImage: item.coverImage,
    contentMarkdown: item.contentMarkdown,
    ctaBoxTitle: item.ctaBoxTitle,
    ctaBoxDescription: item.ctaBoxDescription,
    ctaBoxButtonLabel: item.ctaBoxButtonLabel,
    relatedProductId: item.relatedProductId,
    views: item.views,
    readTimeMinutes: item.readTimeMinutes,
    publishedAt: item.publishedAt,
    updatedAt: item.updatedAt,
    isFeatured: item.isFeatured,
  };
}
