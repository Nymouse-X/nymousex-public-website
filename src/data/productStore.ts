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
  ScalevFaqItem,
  ScalevProblemItem,
  ScalevTestimonialItem,
} from './productTypes';
import {
  getVerifiedBonusTotal,
  getVerifiedPricing,
  getVerifiedTotalValue,
} from './productPricing';
import { REVIEWS_DATA } from './reviewsData';

export const STORAGE_KEYS = {
  PRODUCTS: 'nymousex-managed-products-v1',
  CLICK_STATS: 'nymousex-click-stats-v1',
  ADMIN_AUTH: 'nymousex-admin-auth-v1',
  ADMIN_SETTINGS: 'nymousex-admin-settings-v1',
  MESSAGES: 'nymousex-contact-messages-v1',
} as const;

/**
 * Harga promo & harga coret diambil dari sumber kebenaran terverifikasi
 * (src/data/productPricing.ts) yang disalin langsung dari halaman Lynk.id.
 * Tidak ada angka harga yang ditebak di sini.
 */
function getPriceMeta(productId: string): {
  promo: number;
  original: number;
  totalValue: number;
  hasOfficialOriginal: boolean;
} {
  const verified = getVerifiedPricing(productId);
  if (verified) {
    return {
      promo: verified.promo,
      original: verified.original ?? 0,
      totalValue: getVerifiedTotalValue(productId),
      hasOfficialOriginal: verified.original !== undefined,
    };
  }
  return { promo: 0, original: 0, totalValue: 0, hasOfficialOriginal: false };
}

function buildDefaultScalevBlocksForProduct(product: DigitalProduct): PageBlock[] {
  const checkout = getCheckoutConfig(product.id);
  const priceMeta = getPriceMeta(product.id);
  const verified = getVerifiedPricing(product.id);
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

  /**
   * Bonus memakai data yang benar-benar tercantum di halaman Lynk.id.
   * `valueAmount: 0` berarti Lynk.id tidak menyebut nilai rupiah — bonus tetap
   * ditampilkan, tapi tanpa angka karangan.
   */
  const bonuses: ScalevBonusItem[] = verified
    ? verified.bonuses.map((bonus, idx) => ({
        id: `${product.id}-bonus-${idx}`,
        title: bonus.title,
        description: bonus.description,
        valueAmount: bonus.valueAmount,
        imageUrl: idx === 0 ? product.imageUrl : undefined,
        badgeLabel: bonus.badgeLabel || `BONUS #${idx + 1}`,
      }))
    : [];

  const bonusTotal = getVerifiedBonusTotal(product.id);
  const totalValueAmount = priceMeta.totalValue;

  const matchedReviews = REVIEWS_DATA.filter((r) => r.productId === product.id);
  const sourceReviews = matchedReviews.length >= 2 ? matchedReviews.slice(0, 3) : [];

  const testimonials: ScalevTestimonialItem[] = sourceReviews.map((r, idx) => ({
    id: `${product.id}-testi-${idx}`,
    name: r.reviewerName,
    role: r.role,
    quote: r.comment,
    resultTag: r.verifiedPurchase ? 'Pembeli Terverifikasi' : 'Pengalaman Praktik',
    rating: r.rating,
  }));

  /**
   * Q&A / FAQ diturunkan dari data produk yang sudah ada di source code
   * (marketplaceData.ts). Tidak ada jawaban karangan di sini.
   */
  const faqs: ScalevFaqItem[] = (product.faqs || []).map((faq, idx) => ({
    id: `${product.id}-faq-${idx}`,
    q: faq.q,
    a: faq.a,
  }));

  const blocks: PageBlock[] = [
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
      label: 'Bonus Eksklusif & Nilai Paket',
      sectionTitle:
        bonusTotal > 0
          ? 'Bonus Eksklusif Gratis Khusus Pemesanan Hari Ini'
          : 'Bonus yang Tersedia Bersama Paket Ini',
      sectionSubtitle:
        bonusTotal > 0
          ? `Seluruh bonus bernilai ${bonusTotal.toLocaleString('id-ID')} dan langsung Anda dapatkan secara GRATIS bersama paket utama.`
          : 'Bonus di bawah ini sudah termasuk dalam paket, tanpa biaya tambahan.',
      bonuses,
      totalValueNote:
        totalValueAmount > 0
          ? `Total nilai paket beserta seluruh bonus: Rp ${totalValueAmount.toLocaleString('id-ID')} (harga promo yang harus Anda bayar: Rp ${priceMeta.promo.toLocaleString('id-ID')}).`
          : undefined,
    },
  ];

  // Blok testimoni hanya ditampilkan bila ada ulasan NYATA.
  if (testimonials.length > 0) {
    blocks.push({
      id: `${product.id}-testimonials`,
      type: 'scalev-testimonials',
      label: 'Bukti & Testimoni',
      sectionTitle: 'Bukti & Pengalaman Pengguna Produk NymouseX',
      sectionSubtitle:
        'Mereka yang sudah mempelajari alur kerja terstruktur dan menerapkannya secara langsung.',
      testimonials,
    });
  }

  // Blok Q&A / FAQ — provides answers directly on the product page.
  if (faqs.length > 0) {
    blocks.push({
      id: `${product.id}-faq`,
      type: 'scalev-faq',
      label: 'Q&A / FAQ (Pertanyaan Umum)',
      sectionTitle: 'Pertanyaan Umum Seputar Produk Ini',
      sectionSubtitle:
        'Jawaban lengkap soal isi materi, cocok untuk siapa, cara akses, garansi, dan pembaruan.',
      faqs,
    });
  }

  blocks.push({
    id: `${product.id}-pricing`,
    type: 'scalev-pricing',
    label: 'Box Harga Promo & Urgensi',
    sectionTitle: `Ambil Akses ${product.title.split('–')[0].trim()} Sekarang`,
    totalValueAmount,
    priceOriginal: priceMeta.original,
    pricePromo: priceMeta.promo,
    urgencyText: verified?.priceNote,
    stockNote: verified?.stockNote,
    primaryCtaLabel: 'DAPATKAN DISKONNYA SEKARANG',
    ctaUrl: checkout.url,
    guaranteeNote: 'Akses instan otomatis setelah pembayaran melalui halaman resmi Lynk.id.',
  });

  return blocks;
}

export function buildSeedManagedProducts(): ManagedProduct[] {
  const now = new Date().toISOString();
  return DIGITAL_PRODUCTS.map((product) => {
    const checkout = getCheckoutConfig(product.id);
    const priceMeta = getPriceMeta(product.id);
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
            storeLynkUrl:
              obj.settings.storeLynkUrl || DEFAULT_ADMIN_SETTINGS.storeLynkUrl,
          }
        : DEFAULT_ADMIN_SETTINGS,
    messages: Array.isArray(obj.messages) ? obj.messages : [],
    articles: Array.isArray(obj.articles) ? obj.articles : undefined,
  };
}
