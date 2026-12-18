/**
 * Server-side rendering halaman artikel `/blog/<slug>`.
 *
 * Menghasilkan dokumen HTML lengkap berisi:
 *  - `<title>` & `<meta name="description">` khusus artikel,
 *  - Open Graph + Twitter Card,
 *  - `<link rel="canonical">`,
 *  - JSON-LD `Article` (+ `BreadcrumbList`),
 *  - isi artikel ter-render server (SEO &No-JS fallback),
 *  - JSON-LD `WebSite` + `Organization` untuk halaman utama.
 */

import { CanonicalBlogArticle } from '../data/blogCanonical.js';
import { markdownToHtml, markdownToPlainText } from './markdownToHtml.js';
import { getSiteUrl } from './siteConfig.js';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function escapeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

/** Style ringkas untuk konten SSR (Tailwind v4 hanya mem-scan file sumber). */
export const SSR_ARTICLE_STYLE = `
.ssr-article-wrap{max-width:760px;margin:0 auto;padding:56px 20px 96px;color:#cbd5e1;font-size:16px;line-height:1.82}
.ssr-article-wrap h1{font-size:clamp(1.75rem,4vw,2.5rem);line-height:1.2;font-weight:800;color:#fff;margin:0 0 12px;letter-spacing:-0.02em}
.ssr-article-meta{display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:12px;color:#94a3b8;margin-bottom:24px}
.ssr-article-wrap h2{font-size:1.5rem;font-weight:800;color:#fff;margin:32px 0 12px;letter-spacing:-0.02em}
.ssr-article-wrap h3{font-size:1.15rem;font-weight:700;color:#fff;margin:24px 0 10px}
.ssr-article-wrap p{margin:16px 0}
.ssr-article-wrap ul,.ssr-article-wrap ol{margin:16px 0;padding-left:22px}
.ssr-article-wrap li{margin:8px 0}
.ssr-article-wrap a{color:#67e8f9}
.ssr-article-wrap code{background:rgba(148,163,184,.16);padding:2px 6px;border-radius:6px;font-family:ui-monospace,Menlo,monospace;font-size:.9em}
.ssr-article-wrap pre{background:#0b0d17;border:1px solid rgba(148,163,184,.2);border-radius:14px;padding:16px;overflow:auto;margin:20px 0}
.ssr-article-wrap pre code{background:none;padding:0}
.ssr-article-wrap blockquote,.ssr-article-wrap .blog-callout{border-left:3px solid #22d3ee;background:rgba(34,211,238,.06);padding:14px 16px;border-radius:0 12px 12px 0;margin:20px 0}
.ssr-article-wrap .blog-callout p{margin:0}
.ssr-article-cta{margin-top:36px;border:1px solid rgba(34,211,238,.3);background:rgba(34,211,238,.07);border-radius:18px;padding:22px}
.ssr-article-cta h3{margin:0 0 8px;font-size:1.05rem;color:#fff}
.ssr-article-cta p{margin:0 0 12px;font-size:.95rem}
.ssr-article-cta a{display:inline-block;background:linear-gradient(135deg,#7c3aed,#22d3ee);color:#06070b;font-weight:800;padding:11px 20px;border-radius:999px;text-decoration:none}
.ssr-article-tag{display:inline-block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#67e8f9;border:1px solid rgba(103,232,249,.35);border-radius:999px;padding:4px 10px;margin-bottom:14px}
@media (max-width:640px){.ssr-article-wrap{padding:36px 16px 72px}}
`;

/** JSON-LD `Article` untuk satu artikel. */
export function buildArticleJsonLd(
  article: CanonicalBlogArticle,
  siteUrl = getSiteUrl()
): Record<string, unknown> {
  const base = siteUrl.replace(/\/+$/, '');
  const url = `${base}/blog/${encodeURIComponent(article.slug)}`;
  const image = article.coverImage
    ? article.coverImage.startsWith('http')
      ? article.coverImage
      : `${base}${article.coverImage}`
    : `${base}/src/assets/images/product_ai_money_blueprint_1797542920969.jpg`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    name: article.title,
    description: article.metaDescription || article.excerpt,
    articleSection: article.category,
    keywords: article.keywords.join(', '),
    inLanguage: 'id-ID',
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    wordCount: article.contentMarkdown.trim().split(/\s+/).filter(Boolean).length,
    timeRequired: `PT${Math.max(2, article.readTimeMinutes)}M`,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: [image],
    author: {
      '@type': 'Organization',
      name: 'NymouseX',
      url: base,
    },
    publisher: {
      '@type': 'Organization',
      name: 'NymouseX',
      url: base,
      logo: {
        '@type': 'ImageObject',
        url: `${base}/src/assets/images/product_studio_web_template_1797542922537.jpg`,
      },
    },
  };
}

/** JSON-LD `BreadcrumbList`. */
export function buildBreadcrumbJsonLd(
  article: CanonicalBlogArticle,
  siteUrl = getSiteUrl()
): Record<string, unknown> {
  const base = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: base },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `${base}/blog/${encodeURIComponent(article.slug)}`,
      },
    ],
  };
}

/** JSON-LD `WebSite` + `Organization` untuk homepage. */
export function buildSiteJsonLd(siteUrl = getSiteUrl()): Record<string, unknown> {
  const base = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: base,
        name: 'NymouseX',
        description:
          'NymouseX Digital Studio — jasa pembuatan website profesional & marketplace produk digital.',
        inLanguage: 'id-ID',
        publisher: { '@type': 'Organization', name: 'NymouseX', url: base },
      },
      {
        '@type': 'Organization',
        '@id': `${base}/#organization`,
        name: 'NymouseX',
        url: base,
        description:
          'Studio digital NymouseX: jasa website, landing page, dan produk digital siap pakai.',
        logo: `${base}/src/assets/images/product_studio_web_template_1797542922537.jpg`,
        sameAs: [],
      },
    ],
  };
}

/** Markup isi artikel (server-rendered). */
export function renderArticleBody(
  article: CanonicalBlogArticle,
  siteUrl = getSiteUrl()
): string {
  const base = siteUrl.replace(/\/+$/, '');
  const bodyHtml = markdownToHtml(article.contentMarkdown);
  const excerpt = article.excerpt || markdownToPlainText(article.contentMarkdown, 200);
  const published = new Date(article.publishedAt);
  const publishedLabel = Number.isNaN(published.getTime())
    ? ''
    : published.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      });

  const ctaHtml = article.ctaBoxTitle
    ? `<div class="ssr-article-cta">
        <h3>${escapeHtml(article.ctaBoxTitle)}</h3>
        ${article.ctaBoxDescription ? `<p>${escapeHtml(article.ctaBoxDescription)}</p>` : ''}
        <a href="${escapeAttr(base)}/#products">${escapeHtml(
          article.ctaBoxButtonLabel || 'Lihat Produk NymouseX'
        )}</a>
      </div>`
    : '';

  return `<div class="ssr-article-wrap">
      <span class="ssr-article-tag">${escapeHtml(article.category)}</span>
      <h1>${escapeHtml(article.title)}</h1>
      <div class="ssr-article-meta">
        <span>${escapeHtml(publishedLabel)}</span>
        <span>•</span>
        <span>${Math.max(2, article.readTimeMinutes)} menit baca</span>
      </div>
      <p><strong>${escapeHtml(excerpt)}</strong></p>
      ${bodyHtml}
      ${ctaHtml}
    </div>`;
}

/**
 * Inject meta tags + JSON-LD + SSR artikel ke dokumen HTML dasar (index.html).
 * Bila dokumen dasar tidak punya `#root`, isi akan disisipkan sebelum `</body>`.
 */
export function renderArticleHtml(
  baseHtml: string,
  article: CanonicalBlogArticle,
  siteUrl = getSiteUrl()
): string {
  const base = siteUrl.replace(/\/+$/, '');
  const url = `${base}/blog/${encodeURIComponent(article.slug)}`;
  const title = article.metaTitle || `${article.title} | NymouseX`;
  const description = article.metaDescription || article.excerpt;
  const image = article.coverImage
    ? article.coverImage.startsWith('http')
      ? article.coverImage
      : `${base}${article.coverImage}`
    : `${base}/src/assets/images/product_ai_money_blueprint_1797542920969.jpg`;

  const headTags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    `<meta name="keywords" content="${escapeAttr(article.keywords.join(', '))}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${escapeAttr(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="NymouseX" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:image" content="${escapeAttr(image)}" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="article:published_time" content="${escapeAttr(article.publishedAt)}" />`,
    `<meta property="article:modified_time" content="${escapeAttr(article.updatedAt || article.publishedAt)}" />`,
    `<meta property="article:section" content="${escapeAttr(article.category)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(image)}" />`,
    `<script type="application/ld+json">${escapeJson(buildArticleJsonLd(article, base))}</script>`,
    `<script type="application/ld+json">${escapeJson(buildBreadcrumbJsonLd(article, base))}</script>`,
    `<style id="ssr-article-style">${SSR_ARTICLE_STYLE}</style>`,
  ].join('\n    ');

  let html = stripBaseSeoTags(baseHtml);

  // Sisipkan seluruh tag SEO artikel sebelum </head>.
  html = html.replace(/<\/head>/i, `    ${headTags}\n  </head>`);

  // Inject isi artikel ter-render server di dalam #root.
  const body = renderArticleBody(article, base);
  if (/<div id="root"><\/div>/i.test(html)) {
    html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${body}</div>`);
  } else if (/<div id="root">[\s\S]*?<\/div>/i.test(html)) {
    html = html.replace(/<div id="root">[\s\S]*?<\/div>/i, `<div id="root">${body}</div>`);
  } else {
    html = html.replace(/<\/body>/i, `    ${body}\n  </body>`);
  }

  return html;
}

/**
 * Buang tag SEO bawaan dari HTML dasar supaya tag artikel yang disisipkan
 * tidak berduplikasi (duplikasi meta description/canonical merusak SEO).
 */
export function stripBaseSeoTags(html: string): string {
  let out = html;
  const patterns: RegExp[] = [
    /<title>[\s\S]*?<\/title>/gi,
    /<meta\s+name="description"[\s\S]*?\/>/gi,
    /<meta\s+name="keywords"[\s\S]*?\/>/gi,
    /<meta\s+name="author"[\s\S]*?\/>/gi,
    /<meta\s+name="robots"[\s\S]*?\/>/gi,
    /<link\s+rel="canonical"[\s\S]*?\/>/gi,
    /<meta\s+property="og:[^"]*"[\s\S]*?\/>/gi,
    /<meta\s+name="twitter:[^"]*"[\s\S]*?\/>/gi,
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi,
    /<!--\s*Open Graph\s*-->/gi,
    /<!--\s*Twitter Card\s*-->/gi,
  ];
  for (const pattern of patterns) {
    out = out.replace(pattern, '');
  }
  // Rapikan baris kosong berlebih di dalam <head> (tag yang dihapus meninggalkan
  // baris kosong), sisakan format body tetap rapi.
  out = out.replace(/<head>([\s\S]*?)<\/head>/i, (_match, head: string) => {
    return `<head>${head.replace(/[ \t]*\n[ \t]*\n+/g, '\n')}</head>`;
  });
  return out.replace(/\n{3,}/g, '\n\n');
}

/** Inject JSON-LD situs (WebSite + Organization) ke homepage. */
export function renderSiteHtml(baseHtml: string, siteUrl = getSiteUrl()): string {
  if (baseHtml.includes('"@type":"WebSite"')) return baseHtml;
  const jsonLd = `<script type="application/ld+json">${escapeJson(
    buildSiteJsonLd(siteUrl)
  )}</script>`;
  return baseHtml.replace(/<\/head>/i, `    ${jsonLd}\n  </head>`);
}
