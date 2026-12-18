/**
 * Service: generateBlogArticleContent
 *
 * Dipisahkan sebagai modul service independen agar:
 * 1. Berjalan langsung & bebas error di mode prototype client-side.
 * 2. Siap dihubungkan ke Gemini API route di Vercel (via env `VITE_BLOG_GENERATOR_API`)
 *    tanpa merombak UI Admin Dashboard maupun Blog Editor.
 * 3. Memakai library 50+ template (`src/data/blogTemplates.ts`) sehingga
 *    artikel harian tidak terasa berulang.
 */

import {
  BLOG_ARTICLE_TEMPLATES,
  BlogArticleTemplate,
} from '../data/blogTemplates';
import {
  BlogArticle,
  BlogCategory,
  BlogTemplateType,
  estimateReadTimeMinutes,
  slugifyBlogTitle,
} from '../data/blogTypes';
import { createBlockId, formatRupiah, ManagedProduct } from '../data/productTypes';
import {
  composeArticle,
  resolveTemplate,
  shortProductName,
} from './blogArticleComposer';

export interface GenerateBlogArticleInput {
  product: ManagedProduct;
  /** Template ID dari library 50+ template (opsional). */
  templateId?: string;
  /** Template legacy (tutorial / case-study / listicle) — tetap didukung. */
  templateType?: BlogTemplateType;
  primaryKeyword?: string;
  /** Sumber berita bila artikel dibuat dari panel saran berita. */
  newsSeed?: {
    title: string;
    source: string;
    url: string;
    summary: string;
    suggestedKeyword?: string;
  };
}

export interface GeneratedBlogArticleResult {
  article: BlogArticle;
  source: 'local-seo-generator' | 'vercel-gemini-api';
  keywords: string[];
  usedTemplateId: string;
}

export function mapProductCategoryToBlogCategory(product: ManagedProduct): BlogCategory {
  if (product.category === 'Ads & Growth') return 'Ads & Growth';
  if (product.category === 'Claude & Motion' || product.category === 'AI Subscription') {
    return 'Tutorial & Tools';
  }
  return 'AI & Bisnis Digital';
}

/** Mapping template legacy → ID template modern. */
const LEGACY_TEMPLATE_MAP: Record<BlogTemplateType, string> = {
  tutorial: 'tutorial',
  'case-study': 'case-study',
  listicle: 'listicle',
};

export async function generateBlogArticleContent(
  input: GenerateBlogArticleInput
): Promise<GeneratedBlogArticleResult> {
  const { product, templateId, templateType, primaryKeyword, newsSeed } = input;
  const shortName = shortProductName(product);
  const resolvedTemplate: BlogArticleTemplate = resolveTemplate(
    templateId || (templateType ? LEGACY_TEMPLATE_MAP[templateType] : undefined)
  );
  const keyword = (primaryKeyword || newsSeed?.suggestedKeyword || '').trim();

  // Optional Vercel Gemini API route hook
  const apiEndpoint = import.meta.env.VITE_BLOG_GENERATOR_API as string | undefined;
  if (apiEndpoint) {
    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productTitle: product.title,
          productSummary: product.fullDescription || product.summary,
          templateId: resolvedTemplate.id,
          templateType: templateType ?? resolvedTemplate.id,
          primaryKeyword: keyword,
          newsSeed,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          article?: BlogArticle;
          keywords?: string[];
        };
        if (data.article && data.article.title && data.article.contentMarkdown) {
          return {
            article: data.article,
            source: 'vercel-gemini-api',
            keywords: data.article.keywords ?? [],
            usedTemplateId: data.article.templateType || resolvedTemplate.id,
          };
        }
      }
    } catch {
      // Fallback safely to local smart SEO generator
    }
  }

  const blogCategory = mapProductCategoryToBlogCategory(product);
  const priceLabel = product.pricePromo ? formatRupiah(product.pricePromo) : '';

  const composed = composeArticle({
    product,
    template: resolvedTemplate,
    primaryKeyword: keyword || undefined,
    priceLabel,
    newsSeed: newsSeed
      ? {
          title: newsSeed.title,
          source: newsSeed.source,
          url: newsSeed.url,
          summary: newsSeed.summary,
        }
      : undefined,
  });

  const now = new Date().toISOString();
  const slug = `${slugifyBlogTitle(composed.title)}-${Date.now().toString(36).slice(-3)}`;

  const article: BlogArticle = {
    id: createBlockId('blog'),
    title: composed.title,
    slug,
    excerpt: composed.excerpt,
    metaTitle: composed.metaTitle,
    metaDescription: composed.metaDescription,
    keywords: composed.keywords,
    category: blogCategory,
    status: 'published',
    templateType: composed.templateId,
    coverImage: product.darkImage || product.imageUrl || undefined,
    contentMarkdown: composed.contentMarkdown,
    ctaBoxTitle: `Siap Mempraktikkan ${shortName} Hari Ini?`,
    ctaBoxDescription: `Akses panduan lengkap ${product.title} beserta bonus eksklusifnya dengan harga promo ${priceLabel || 'harga promo resmi di Lynk.id'}.`,
    ctaBoxButtonLabel: `Lihat Detail ${shortName}`,
    relatedProductId: product.id,
    views: 1,
    readTimeMinutes: estimateReadTimeMinutes(composed.contentMarkdown),
    publishedAt: now,
    updatedAt: now,
    isFeatured: true,
  };

  return {
    article,
    source: 'local-seo-generator',
    keywords: composed.keywords,
    usedTemplateId: composed.templateId,
  };
}

export { BLOG_ARTICLE_TEMPLATES };
