/**
 * Generator artikel blog harian untuk NymouseX.
 *
 * Dipakai GitHub Actions (cron harian) untuk membuat SATU artikel unik per
 * produk aktif per hari. Volume dibatasi dengan sengaja agar tidak memicu
 * penalti "Scaled Content Abuse" dari Google.
 *
 * Jalankan:
 *   npx tsx scripts/generate-daily-articles.ts
 *   npx tsx scripts/generate-daily-articles.ts --dry-run --date=2026-12-18
 *   npx tsx scripts/generate-daily-articles.ts --max=2 --product=meta-ads-reset
 *
 * Flag:
 *   --date=YYYY-MM-DD  Tanggal artikel (default: hari ini UTC)
 *   --dry-run          Tidak menulis file, hanya simulasi
 *   --max=N            Batasi jumlah produk yang diproses
 *   --product=<id>     Hanya proses satu produk
 *   --keyword=<teks>   Override kata kunci utama
 *   --force            Tulis ulang walau file sudah ada
 *   --out-dir=<path>   Folder output (default: content/blog)
 */

import fs from 'node:fs';
import path from 'node:path';
import { DIGITAL_PRODUCTS, DigitalProduct } from '../src/data/marketplaceData.js';
import { getVerifiedPricing } from '../src/data/productPricing.js';
import { BLOG_ARTICLE_TEMPLATES, BlogArticleTemplate } from '../src/data/blogTemplates.js';
import {
  composeArticle,
  formatRupiah,
  shortProductName,
} from '../src/services/blogArticleComposer.js';

// ---------------------------------------------------------------------------
// CLI parsing
// ---------------------------------------------------------------------------

interface CliOptions {
  date: string;
  dryRun: boolean;
  max: number;
  productId?: string;
  keyword?: string;
  force: boolean;
  outDir: string;
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    date: '',
    dryRun: false,
    max: DIGITAL_PRODUCTS.length,
    force: false,
    outDir: path.resolve(process.cwd(), 'content', 'blog'),
  };

  for (const arg of argv) {
    if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--force') options.force = true;
    else if (arg.startsWith('--date=')) options.date = arg.slice('--date='.length);
    else if (arg.startsWith('--max=')) options.max = Number(arg.slice('--max='.length));
    else if (arg.startsWith('--product=')) options.productId = arg.slice('--product='.length);
    else if (arg.startsWith('--keyword=')) options.keyword = arg.slice('--keyword='.length);
    else if (arg.startsWith('--out-dir=')) {
      options.outDir = path.resolve(process.cwd(), arg.slice('--out-dir='.length));
    }
  }

  if (!options.date) options.date = new Date().toISOString().slice(0, 10);
  if (!Number.isFinite(options.max) || options.max <= 0) {
    options.max = DIGITAL_PRODUCTS.length;
  }
  return options;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function escapeYaml(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ').trim()}"`;
}

function slugify(value: string, maxLength = 80): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, maxLength)
      .replace(/-+$/, '') || `artikel-${Date.now().toString(36)}`
  );
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function dayIndex(dateIso: string): number {
  const parsed = Date.parse(`${dateIso}T00:00:00.000Z`);
  if (Number.isNaN(parsed)) return 0;
  return Math.floor(parsed / 86_400_000);
}

function readFieldFromFile(filePath: string, field: string): string | null {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const match = raw.match(new RegExp(`^${field}:\\s*"?([^"\\n]+)"?\\s*$`, 'm'));
    return match?.[1]?.trim() ?? null;
  } catch {
    return null;
  }
}

function listMarkdownFiles(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir)
      .filter((name) => name.toLowerCase().endsWith('.md'))
      .map((name) => path.join(dir, name));
  } catch {
    return [];
  }
}

function mapCategory(product: DigitalProduct): string {
  if (product.category === 'Ads & Growth') return 'Ads & Growth';
  if (product.category === 'Claude & Motion' || product.category === 'AI Subscription') {
    return 'Tutorial & Tools';
  }
  return 'AI & Bisnis Digital';
}

function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

// ---------------------------------------------------------------------------
// Template selection (rotasi deterministik, hindari 7 hari terakhir)
// ---------------------------------------------------------------------------

function selectTemplate(
  product: DigitalProduct,
  date: string,
  usedRecently: Set<string>
): BlogArticleTemplate {
  const total = BLOG_ARTICLE_TEMPLATES.length;
  const base = hashString(product.id) % total;
  const offset = dayIndex(date) % total;

  for (let step = 0; step < total; step += 1) {
    const candidate = BLOG_ARTICLE_TEMPLATES[(base + offset + step) % total];
    if (!candidate) continue;
    if (usedRecently.has(candidate.id)) continue;
    return candidate;
  }

  return BLOG_ARTICLE_TEMPLATES[base % total];
}

function collectRecentTemplateIds(outDir: string, productId: string, date: string): Set<string> {
  const used = new Set<string>();
  const cutoff = dayIndex(date) - 7;
  for (const file of listMarkdownFiles(outDir)) {
    const related = readFieldFromFile(file, 'relatedProductId');
    if (related !== productId) continue;
    const published = readFieldFromFile(file, 'publishedAt');
    const publishedDay = published ? dayIndex(published.slice(0, 10)) : Number.NaN;
    if (Number.isNaN(publishedDay) || publishedDay < cutoff) continue;
    const templateId = readFieldFromFile(file, 'templateId');
    if (templateId) used.add(templateId);
  }
  return used;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const timestamp = `${options.date}T00:00:00.000Z`;

  let products = DIGITAL_PRODUCTS;
  if (options.productId) {
    products = products.filter((product) => product.id === options.productId);
    if (products.length === 0) {
      console.error(
        `[daily] Produk "${options.productId}" tidak ditemukan. Pilihan: ${DIGITAL_PRODUCTS.map((p) => p.id).join(', ')}`
      );
      process.exitCode = 1;
      return;
    }
  }
  products = products.slice(0, options.max);

  if (!options.dryRun) {
    fs.mkdirSync(options.outDir, { recursive: true });
  }

  let written = 0;
  let skipped = 0;
  const writtenFiles: string[] = [];

  for (const product of products) {
    const usedRecently = collectRecentTemplateIds(options.outDir, product.id, options.date);
    const template = selectTemplate(product, options.date, usedRecently);

    const pricing = getVerifiedPricing(product.id);
    const priceLabel = pricing?.promo ? formatRupiah(pricing.promo) : '';

    const composed = composeArticle({
      product,
      template,
      primaryKeyword: options.keyword,
      priceLabel,
    });

    const productName = shortProductName(product);
    const slug = slugify(
      `${productName}-${composed.keywords[0] ?? 'artikel'}-${template.id}-${options.date}`
    );
    const target = path.join(options.outDir, `${slug}.md`);

    if (fs.existsSync(target) && !options.force) {
      skipped += 1;
      console.log(`[daily] skip (exists): ${path.basename(target)}`);
      continue;
    }

    const duplicateForDate = listMarkdownFiles(options.outDir).some((file) => {
      if (readFieldFromFile(file, 'relatedProductId') !== product.id) return false;
      const published = readFieldFromFile(file, 'publishedAt');
      return published ? published.slice(0, 10) === options.date : false;
    });
    if (duplicateForDate && !options.force) {
      skipped += 1;
      console.log(
        `[daily] skip (sudah ada artikel untuk ${product.id} tanggal ${options.date})`
      );
      continue;
    }

    const frontmatter = [
      '---',
      `title: ${escapeYaml(composed.title)}`,
      `slug: ${escapeYaml(slug)}`,
      `excerpt: ${escapeYaml(composed.excerpt)}`,
      `metaTitle: ${escapeYaml(composed.metaTitle)}`,
      `metaDescription: ${escapeYaml(composed.metaDescription)}`,
      'keywords:',
      ...composed.keywords.map((keyword) => `  - ${escapeYaml(keyword)}`),
      `category: ${escapeYaml(mapCategory(product))}`,
      `templateId: ${escapeYaml(composed.templateId)}`,
      `coverImage: ${escapeYaml(product.darkImage || product.imageUrl || '')}`,
      `relatedProductId: ${escapeYaml(product.id)}`,
      `ctaBoxTitle: ${escapeYaml(`Siap Mempraktikkan ${productName} Hari Ini?`)}`,
      `ctaBoxDescription: ${escapeYaml(
        product.summary || `Akses panduan lengkap ${product.title} beserta bonusnya di NymouseX.`
      )}`,
      `ctaBoxButtonLabel: ${escapeYaml(`Lihat Detail ${productName}`)}`,
      `publishedAt: ${escapeYaml(timestamp)}`,
      `updatedAt: ${escapeYaml(timestamp)}`,
      'views: 0',
      `readTimeMinutes: ${estimateReadTime(composed.contentMarkdown)}`,
      'isFeatured: false',
      '---',
      '',
    ].join('\n');

    const finalContent = `${frontmatter}\n${composed.contentMarkdown}\n`;

    if (options.dryRun) {
      console.log(
        `[daily] simulasi: ${product.id} → ${slug} (template: ${composed.templateId})`
      );
      console.log(`         judul: ${composed.title}`);
      continue;
    }

    fs.writeFileSync(target, finalContent, 'utf8');
    written += 1;
    writtenFiles.push(path.relative(process.cwd(), target));
    console.log(
      `[daily] ditulis: ${path.relative(process.cwd(), target)} (template: ${composed.templateId})`
    );
  }

  console.log(
    `[daily] selesai — produk diproses: ${products.length}, ditulis: ${written}, dilewati: ${skipped}`
  );
  if (writtenFiles.length) {
    console.log('[daily] file baru:');
    for (const file of writtenFiles) console.log(`  - ${file}`);
  }
}

main();
