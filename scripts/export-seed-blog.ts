/**
 * Ekspor artikel seed bawaan (src/data/blogStore.ts) menjadi file markdown
 * kanonik di `content/blog/`.
 *
 * Tujuannya: artikel lama yang sudah published ikut ter-render server,
 * masuk sitemap.xml, dan punya URL `/blog/<slug>` yang bisa di-crawl.
 *
 * Jalankan:  npx tsx scripts/export-seed-blog.ts
 * Skrip bersifat idempoten — file yang sudah ada tidak ditimpa kecuali
 * flag `--force` diberikan.
 */

import fs from 'node:fs';
import path from 'node:path';
import { buildSeedBlogArticles } from '../src/data/blogStore.js';
import { BlogArticle } from '../src/data/blogTypes.js';

const OUT_DIR = path.resolve(process.cwd(), 'content', 'blog');
const force = process.argv.includes('--force');

function yamlString(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"`;
}

function toMarkdown(article: BlogArticle): string {
  const lines: string[] = [
    '---',
    `title: ${yamlString(article.title)}`,
    `slug: ${yamlString(article.slug)}`,
    `excerpt: ${yamlString(article.excerpt)}`,
    `metaTitle: ${yamlString(article.metaTitle)}`,
    `metaDescription: ${yamlString(article.metaDescription)}`,
    'keywords:',
    ...article.keywords.map((keyword) => `  - ${yamlString(keyword)}`),
    `category: ${yamlString(article.category)}`,
    `templateId: ${yamlString(article.templateType)}`,
  ];

  if (article.coverImage) lines.push(`coverImage: ${yamlString(article.coverImage)}`);
  if (article.relatedProductId) {
    lines.push(`relatedProductId: ${yamlString(article.relatedProductId)}`);
  }
  if (article.ctaBoxTitle) lines.push(`ctaBoxTitle: ${yamlString(article.ctaBoxTitle)}`);
  if (article.ctaBoxDescription) {
    lines.push(`ctaBoxDescription: ${yamlString(article.ctaBoxDescription)}`);
  }
  if (article.ctaBoxButtonLabel) {
    lines.push(`ctaBoxButtonLabel: ${yamlString(article.ctaBoxButtonLabel)}`);
  }

  lines.push(
    `publishedAt: ${yamlString(article.publishedAt)}`,
    `updatedAt: ${yamlString(article.updatedAt)}`,
    `views: ${article.views ?? 0}`,
    `readTimeMinutes: ${article.readTimeMinutes ?? 5}`,
    `isFeatured: ${article.isFeatured ? 'true' : 'false'}`,
    '---',
    '',
    article.contentMarkdown.trim(),
    ''
  );

  return lines.join('\n');
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const articles = buildSeedBlogArticles();
  let written = 0;
  let skipped = 0;

  for (const article of articles) {
    const target = path.join(OUT_DIR, `${article.slug}.md`);
    if (fs.existsSync(target) && !force) {
      skipped += 1;
      continue;
    }
    fs.writeFileSync(target, toMarkdown(article), 'utf8');
    written += 1;
    console.log(`[export-seed-blog] ditulis: ${path.relative(process.cwd(), target)}`);
  }

  console.log(
    `[export-seed-blog] selesai — ditulis: ${written}, dilewati: ${skipped}, total artikel seed: ${articles.length}`
  );
}

main();
