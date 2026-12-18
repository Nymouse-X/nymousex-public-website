/**
 * Prerender artikel blog + sitemap.xml + robots.txt saat build.
 *
 * Dijalankan SETELAH `vite build`:
 *   npm run build  →  vite build && tsx scripts/prerender.ts
 *
 * Hasil yang dihasilkan di folder `dist/`:
 *   - dist/blog/index.html          → shell SPA untuk daftar artikel
 *   - dist/blog/<slug>/index.html   → artikel ter-render server (SEO + No-JS)
 *   - dist/data/blog-index.json     → manifest artikel kanonik
 *   - dist/data/blog/<slug>.json    → isi artikel kanonik
 *   - dist/sitemap.xml              → sitemap dinamis (halaman + produk + artikel)
 *   - dist/robots.txt               → robots dinamis
 *
 * Prerender ini yang membuat URL `/blog/<slug>` punya `<title>`, meta
 * description, Open Graph, canonical, dan JSON-LD `Article` SAAT pertama
 * kali diakses mesin pencari — tanpa harus menunggu JavaScript berjalan.
 */

import fs from 'node:fs';
import path from 'node:path';
import { loadCanonicalArticles } from '../src/server/blogContent.js';
import { renderArticleHtml, renderSiteHtml } from '../src/server/articleRenderer.js';
import { getRobotsTxt, renderSitemapXml } from '../src/server/seoRoutes.js';
import { getSiteUrl } from '../src/server/siteConfig.js';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(filePath: string, content: string): void {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
}

function main(): void {
  if (!fs.existsSync(INDEX_HTML)) {
    console.error('[prerender] dist/index.html tidak ditemukan. Jalankan `vite build` dulu.');
    process.exitCode = 1;
    return;
  }

  const siteUrl = getSiteUrl();
  const baseHtml = fs.readFileSync(INDEX_HTML, 'utf8');
  const articles = loadCanonicalArticles();

  // 0) Homepage + JSON-LD situs (WebSite + Organization).
  writeFile(INDEX_HTML, renderSiteHtml(baseHtml, siteUrl));

  // 1) Shell SPA untuk /blog (supaya URL daftar artikel tidak 404).
  const blogListHtml = renderSiteHtml(
    baseHtml
      .replace(/<title>[\s\S]*?<\/title>/i, '<title>Blog & Tutorial AI, Produk Digital & Linux | NymouseX</title>')
      .replace(
        /<meta\s+name="description"[\s\S]*?\/>/i,
        '<meta name="description" content="Kumpulan artikel panduan membangun produk digital dengan AI, baca data Meta Ads, workflow motion graphic, serta arsip tutorial Linux di NymouseX." />'
      )
      .replace(
        /<meta\s+property="og:title"[\s\S]*?\/>/i,
        '<meta property="og:title" content="Blog & Tutorial AI, Produk Digital & Linux | NymouseX" />'
      ),
    siteUrl
  );
  writeFile(path.join(DIST_DIR, 'blog', 'index.html'), blogListHtml);

  // 2) Artikel ter-render server.
  let rendered = 0;
  for (const article of articles) {
    const html = renderArticleHtml(baseHtml, article, siteUrl);
    writeFile(path.join(DIST_DIR, 'blog', article.slug, 'index.html'), html);
    rendered += 1;
  }

  // 3) Data JSON untuk SPA (manifest + isi artikel).
  writeFile(
    path.join(DIST_DIR, 'data', 'blog-index.json'),
    `${JSON.stringify({ ok: true, siteUrl, articles: articles.map(({ contentMarkdown: _c, ...rest }) => rest) }, null, 2)}\n`
  );
  for (const article of articles) {
    writeFile(
      path.join(DIST_DIR, 'data', 'blog', `${article.slug}.json`),
      `${JSON.stringify({ ok: true, article }, null, 2)}\n`
    );
  }

  // 4) sitemap.xml & robots.txt dinamis.
  writeFile(path.join(DIST_DIR, 'sitemap.xml'), renderSitemapXml(siteUrl));
  writeFile(path.join(DIST_DIR, 'robots.txt'), getRobotsTxt(siteUrl));

  console.log(
    `[prerender] selesai — artikel: ${rendered}, sitemap: ${path.relative(ROOT, path.join(DIST_DIR, 'sitemap.xml'))}, robots: ${path.relative(ROOT, path.join(DIST_DIR, 'robots.txt'))}`
  );
}

main();
