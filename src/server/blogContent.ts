/**
 * Loader konten blog kanonik dari file markdown di `content/blog/`.
 *
 * Sumber kebenaran artikel yang ter-publish adalah FILE di repo, bukan
 * localStorage browser. Dengan begitu:
 *  - URL `/blog/<slug>` bisa di-render di server / saat build,
 *  - `sitemap.xml` dan `robots.txt` selalu sinkron dengan isi repo,
 *  - artikel hasil auto-generate harian (GitHub Actions) langsung ter-publish
 *    setelah commit, tanpa perlu deploy ulang manual.
 *
 * Modul ini HANYA dipakai di environment Node (server.ts, script build,
 * GitHub Actions). Jangan di-import dari komponen React.
 */

import fs from 'node:fs';
import path from 'node:path';
import { CanonicalBlogArticle, CanonicalBlogManifestItem } from '../data/blogCanonical.js';

const DEFAULT_CONTENT_DIR = path.resolve(process.cwd(), 'content', 'blog');

export interface BlogContentOptions {
  contentDir?: string;
  /** Loloskan artikel berstatus draft (default: false). */
  includeDrafts?: boolean;
}

interface ParsedFrontmatter {
  data: Record<string, string | number | boolean | string[]>;
  body: string;
}

let cachedArticles: CanonicalBlogArticle[] | null = null;
let cachedDirSignature = '';

/** Tanda tangan direktori supaya cache otomatis invalid saat file berubah. */
function dirSignature(contentDir: string): string {
  try {
    const entries = fs
      .readdirSync(contentDir)
      .filter((name) => name.toLowerCase().endsWith('.md'))
      .sort();
    const stamps = entries.map((name) => {
      const stat = fs.statSync(path.join(contentDir, name));
      return `${name}:${stat.mtimeMs}:${stat.size}`;
    });
    return `${contentDir}|${stamps.join(',')}`;
  } catch {
    return `${contentDir}|missing`;
  }
}

function unescapeYamlString(value: string): string {
  return value
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\\\/g, '\\')
    .trim();
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length > 1) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length > 1)
  ) {
    return unescapeYamlString(trimmed.slice(1, -1));
  }
  return trimmed;
}

/**
 * Parser YAML sederhana — cukup untuk frontmatter artikel NymouseX:
 * key/value tunggal + list sederhana (`- "nilai"`).
 */
export function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---')) {
    return { data: {}, body: normalized };
  }
  const endIndex = normalized.indexOf('\n---', 3);
  if (endIndex === -1) {
    return { data: {}, body: normalized };
  }

  const frontmatterBlock = normalized.slice(3, endIndex);
  const body = normalized.slice(endIndex + 4).replace(/^\n+/, '');

  const data: Record<string, string | number | boolean | string[]> = {};
  let currentListKey: string | null = null;

  for (const rawLine of frontmatterBlock.split('\n')) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentListKey) {
      const existing = data[currentListKey];
      const list = Array.isArray(existing) ? existing : [];
      list.push(stripQuotes(listMatch[1] ?? ''));
      data[currentListKey] = list;
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (!kvMatch) continue;
    const key = kvMatch[1] ?? '';
    const rawValue = (kvMatch[2] ?? '').trim();

    if (rawValue === '') {
      currentListKey = key;
      data[key] = [];
      continue;
    }

    currentListKey = null;
    const lower = rawValue.toLowerCase();
    if (lower === 'true' || lower === 'false') {
      data[key] = lower === 'true';
      continue;
    }
    if (/^-?\d+(\.\d+)?$/.test(rawValue)) {
      data[key] = Number(rawValue);
      continue;
    }
    data[key] = stripQuotes(rawValue);
  }

  return { data, body };
}

function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function toManifestItem(data: Record<string, string | number | boolean | string[]>, body: string): CanonicalBlogManifestItem {
  const slug = asString(data.slug).trim();
  const title = asString(data.title).trim() || slug;
  const excerpt = asString(data.excerpt).trim();
  const publishedAt = asString(data.publishedAt).trim() || new Date(0).toISOString();
  const updatedAt = asString(data.updatedAt).trim() || publishedAt;
  const contentMarkdown = body.trim();

  return {
    slug,
    title,
    excerpt,
    metaTitle: asString(data.metaTitle).trim() || `${title} | NymouseX`,
    metaDescription:
      asString(data.metaDescription).trim() ||
      excerpt.slice(0, 158) ||
      `Artikel panduan dari NymouseX tentang ${title}.`,
    keywords: asStringArray(data.keywords),
    category: (asString(data.category).trim() || 'AI & Bisnis Digital') as CanonicalBlogManifestItem['category'],
    templateId: asString(data.templateId).trim() || 'tutorial',
    coverImage: asString(data.coverImage).trim() || undefined,
    relatedProductId: asString(data.relatedProductId).trim() || undefined,
    ctaBoxTitle: asString(data.ctaBoxTitle).trim() || undefined,
    ctaBoxDescription: asString(data.ctaBoxDescription).trim() || undefined,
    ctaBoxButtonLabel: asString(data.ctaBoxButtonLabel).trim() || undefined,
    publishedAt,
    updatedAt,
    readTimeMinutes: Number(data.readTimeMinutes) || estimateReadTime(contentMarkdown),
    views: Number(data.views) || 0,
    isFeatured: data.isFeatured === true,
  };
}

function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

/** Baca semua artikel kanonik dari direktori konten. */
export function loadCanonicalArticles(options: BlogContentOptions = {}): CanonicalBlogArticle[] {
  const contentDir = options.contentDir ?? DEFAULT_CONTENT_DIR;
  const signature = dirSignature(contentDir);
  if (cachedArticles && signature === cachedDirSignature) {
    return cachedArticles;
  }

  const articles: CanonicalBlogArticle[] = [];
  let files: string[] = [];
  try {
    files = fs
      .readdirSync(contentDir)
      .filter((name) => name.toLowerCase().endsWith('.md'))
      .sort();
  } catch {
    cachedArticles = [];
    cachedDirSignature = signature;
    return cachedArticles;
  }

  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(contentDir, file), 'utf8');
      const { data, body } = parseFrontmatter(raw);
      const manifest = toManifestItem(data, body);
      if (!manifest.slug) continue;
      articles.push({ ...manifest, contentMarkdown: body.trim() });
    } catch (err) {
      console.error(
        `[blogContent] Gagal membaca ${file}:`,
        err instanceof Error ? err.message : 'error'
      );
    }
  }

  articles.sort((a, b) => {
    const aTime = Date.parse(a.publishedAt) || 0;
    const bTime = Date.parse(b.publishedAt) || 0;
    return bTime - aTime;
  });

  cachedArticles = articles;
  cachedDirSignature = signature;
  return articles;
}

/** Manifest (tanpa isi markdown) — untuk sitemap & daftar artikel. */
export function loadCanonicalManifest(
  options: BlogContentOptions = {}
): CanonicalBlogManifestItem[] {
  return loadCanonicalArticles(options).map(({ contentMarkdown: _contentMarkdown, ...rest }) => rest);
}

export function findCanonicalArticle(
  slug: string,
  options: BlogContentOptions = {}
): CanonicalBlogArticle | null {
  const normalized = decodeURIComponent(slug).trim().toLowerCase();
  return (
    loadCanonicalArticles(options).find((article) => article.slug.toLowerCase() === normalized) ??
    null
  );
}

/** Reset cache (dipakai test / script yang menulis file lalu memuat ulang). */
export function resetCanonicalArticlesCache(): void {
  cachedArticles = null;
  cachedDirSignature = '';
}

export { DEFAULT_CONTENT_DIR };
