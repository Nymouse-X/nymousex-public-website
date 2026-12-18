/**
 * Layanan "Saran Topik dari Berita Terbaru".
 *
 * Sumber: Google News RSS (legal, ringan, tanpa API key).
 * Server melakukan fetch (menghindari CORS) lalu MEMFILTER SECARA KETAT:
 * berita hanya lolos bila ada minimal satu produk NymouseX yang cocok
 * dan skor relevansi >= MIN_RELEVANCE_SCORE. Berita yang tidak relevan
 * wajib dibuang — bukan dipaksakan masuk.
 *
 * Catatan: pemanggil (Express route / Admin UI) yang mengatur cache header.
 */

export interface NewsProductRef {
  id: string;
  title: string;
  keywords: string[];
}

export interface NewsSuggestion {
  id: string;
  title: string;
  url: string;
  source: string;
  /** ISO timestamp */
  publishedAt: string;
  summary: string;
  matchedProductId: string;
  matchedProductTitle: string;
  /** 0..100 */
  score: number;
  suggestedKeyword: string;
}

/** Ambang minimum relevansi — di bawah ini berita dibuang. */
export const MIN_RELEVANCE_SCORE = 45;

/** Feed RSS legal & ringan (Google News RSS, tanpa API key). */
export const NEWS_FEEDS: Array<{ name: string; url: string; topics: string[] }> = [
  {
    name: 'Google News — AI Bisnis Indonesia',
    url: 'https://news.google.com/rss/search?q=AI+bisnis+digital+indonesia&hl=id&gl=ID&ceid=ID:id',
    topics: ['ai', 'bisnis digital', 'otomasi', 'produk digital'],
  },
  {
    name: 'Google News — AI for Business',
    url: 'https://news.google.com/rss/search?q=artificial+intelligence+for+business&hl=en-US&gl=US&ceid=US:en',
    topics: ['artificial intelligence', 'ai workflow', 'automation', 'saas'],
  },
  {
    name: 'Google News — Meta Ads Iklan Online',
    url: 'https://news.google.com/rss/search?q=Meta+Ads+iklan+online&hl=id&gl=ID&ceid=ID:id',
    topics: ['meta ads', 'iklan online', 'iklan_meta', 'paid ads', 'ads'],
  },
  {
    name: 'Google News — AI Video Workflow',
    url: 'https://news.google.com/rss/search?q=AI+video+generator+workflow&hl=en-US&gl=US&ceid=US:en',
    topics: ['ai video', 'motion graphic', 'video generator', 'animasi'],
  },
  {
    name: 'Google News — Produk Digital Keuangan',
    url: 'https://news.google.com/rss/search?q=produk+digital+keuangan+online&hl=id&gl=ID&ceid=ID:id',
    topics: ['produk digital', 'monetisasi', 'keuangan online', 'ebook'],
  },
  {
    name: 'Google News — AI Content & Copywriting',
    url: 'https://news.google.com/rss/search?q=AI+content+marketing+copywriting+workflow&hl=en-US&gl=US&ceid=US:en',
    topics: ['content marketing', 'copywriting', 'landing page', 'seo'],
  },
];

/** Kata kunci umum yang relevan dengan niche produk digital/AI/marketing. */
const GENERIC_RELEVANCE_TERMS = [
  'ai',
  'artificial intelligence',
  'chatgpt',
  'claude',
  'gemini',
  'ads',
  'iklan',
  'produk digital',
  'ebook',
  'monetisasi',
  'workflow',
  'automation',
  'automasi',
  'content marketing',
  'landing page',
  'copywriting',
  'prompt',
  'generative ai',
  'meta ads',
  'google ads',
  'digital marketing',
  'bisnis digital',
  'UMKM',
];

/** Kata bernuansa instruksi/how-to (menambah bobot " actionable "). */
const INSTRUCTIONAL_TERMS = [
  'cara',
  'panduan',
  'tutorial',
  'tips',
  'checklist',
  'langkah',
  'strategi',
  'cara memulai',
  'how to',
  'guide',
  'steps',
  'tips for',
  'checklist',
  'strategy',
  'workflow',
  'template',
  '教程',
  '攻略',
];

function stripHtml(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

const HTML_ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  middot: '·',
  copy: '©',
  reg: '®',
  trade: '™',
};

function decodeEntities(value: string): string {
  return value.replace(
    /&(#[xX]?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g,
    (match: string, entity: string) => {
      if (entity.startsWith('#')) {
        const isHex = entity[1] === 'x' || entity[1] === 'X';
        const code = Number.parseInt(
          isHex ? entity.slice(2) : entity.slice(1),
          isHex ? 16 : 10
        );
        if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
          return String.fromCodePoint(code);
        }
        return match;
      }
      return HTML_ENTITY_MAP[entity.toLowerCase()] ?? match;
    }
  );
}

function cleanText(value: string, maxLength = 0): string {
  let text = value ?? '';
  // Google News RSS kadang meng-encode HTML dua kali (&lt;a ...&gt;).
  // Decode berulang kali sampai tidak ada entity HTML yang tersisa.
  for (let pass = 0; pass < 3; pass += 1) {
    const decoded = decodeEntities(text);
    if (decoded === text) break;
    text = decoded;
  }
  text = stripHtml(text)
    .replace(/\s+/g, ' ')
    .trim();
  if (maxLength > 0 && text.length > maxLength) {
    text = `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
  }
  return text;
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return match?.[1] ?? '';
}

function extractLink(block: string): string {
  const plain = extractTag(block, 'link').trim();
  if (plain && !plain.startsWith('<')) return cleanText(plain);
  const href = block.match(/<link[^>]*href=["']([^"']+)["']/i);
  if (href?.[1]) return href[1];
  const anchor = block.match(/<a[^>]*href=["']([^"']+)["']/i);
  if (anchor?.[1]) return anchor[1];
  return '';
}

function parseFeed(xml: string): Array<{
  title: string;
  link: string;
  published: string;
  summary: string;
  source: string;
}> {
  const items: Array<{
    title: string;
    link: string;
    published: string;
    summary: string;
    source: string;
  }> = [];

  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s\S]*?<\/entry>/gi) ?? [];

  for (const block of blocks) {
    const title = cleanText(extractTag(block, 'title'));
    const link = extractLink(block);
    if (!title || !link) continue;

    const publishedRaw =
      extractTag(block, 'pubDate') ||
      extractTag(block, 'published') ||
      extractTag(block, 'updated') ||
      extractTag(block, 'dc:date');
    const publishedDate = new Date(cleanText(publishedRaw));
    const published = Number.isNaN(publishedDate.getTime())
      ? new Date(0).toISOString()
      : publishedDate.toISOString();

    const summary = cleanText(
      extractTag(block, 'description') ||
        extractTag(block, 'summary') ||
        extractTag(block, 'content'),
      260
    );

    const sourceTag = extractTag(block, 'source');
    const source = cleanText(sourceTag) || cleanText(extractTag(block, 'feed')) || 'Google News';

    items.push({ title, link, published, summary, source });
  }

  return items;
}

/** Ambil nama singkat produk (bagian sebelum tanda pisah). */
function shortProductName(title: string): string {
  const first = title.split(/\s+[–—-]\s+|\s+-\s+/)[0] ?? title;
  return first.trim();
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 3);
}

function normalizeForDedupe(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

interface ScoredMatch {
  product: NewsProductRef;
  rawScore: number;
  matchedKeywords: string[];
  matchedTopics: string[];
}

function scoreAgainstProduct(
  text: string,
  product: NewsProductRef,
  feedTopics: string[]
): ScoredMatch {
  let rawScore = 0;
  const matchedKeywords: string[] = [];
  const matchedTopics: string[] = [];

  // +40 — nama produk (versi pendek) muncul di teks
  const shortName = shortProductName(product.title).toLowerCase();
  if (shortName.length > 3 && text.includes(shortName)) {
    rawScore += 40;
    matchedKeywords.push(shortName);
  }

  // +25 per keyword produk yang cocok
  for (const keyword of product.keywords ?? []) {
    const normalized = keyword.toLowerCase().trim();
    if (normalized.length < 4) continue;
    if (text.includes(normalized)) {
      rawScore += 25;
      matchedKeywords.push(normalized);
    }
  }

  // +10 per topic feed yang cocok
  for (const topic of feedTopics) {
    const normalized = topic.toLowerCase().trim();
    if (normalized.length < 3) continue;
    if (text.includes(normalized)) {
      rawScore += 10;
      matchedTopics.push(normalized);
    }
  }

  // +8 bila memuat istilah umum relevan niche
  for (const term of GENERIC_RELEVANCE_TERMS) {
    if (text.includes(term.toLowerCase())) {
      rawScore += 8;
      break;
    }
  }

  // +5 bila bernuansa instruksi / how-to
  for (const term of INSTRUCTIONAL_TERMS) {
    if (text.includes(term.toLowerCase())) {
      rawScore += 5;
      break;
    }
  }

  return { product, rawScore, matchedKeywords, matchedTopics };
}

/** Kata generik yang tidak layak masuk sebagai kata kunci SEO. */
const KEYWORD_STOPWORDS = new Set([
  'yang',
  'dan',
  'atau',
  'untuk',
  'dengan',
  'dari',
  'pada',
  'ke',
  'di',
  'itu',
  'ini',
  'adalah',
  'akan',
  'sudah',
  'tidak',
  'bisa',
  'juga',
  'lebih',
  'dalam',
  'resmi',
  'terbaru',
  'panduan',
  'tutorial',
  'tips',
  'checklist',
  'langkah',
  'strategi',
  'cara',
  'about',
  'the',
  'and',
  'for',
  'with',
  'from',
  'guide',
  'how',
]);

/**
 * Susun kata kunci SEO dari berita: nama produk (disingkat) + kata kunci
 * produk yang cocok + kata inti dari judul. Duplikat kata dibuang dan
 * panjang dibatasi agar tetap natural sebagai frasa pencarian.
 */
function buildSuggestedKeyword(
  matchedKeywords: string[],
  matchedTopics: string[],
  title: string,
  productTitle: string
): string {
  const usedWords = new Set<string>();
  const parts: string[] = [];

  const pushPhrase = (phrase: string) => {
    const words = phrase
      .toLowerCase()
      .split(/[^a-z0-9+]+/)
      .filter((word) => word.length >= 2);
    for (const word of words) {
      if (usedWords.has(word)) continue;
      usedWords.add(word);
      parts.push(word);
      if (parts.length >= 6) return;
    }
  };

  // 1) Nama produk (versi pendek, tanpa nomor versi).
  const productShort = shortProductName(productTitle)
    .toLowerCase()
    .replace(/\s+\d+(\.\d+)*\s*$/, '')
    .trim();
  if (productShort.length > 2) pushPhrase(productShort);

  // 2) Keyword produk yang cocok relevansinya.
  for (const keyword of matchedKeywords) {
    if (parts.length >= 6) break;
    pushPhrase(keyword);
  }

  // 3) Kata inti dari judul berita.
  const titleWords = title
    .split(/[^a-z0-9\s+]+/i)
    .map((word) => word.trim())
    .filter((word) => word.length >= 3 && !KEYWORD_STOPWORDS.has(word.toLowerCase()));
  for (const word of titleWords) {
    if (parts.length >= 6) break;
    pushPhrase(word);
  }

  // 4) Topik feed sebagai cadangan.
  for (const topic of matchedTopics) {
    if (parts.length >= 6) break;
    pushPhrase(topic);
  }

  if (parts.length === 0) return 'tren ai produk digital';

  const keyword = parts.slice(0, 6).join(' ').trim();
  if (keyword.length <= 55) return keyword;
  const clipped = keyword.slice(0, 55);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${(lastSpace > 20 ? clipped.slice(0, lastSpace) : clipped).trim()}…`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/**
 * Ambil saran berita terbaru yang RELEVAN dengan produk NymouseX.
 *
 * Aturan filter:
 *  1. Skor relevansi dihitung terhadap tiap produk (nama produk +40,
 *     keyword produk +25, topik feed +10, istilah umum +8, nada
 *     how-to +5).
 *  2. Ambang minimum = 45. Di bawah ambang → berita DIBUANG.
 *  3. Setiap hasil wajib punya minimal satu produk yang cocok.
 *  4. Judul mirip dideduplikasi (60 karakter pertama ternormalisasi).
 *  5. Maksimal `limit` hasil, dengan `perFeedLimit` per feed.
 */
export async function fetchNewsSuggestions(
  products: NewsProductRef[],
  options?: { limit?: number; perFeedLimit?: number; timeoutMs?: number; now?: Date }
): Promise<NewsSuggestion[]> {
  const limit = Math.max(1, Math.min(30, options?.limit ?? 12));
  const perFeedLimit = Math.max(1, Math.min(50, options?.perFeedLimit ?? 15));
  const timeoutMs = Math.max(1000, options?.timeoutMs ?? 8000);
  const now = options?.now ?? new Date();

  if (!Array.isArray(products) || products.length === 0) return [];

  const collected: NewsSuggestion[] = [];
  const seen = new Set<string>();

  const results = await Promise.allSettled(
    NEWS_FEEDS.map(async (feed) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(feed.url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'NymouseX-Blog-Suggestions/1.0 (+https://nymousex.my.id)',
            Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
          },
        });
        if (!response.ok) return [];
        const xml = await response.text();
        return parseFeed(xml).slice(0, perFeedLimit);
      } finally {
        clearTimeout(timer);
      }
    })
  );

  for (const result of results) {
    if (result.status !== 'fulfilled') continue;
    const feed = NEWS_FEEDS[results.indexOf(result)];
    if (!feed) continue;

    for (const item of result.value) {
      const text = `${item.title} ${item.summary}`.toLowerCase();

      let best: ScoredMatch | null = null;
      for (const product of products) {
        const match = scoreAgainstProduct(text, product, feed.topics);
        if (!best || match.rawScore > best.rawScore) best = match;
      }

      if (!best) continue;

      // FILTER KETAT: tanpa produk yang cocok atau skor di bawah ambang → buang.
      if (!best.product || best.rawScore < MIN_RELEVANCE_SCORE) continue;

      const dedupeKey = normalizeForDedupe(item.title);
      if (!dedupeKey || seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const score = Math.max(MIN_RELEVANCE_SCORE, Math.min(100, Math.round(best.rawScore)));

      collected.push({
        id: `${slugify(item.title) || 'berita'}-${Date.parse(item.published) || now.getTime()}`,
        title: item.title,
        url: item.link,
        source: item.source || feed.name,
        publishedAt: item.published,
        summary: item.summary.slice(0, 260),
        matchedProductId: best.product.id,
        matchedProductTitle: best.product.title,
        score,
        suggestedKeyword: buildSuggestedKeyword(
          best.matchedKeywords,
          best.matchedTopics,
          item.title,
          best.product.title
        ),
      });
    }
  }

  collected.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });

  return collected.slice(0, limit);
}
