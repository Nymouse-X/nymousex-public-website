/**
 * Composer artikel SEO — dipakai BOTH oleh Admin Blog Generator (browser)
 * dan script generator harian (`scripts/generate-daily-articles.ts`).
 *
 * Modul ini murni (tanpa Node API) sehingga aman di-import di frontend.
 */

import {
  BLOG_ARTICLE_TEMPLATES,
  BlogArticleTemplate,
} from '../data/blogTemplates';
import { DigitalProduct } from '../data/marketplaceData';

export interface ArticleComposerInput {
  product: DigitalProduct;
  template: BlogArticleTemplate;
  /** Override kata kunci utama. Kosong = ambil dari template. */
  primaryKeyword?: string;
  /** Label harga untuk slot {{price}} (contoh: "Rp 99.000"). */
  priceLabel?: string;
  /** Sumber berita (opsional) — dipakai saat artikel dibuat dari berita. */
  newsSeed?: {
    title: string;
    source: string;
    url: string;
    summary: string;
  };
}

export interface ComposedArticle {
  title: string;
  excerpt: string;
  contentMarkdown: string;
  keywords: string[];
  metaTitle: string;
  metaDescription: string;
  templateId: string;
}

/** Kata kunci generik yang ditambahkan ke daftar keyword SEO. */
const GENERIC_KEYWORD = 'produk digital';

/** Kata kunci yang terlalu umum untuk long-tail. */
const STOP_WORDS = new Set([
  'untuk',
  'dari',
  'yang',
  'dan',
  'atau',
  'pada',
  'dengan',
  'tips',
  'panduan',
  'tutorial',
  'checklist',
  'ceklist',
  'contoh',
  'lebih',
  'baik',
  'terbaik',
  'gratis',
  'murah',
]);

export function shortProductName(product: DigitalProduct): string {
  return product.title.split(/\s+[–—]\s+/)[0]?.trim() || product.title.trim();
}

export function formatRupiah(value: number): string {
  return `Rp ${value.toLocaleString('id-ID')}`;
}

/** Ubah frasa topik menjadi bentuk natural di dalam paragraf. */
export function toBodyPhrase(phrase: string): string {
  return phrase
    .split(' ')
    .map((token) =>
      token.length > 1 && token === token.toUpperCase() ? token : token.toLowerCase()
    )
    .join(' ');
}

function fillPattern(pattern: string, values: Record<string, string>): string {
  return pattern.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => values[key] ?? '');
}

function buildProblems(product: DigitalProduct, keyword: string): string {
  const source = product.problemsSolved.length
    ? product.problemsSolved.slice(0, 5)
    : [
        `Belum punya langkah yang jelas untuk mulai mengerjakan ${keyword}`,
        'Informasi tersebar di banyak tempat sehingga sulit menentukan urutan yang benar',
        'Hasil kerja sering tidak konsisten karena tidak ada kerangka yang dipakai berulang',
      ];
  return source.map((item) => `- ${item}`).join('\n');
}

function buildBenefits(product: DigitalProduct, keyword: string): string {
  const source = product.benefits.length
    ? product.benefits.slice(0, 5)
    : [
        `Alur kerja terstruktur untuk memahami ${keyword} dari awal sampai selesai`,
        'Waktu riset berkurang karena urutannya sudah disiapkan',
        'Hasil lebih konsisten dan mudah diulang untuk proyek berikutnya',
      ];
  return source.map((item) => `- ${item}`).join('\n');
}

function buildModules(product: DigitalProduct): string {
  if (!product.modules.length) {
    return '- **Modul inti**: Alur kerja utama yang dibahas bertahap dari awal sampai selesai.';
  }
  return product.modules
    .slice(0, 5)
    .map((module) => `- **${module.code} — ${module.title}**: ${module.summary}`)
    .join('\n');
}

function buildFaq(product: DigitalProduct): string {
  if (!product.faqs.length) {
    return [
      '### Apakah materi ini cocok untuk pemula?',
      'Ya. Materi disusun bertahap sehingga pemula bisa mengikuti tanpa perlu pengalaman khusus.',
      '',
      '### Berapa lama waktu yang dibutuhkan untuk mengikuti materinya?',
      'Sesuaikan dengan ritme belajar Anda. Modul terstruktur membuat Anda bisa progressed tanpa menebak urutan langkah.',
    ].join('\n');
  }
  return product.faqs
    .slice(0, 6)
    .map((faq) => `### ${faq.q}\n${faq.a}`)
    .join('\n\n');
}

/** Susun daftar keyword SEO: 1 utama + 3–5 long-tail + 1 generik. */
export function buildArticleKeywords(
  product: DigitalProduct,
  template: BlogArticleTemplate,
  primaryKeywordOverride?: string
): string[] {
  const productName = shortProductName(product).toLowerCase();
  const primary = (primaryKeywordOverride || template.keywordHints[0] || `${productName} panduan`)
    .toLowerCase()
    .trim();

  const keywords: string[] = [primary];

  for (const hint of template.keywordHints) {
    const normalized = hint.toLowerCase().trim();
    if (!normalized || normalized.length < 3 || normalized.length > 60) continue;
    if (keywords.includes(normalized)) continue;
    keywords.push(normalized);
    if (keywords.length >= 6) break;
  }

  // Wajib ada long-tail yang menyebut produk secara eksplisit.
  const hasProductKeyword = keywords.some((item) => item.includes(productName));
  if (!hasProductKeyword && productName.length > 3) {
    const tail = `belajar ${productName} untuk pemula`;
    if (!keywords.includes(tail)) keywords.push(tail);
  }

  if (!keywords.includes(GENERIC_KEYWORD)) keywords.push(GENERIC_KEYWORD);

  return Array.from(new Set(keywords)).slice(0, 7);
}

/** Judul meta maksimal 65 karakter, dipotong pada batas kata. */
export function buildMetaTitle(title: string): string {
  const suffix = ' | NymouseX';
  if (`${title}${suffix}`.length <= 65) return `${title}${suffix}`;
  const maxBase = 65 - suffix.length - 1;
  const words = title.split(' ');
  let result = '';
  for (const word of words) {
    const candidate = result ? `${result} ${word}` : word;
    if (candidate.length > maxBase) break;
    result = candidate;
  }
  if (!result) result = title.slice(0, maxBase).trimEnd();
  return `${result}…${suffix}`;
}

function buildSections(
  template: BlogArticleTemplate,
  product: DigitalProduct,
  keyword: string,
  topicLower: string
): string {
  const productName = shortProductName(product);
  const detailPool = [
    ...product.modules.map((m) => `${m.title} (${m.summary})`),
    ...product.benefits.slice(0, 3),
    ...product.problemsSolved.slice(0, 2),
  ];

  const sections = template.sectionHeadings.map((heading, index) => {
    const detail = detailPool[index % Math.max(1, detailPool.length)] ?? '';
    const problem = product.problemsSolved[index % Math.max(1, product.problemsSolved.length)];
    const benefit = product.benefits[index % Math.max(1, product.benefits.length)];

    const lead = index === 0 ? `Topik yang kita bahas kali ini adalah ${keyword}. ` : '';
    const paragraphA = `${lead}Sebelum masuk ke bagian “${heading}”, garis besar yang dipakai di sini adalah: ${template.angle} Dengan produk ${productName}, Anda tidak perlu menebak langkah berikutnya karena alurnya sudah dipetakan dari awal.`;
    const paragraphB = detail
      ? `Detail yang paling sering menentukan hasil di bagian ini adalah ${detail}. Posisinya jelas: siapkan bahan yang dibutuhkan, kerjakan satu tahap tanpa tergesa, lalu cek hasilnya sebelum lanjut. Setiap tahap yang selesai membuat langkah berikutnya jauh lebih ringan.`
      : `Gunakan bagian ini sebagai titik balik. Tandai bagian yang sudah selesai, catat hambatan yang muncul, lalu kembali pada satu hambatan itu sampai tuntas sebelum pindah ke tahap berikutnya. Cara ini membuat ${topicLower} dikerjakan dengan urutan, bukan dengan tebakan.`;

    const subPoints = [
      benefit ? `**Yang Anda dapatkan**: ${benefit}` : '',
      problem ? `**Yang perlu diatasi**: ${problem}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const codeBlock =
      index === 1
        ? `\n\n### Checklist Cepat\n\n\`\`\`bash\n# ganti nilai sesuai kebutuhan Anda\nTARGET="${topicLower}"\nDEADLINE="$(date -u +%Y-%m-%d)"\nls -la ./catatan > /dev/null 2>&1 || mkdir -p ./catatan\necho "Target : $TARGET"\necho "Batas  : $DEADLINE"\n\`\`\`\n`
        : '';

    const blockquote =
      index === 2
        ? `\n\n> Tips: Pecah pekerjaan ${topicLower} menjadi tiga langkah kecil — siapkan, kerjakan, periksa. Satu langkah kecil yang selesai hari ini lebih berharga daripada satu rencana besar yang belum dimulai.`
        : '';

    return `## ${heading}\n\n${paragraphA}\n\n${paragraphB}\n\n${subPoints}${codeBlock}${blockquote}`;
  });

  return sections.join('\n\n');
}

/**
 * Susun artikel lengkap dari produk + template + kata kunci.
 * Mengembalikan judul, excerpt, markdown, keyword SEO & meta tags.
 */
export function composeArticle(input: ArticleComposerInput): ComposedArticle {
  const { product, template, primaryKeyword, priceLabel, newsSeed } = input;
  const productName = shortProductName(product);
  const keywords = buildArticleKeywords(product, template, primaryKeyword);
  const mainKeyword = keywords[0] ?? productName.toLowerCase();
  const topicPhrase = template.topicPhrase?.trim() || productName;
  const topicLower = toBodyPhrase(topicPhrase);

  let title = fillPattern(template.titlePattern, {
    keyword: topicPhrase,
    product: productName,
  });
  let excerpt = fillPattern(template.excerptPattern, {
    keyword: topicLower,
    product: productName,
  });

  // When the article is created from a news item, the news title becomes the
  // main headline so the article is actually about the current news.
  if (newsSeed?.title) {
    title = newsSeed.title;
    excerpt = newsSeed.summary
      ? `${newsSeed.summary} Ulasan ini disusun lewat ${productName}.`
      : excerpt;
  }

  const sections = buildSections(template, product, mainKeyword, topicLower);
  const problems = buildProblems(product, mainKeyword);
  const benefits = buildBenefits(product, mainKeyword);
  const modules = buildModules(product);
  const faq = buildFaq(product);
  const closing = fillPattern(template.closingPattern, {
    keyword: topicLower,
    product: productName,
  });

  let content = fillPattern(template.contentPattern, {
    keyword: topicLower,
    product: productName,
    problems,
    benefits,
    modules,
    faq,
    price: priceLabel ?? '',
    sections,
  }).trim();

  const newsBlock = newsSeed
    ? `\n\n## Konteks Berita\n\n**${newsSeed.title}** — ${newsSeed.source}. Ringkasan sumber: ${newsSeed.summary || 'Ringkasan tidak tersedia.'} Sumber: ${newsSeed.url}.\n\n>`
    : '';

  const enrichment = [
    '### Cara Menguji Apakah Hasilnya Sudah Cukup Bagus',
    `Bandingkan hasil ${topicLower} versi awal dan versi setelah perbaikan. Catat tiga hal: kecepatan pengerjaan, tingkat konsistensi, dan apakah pembaca lain bisa memahami tanpa penjelasan tambahan. Kalau masih ada satu saja yang terasa jeblok, benahi bagian itu lebih dulu sebelum lanjut.`,
    '### Catatan Ukuran & Waktu Produksi',
    `Tidak semua bagian dari ${topicLower} perlu dikerjakan sekaligus. Ambil satu bagian dengan dampak paling besar, selesaikan sampai rapi, baru lanjutkan ke bagian berikutnya. ${productName} menyediakan rujukan materi untuk setiap tahap yang sedang dikerjakan.`,
  ].join('\n\n');

  let guard = 0;
  while (content.trim().split(/\s+/).filter(Boolean).length < 700 && guard < 6) {
    content = `${content}\n\n${enrichment}`;
    guard += 1;
  }

  if (!/```/.test(content)) {
    content += `\n\n### Perintah Singkat untuk Mulai\n\n\`\`\`bash\n# satu perintah kecil untuk memulai ${topicLower}\nnote "${topicLower}" >> catatan-eksekusi.txt\n\`\`\``;
  }

  content = `${content}${newsBlock}\n\n---\n\n${closing}`;

  const cleanExcerpt = excerpt.replace(/\s+/g, ' ').trim().slice(0, 200);
  const metaDescription = cleanExcerpt.slice(0, 158);

  return {
    title,
    excerpt: cleanExcerpt,
    contentMarkdown: content,
    keywords,
    metaTitle: buildMetaTitle(title),
    metaDescription,
    templateId: template.id,
  };
}

/** Cari template berdasarkan id; fallback ke template legacy pertama. */
export function resolveTemplate(templateId?: string): BlogArticleTemplate {
  if (templateId) {
    const found = BLOG_ARTICLE_TEMPLATES.find((item) => item.id === templateId);
    if (found) return found;
  }
  return (
    BLOG_ARTICLE_TEMPLATES.find((item) => item.id === 'tutorial') ?? BLOG_ARTICLE_TEMPLATES[0]
  );
}

export { STOP_WORDS };
