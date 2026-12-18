import { getCheckoutConfig } from './checkoutConfig';
import {
  AI_BLUEPRINT_CUSTOMER_PROBLEMS,
  AI_BLUEPRINT_MODULES,
  DIGITAL_PRODUCTS,
  DigitalProduct,
} from './marketplaceData';
import {
  AdminBackupPayload,
  AdminSettings,
  ClickStatsMap,
  ContactMessage,
  createBlockId,
  DEFAULT_ADMIN_SETTINGS,
  ManagedProduct,
  PageBlock,
  ScalevBenefitItem,
  ScalevBonusItem,
  ScalevProblemItem,
  ScalevTestimonialItem,
} from './productTypes';
import { REVIEWS_DATA } from './reviewsData';

export const STORAGE_KEYS = {
  PRODUCTS: 'nymousex-managed-products-v1',
  CLICK_STATS: 'nymousex-click-stats-v1',
  ADMIN_AUTH: 'nymousex-admin-auth-v1',
  ADMIN_SETTINGS: 'nymousex-admin-settings-v1',
  MESSAGES: 'nymousex-contact-messages-v1',
} as const;

const DEFAULT_PRICES: Record<string, { promo: number; original: number }> = {
  'ai-money-blueprint': { promo: 99000, original: 299000 },
  'mel31-animasi-claude': { promo: 99000, original: 249000 },
  'meta-ads-reset': { promo: 89000, original: 229000 },
  'gemini-pro-flow-18m': { promo: 149000, original: 349000 },
  'google-gemini-1m': { promo: 49000, original: 129000 },
  'claude-motion-graphic': { promo: 99000, original: 249000 },
  'flowmotion-claude-skill': { promo: 119000, original: 279000 },
};

function buildDefaultScalevBlocksForProduct(product: DigitalProduct): PageBlock[] {
  const checkout = getCheckoutConfig(product.id);
  const priceMeta = DEFAULT_PRICES[product.id] ?? { promo: 99000, original: 249000 };
  const isBlueprint = product.id === 'ai-money-blueprint';

  const heroPainBullets = isBlueprint
    ? [
        'Bingung mulai dari mana membangun penghasilan dari produk digital',
        'Nggak punya skill desain, coding, atau copywriting tingkat lanjut',
        'Sudah coba berbagai tutorial gratis tapi tidak tahu urutan eksekusinya',
        'Ingin punya produk digital pertama yang siap dijual di Lynk.id dengan bantuan AI',
      ]
    : product.problemsSolved.slice(0, 4);

  const problems: ScalevProblemItem[] = isBlueprint
    ? AI_BLUEPRINT_CUSTOMER_PROBLEMS.map((item, idx) => ({
        id: `${product.id}-prob-${idx}`,
        title: item.problem,
        detail: item.detail,
      }))
    : product.problemsSolved.map((p, idx) => ({
        id: `${product.id}-prob-${idx}`,
        title: p.length > 68 ? `${p.slice(0, 65)}...` : p,
        detail: p,
      }));

  const benefits: ScalevBenefitItem[] = isBlueprint
    ? AI_BLUEPRINT_MODULES.map((mod, idx) => ({
        id: `${product.id}-ben-${idx}`,
        title: `${mod.code} — ${mod.title}`,
        detail: mod.summary,
      }))
    : [
        ...product.modules.map((m, idx) => ({
          id: `${product.id}-mod-${idx}`,
          title: `${m.code} — ${m.title}`,
          detail: m.summary,
        })),
        ...product.benefits.slice(0, 4).map((b, idx) => ({
          id: `${product.id}-ben-${idx}`,
          title: b.length > 72 ? `${b.slice(0, 69)}...` : b,
          detail: b,
        })),
      ];

  const bonuses: ScalevBonusItem[] = isBlueprint
    ? [
        {
          id: `${product.id}-bonus-1`,
          title: 'Bonus #1: E-Book 20 Ide Bisnis Digital Paling Cuan & Cepat Validasi',
          description:
            'Kumpulan ide produk digital siap eksekusi lengkap dengan sudut pandang pasar dan format produk yang paling mudah dibeli pemula.',
          valueAmount: 199000,
          imageUrl: '/src/assets/images/product_ai_money_blueprint_1797542920969.jpg',
          badgeLabel: 'BONUS E-BOOK #1',
        },
        {
          id: `${product.id}-bonus-2`,
          title: 'Bonus #2: Template Prompt AI Riset, Pembuatan Produk & Copywriting',
          description:
            'Koleksi prompt siap pakai untuk mempercepat penyusunan kerangka e-book, halaman jualan, hingga ide konten promosi.',
          valueAmount: 149000,
          imageUrl: '/src/assets/images/claude_animasi_cover_1797557541037.jpg',
          badgeLabel: 'BONUS TEMPLATE #2',
        },
        {
          id: `${product.id}-bonus-3`,
          title: 'Bonus #3: Checklist Launch 7 Hari di Lynk.id Sampai Siap Terima Order',
          description:
            'Peta kerja harian langkah demi langkah agar Anda tinggal centang satu per satu dari nol hingga produk resmi tayang.',
          valueAmount: 150000,
          badgeLabel: 'BONUS WORKFLOW #3',
        },
      ]
    : (product.bonuses.length > 0
        ? product.bonuses
        : ['Panduan Eksekusi Cepat (PDF)', 'Template Prompt & Checklist Siap Pakai']
      ).map((bonusTitle, idx) => ({
        id: `${product.id}-bonus-${idx}`,
        title: bonusTitle,
        description: `Bonus eksklusif pelengkap paket ${product.title.split('–')[0].trim()} untuk mempercepat hasil eksekusi Anda.`,
        valueAmount: idx === 0 ? 149000 : idx === 1 ? 129000 : 99000,
        imageUrl: idx === 0 ? product.imageUrl : undefined,
        badgeLabel: `BONUS EKSKLUSIF #${idx + 1}`,
      }));

  const bonusTotal = bonuses.reduce((sum, b) => sum + b.valueAmount, 0);
  const totalValueAmount = priceMeta.original + bonusTotal;

  const matchedReviews = REVIEWS_DATA.filter((r) => r.productId === product.id);
  const fallbackReviews = REVIEWS_DATA.slice(0, 3);
  const sourceReviews = matchedReviews.length >= 2 ? matchedReviews.slice(0, 3) : fallbackReviews;

  const testimonials: ScalevTestimonialItem[] = sourceReviews.map((r, idx) => ({
    id: `${product.id}-testi-${idx}`,
    name: r.reviewerName,
    role: r.role,
    quote: r.comment,
    resultTag: r.verifiedPurchase ? 'Pembeli Terverifikasi' : 'Pengalaman Praktik',
    rating: r.rating,
  }));

  return [
    {
      id: `${product.id}-hero`,
      type: 'scalev-hero',
      label: 'Hero Section (Headline + Mockup + Pain Points)',
      eyebrow: isBlueprint
        ? 'Produk Digital Utama NymouseX · 10 Modul + 3 Bonus'
        : `${product.category} · NymouseX Digital Store`,
      headline: isBlueprint
        ? 'Bangun Bisnis Produk Digital Pertama Anda dengan AI — Tanpa Skill Desain & Coding'
        : product.title,
      subheadline: product.fullDescription,
      heroImageUrl: product.imageUrl || '',
      painBullets: heroPainBullets,
      heroCtaText: 'Lihat Harga Promo',
    },
    {
      id: `${product.id}-problems`,
      type: 'scalev-problems',
      label: 'Masalah & Emosi Target Pembeli',
      sectionTitle: isBlueprint
        ? 'Pernah Merasakan Kendala Ini Saat Mau Mulai Jualan Produk Digital?'
        : 'Kendala yang Sering Menghambat Eksekusi & Penjualan',
      sectionSubtitle:
        'Kebanyakan orang berhenti di tengah jalan bukan karena tidak mampu, tapi karena tidak punya alur kerja yang runtut dan siap dipraktikkan.',
      problems,
    },
    {
      id: `${product.id}-cta-mid`,
      type: 'scalev-cta-bar',
      label: 'Tombol CTA Merah Kontras',
      ctaLabel: 'AKU MAU SOLUSINYA',
      ctaSubtext: 'Klik tombol di atas untuk langsung melihat rincian harga promo & bonus eksklusif.',
      ctaAction: 'scroll-pricing',
      ctaStyle: 'red',
    },
    {
      id: `${product.id}-benefits`,
      type: 'scalev-benefits',
      label: 'Apa yang Akan Anda Dapatkan',
      sectionTitle: 'Apa yang Akan Anda Dapatkan di Dalam Paket Ini?',
      sectionSubtitle: isBlueprint
        ? '10 modul panduan terfokus dari mindset, riset ide, produksi pakai AI, hingga strategi traffic & iklan.'
        : 'Materi terstruktur, file siap pakai, dan langkah eksekusi yang bisa langsung diterapkan hari ini.',
      benefits,
    },
    {
      id: `${product.id}-bonuses`,
      type: 'scalev-bonuses',
      label: 'Bonus Eksklusif & Nilai Coret',
      sectionTitle: 'Bonus Eksklusif Gratis Khusus Pemesanan Hari Ini',
      sectionSubtitle:
        'Seluruh bonus bernilai ratusan ribu berikut langsung Anda dapatkan secara GRATIS bersama paket utama:',
      bonuses,
    },
    {
      id: `${product.id}-testimonials`,
      type: 'scalev-testimonials',
      label: 'Bukti, Testimoni & Total Nilai',
      sectionTitle: 'Bukti & Pengalaman Pengguna Produk NymouseX',
      sectionSubtitle:
        'Mereka yang sudah mempelajari alur kerja terstruktur dan menerapkannya secara langsung.',
      testimonials,
      totalValueNote: `Total keseluruhan nilai materi utama (${priceMeta.original.toLocaleString('id-ID')}) + seluruh bonus eksklusif (${bonusTotal.toLocaleString('id-ID')}) senilai Rp ${totalValueAmount.toLocaleString('id-ID')}.`,
    },
    {
      id: `${product.id}-pricing`,
      type: 'scalev-pricing',
      label: 'Box Harga Promo & Urgensi',
      sectionTitle: `Ambil Akses ${product.title.split('–')[0].trim()} Sekarang`,
      totalValueAmount,
      priceOriginal: priceMeta.original,
      pricePromo: priceMeta.promo,
      urgencyText:
        'Harga promo spesial batch aktif hari ini. Sewaktu-waktu harga akan kembali ke tarif normal.',
      primaryCtaLabel: 'DAPATKAN DISKONNYA SEKARANG',
      whatsappCtaLabel: 'TANYA LEWAT WHATSAPP',
      ctaUrl: checkout.url,
      guaranteeNote: 'Akses instan otomatis setelah pembayaran melalui halaman resmi Lynk.id.',
    },
  ];
}

export function buildSeedManagedProducts(): ManagedProduct[] {
  const now = new Date().toISOString();
  return DIGITAL_PRODUCTS.map((product) => {
    const checkout = getCheckoutConfig(product.id);
    const priceMeta = DEFAULT_PRICES[product.id] ?? { promo: 99000, original: 249000 };
    return {
      ...product,
      status: 'published',
      checkoutUrl: checkout.url,
      pricePromo: priceMeta.promo,
      priceOriginal: priceMeta.original,
      pageTemplate: 'scalev',
      blocks: buildDefaultScalevBlocksForProduct(product),
      updatedAt: now,
    };
  });
}

export function loadManagedProducts(): ManagedProduct[] {
  if (typeof window === 'undefined') return buildSeedManagedProducts();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      const seeded = buildSeedManagedProducts();
      window.localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as ManagedProduct[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return buildSeedManagedProducts();
    }
    return parsed;
  } catch {
    return buildSeedManagedProducts();
  }
}

export function saveManagedProducts(products: ManagedProduct[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch {
    // Handle storage quota gracefully
  }
}

export function loadClickStats(): ClickStatsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CLICK_STATS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ClickStatsMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveClickStats(stats: ClickStatsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.CLICK_STATS, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function loadAdminSettings(): AdminSettings {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ADMIN_SETTINGS);
    if (!raw) return DEFAULT_ADMIN_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AdminSettings>;
    return {
      whatsappNumber: parsed.whatsappNumber || DEFAULT_ADMIN_SETTINGS.whatsappNumber,
      storeLynkUrl: parsed.storeLynkUrl || DEFAULT_ADMIN_SETTINGS.storeLynkUrl,
    };
  } catch {
    return DEFAULT_ADMIN_SETTINGS;
  }
}

export function saveAdminSettings(settings: AdminSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.ADMIN_SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadContactMessages(): ContactMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.MESSAGES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ContactMessage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveContactMessages(messages: ContactMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  } catch {
    // Ignore storage errors
  }
}

export function duplicateManagedProduct(source: ManagedProduct): ManagedProduct {
  const newId = `${source.id}-copy-${Date.now().toString(36).slice(-4)}`;
  const clonedBlocks: PageBlock[] = JSON.parse(JSON.stringify(source.blocks)).map(
    (block: PageBlock) => ({
      ...block,
      id: createBlockId(block.type),
    })
  );

  return {
    ...JSON.parse(JSON.stringify(source)),
    id: newId,
    featured: false,
    title: `${source.title} (Salinan)`,
    status: 'draft',
    blocks: clonedBlocks,
    updatedAt: new Date().toISOString(),
  };
}

export function validateBackupPayload(raw: unknown): AdminBackupPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<AdminBackupPayload>;
  if (!Array.isArray(obj.products) || obj.products.length === 0) return null;

  const validProducts = obj.products.every(
    (p) =>
      p &&
      typeof p === 'object' &&
      typeof p.id === 'string' &&
      typeof p.title === 'string' &&
      Array.isArray(p.blocks)
  );
  if (!validProducts) return null;

  return {
    version: typeof obj.version === 'number' ? obj.version : 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    products: obj.products,
    clickStats: obj.clickStats && typeof obj.clickStats === 'object' ? obj.clickStats : {},
    settings:
      obj.settings && typeof obj.settings === 'object'
        ? {
            whatsappNumber:
              obj.settings.whatsappNumber || DEFAULT_ADMIN_SETTINGS.whatsappNumber,
            storeLynkUrl: obj.settings.storeLynkUrl || DEFAULT_ADMIN_SETTINGS.storeLynkUrl,
          }
        : DEFAULT_ADMIN_SETTINGS,
    messages: Array.isArray(obj.messages) ? obj.messages : [],
    articles: Array.isArray(obj.articles) ? obj.articles : undefined,
  };
}
