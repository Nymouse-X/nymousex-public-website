/**
 * Konfigurasi situs bersama untuk layer server (SEO, sitemap, robots, SSR).
 */

import { DIGITAL_PRODUCTS } from '../data/marketplaceData.js';
import { NewsProductRef } from './newsService.js';

export const DEFAULT_SITE_URL = 'https://nymousex.my.id';

export function getSiteUrl(): string {
  const raw = (process.env.SITE_URL || process.env.APP_URL || DEFAULT_SITE_URL).trim();
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

/** Halaman statis utama yang wajib ada di sitemap. */
export const STATIC_SITE_PAGES: Array<{
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
}> = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/blog', changefreq: 'daily', priority: '0.9' },
];

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
}

/**
 * URL detail produk memakai query param `?produk=<id>` agar tetap bisa
 * di-render server-side dan di-index mesin pencari.
 */
export function getProductUrl(productId: string, siteUrl = getSiteUrl()): string {
  return `${siteUrl}/?produk=${encodeURIComponent(productId)}`;
}

/** Daftar produk aktif (di-publish) untuk sitemap. */
export function getPublishedProductIds(): string[] {
  return DIGITAL_PRODUCTS.map((product) => product.id);
}

/**
 * Kata kunci niche per kategori produk — dipakai filter relevansi berita.
 * Sengaja spesifik agar berita generik tidak lolos.
 */
const CATEGORY_NEWS_KEYWORDS: Record<string, string[]> = {
  'AI Blueprint': [
    'blueprint bisnis digital',
    'membangun produk digital',
    'monetisasi ai',
    'jualan ebook',
    'bisnis produk digital',
  ],
  'Claude & Motion': [
    'motion graphic',
    'animasi ai',
    'claude code',
    'remotion',
    'video ai',
  ],
  'Ads & Growth': ['meta ads', 'iklan online', 'ads manager', 'iklan meta', 'paid ads'],
  'AI Subscription': [
    'google gemini',
    'google ai',
    'langganan ai',
    'gemini ai',
    'model ai',
  ],
};

/** Referensi produk untuk filter relevansi berita. */
export function getNewsProductRefs(): NewsProductRef[] {
  return DIGITAL_PRODUCTS.map((product) => {
    const shortName = product.title.split(/\s+[–—]\s+/)[0]?.trim() || product.title.trim();
    const categoryKeywords = CATEGORY_NEWS_KEYWORDS[product.category] ?? [];
    const keywords = Array.from(
      new Set(
        [shortName, product.title.trim(), ...categoryKeywords]
          .map((value) => value.trim())
          .filter((value) => value.length >= 4)
      )
    );
    return {
      id: product.id,
      title: product.title,
      keywords,
    };
  });
}
