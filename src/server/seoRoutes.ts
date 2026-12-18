/**
 * Pembuatan `sitemap.xml` & `robots.txt` secara DINAMIS dari data repo.
 *
 * Isi sitemap mencakup:
 *  - halaman statis utama (home, daftar blog),
 *  - halaman detail produk (`/?produk=<id>`),
 *  - SEMUA artikel blog kanonik dari `content/blog/*.md`.
 *
 * Modul ini dipakai oleh Express (Render/Vercel Node runtime) dan oleh
 * script build (`scripts/prerender.ts`) agar hasilnya identik.
 */

import { loadCanonicalManifest } from './blogContent.js';
import {
  getProductUrl,
  getPublishedProductIds,
  getSiteUrl,
  SitemapEntry,
  STATIC_SITE_PAGES,
} from './siteConfig.js';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Kumpulkan seluruh entri sitemap (halaman + produk + artikel). */
export function getSiteMapEntries(siteUrl = getSiteUrl()): SitemapEntry[] {
  const base = siteUrl.replace(/\/+$/, '');
  const entries: SitemapEntry[] = [];

  for (const page of STATIC_SITE_PAGES) {
    entries.push({
      loc: `${base}${page.path}`,
      changefreq: page.changefreq,
      priority: page.priority,
    });
  }

  for (const productId of getPublishedProductIds()) {
    entries.push({
      loc: getProductUrl(productId, base),
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  for (const article of loadCanonicalManifest()) {
    entries.push({
      loc: `${base}/blog/${encodeURIComponent(article.slug)}`,
      lastmod: article.updatedAt || article.publishedAt,
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  return entries;
}

/** Render XML sitemap lengkap (header + urlset). */
export function renderSitemapXml(siteUrl = getSiteUrl()): string {
  const entries = getSiteMapEntries(siteUrl);
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const entry of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
    if (entry.lastmod) {
      const lastmod = new Date(entry.lastmod);
      if (!Number.isNaN(lastmod.getTime())) {
        lines.push(`    <lastmod>${lastmod.toISOString()}</lastmod>`);
      }
    }
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

/**
 * robots.txt dinamis:
 *  - allow crawling halaman publik & artikel,
 *  - block area admin & API internal,
 *  - arahkan crawlers ke sitemap.
 */
export function getRobotsTxt(siteUrl = getSiteUrl()): string {
  const base = siteUrl.replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /blog/',
    'Disallow: /api/',
    'Disallow: /admin',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');
}
