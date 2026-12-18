import { BlogArticle } from './blogTypes';
import { DigitalProduct, ProductCategory } from './marketplaceData';

export type PageTemplateType = 'scalev' | 'blog';
export type ProductStatus = 'published' | 'draft';

export type PageBlockType =
  | 'scalev-hero'
  | 'scalev-problems'
  | 'scalev-cta-bar'
  | 'scalev-benefits'
  | 'scalev-bonuses'
  | 'scalev-testimonials'
  | 'scalev-pricing'
  | 'heading'
  | 'text'
  | 'image'
  | 'checklist'
  | 'cta'
  | 'divider';

export interface ScalevProblemItem {
  id: string;
  title: string;
  detail: string;
}

export interface ScalevBenefitItem {
  id: string;
  title: string;
  detail: string;
}

export interface ScalevBonusItem {
  id: string;
  title: string;
  description: string;
  valueAmount: number;
  imageUrl?: string;
  badgeLabel?: string;
}

export interface ScalevTestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  resultTag: string;
  rating: number;
}

export interface PageBlock {
  id: string;
  type: PageBlockType;
  label?: string;
  // Scalev Hero
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  painBullets?: string[];
  heroImageUrl?: string;
  heroCtaText?: string;
  // Scalev Problems
  sectionTitle?: string;
  sectionSubtitle?: string;
  problems?: ScalevProblemItem[];
  // Scalev Red Contrast CTA Bar / Custom CTA
  ctaLabel?: string;
  ctaSubtext?: string;
  ctaUrl?: string;
  ctaAction?: 'scroll-pricing' | 'external' | 'whatsapp';
  ctaStyle?: 'red' | 'primary' | 'whatsapp' | 'outline';
  // Scalev Benefits / Checklist
  benefits?: ScalevBenefitItem[];
  items?: string[];
  bulletStyle?: 'check' | 'dot';
  // Scalev Bonuses
  bonuses?: ScalevBonusItem[];
  // Scalev Testimonials
  testimonials?: ScalevTestimonialItem[];
  totalValueNote?: string;
  // Scalev Pricing Box
  totalValueAmount?: number;
  priceOriginal?: number;
  pricePromo?: number;
  urgencyText?: string;
  primaryCtaLabel?: string;
  whatsappCtaLabel?: string;
  guaranteeNote?: string;
  // Generic Heading / Text / Image / Divider
  headingLevel?: 'h2' | 'h3';
  text?: string;
  align?: 'left' | 'center';
  imageUrl?: string;
  imageCaption?: string;
  dividerSize?: 'sm' | 'md' | 'lg';
  showLine?: boolean;
}

export interface ManagedProduct extends DigitalProduct {
  status: ProductStatus;
  checkoutUrl: string;
  pricePromo: number;
  priceOriginal: number;
  pageTemplate: PageTemplateType;
  blocks: PageBlock[];
  updatedAt: string;
}

export interface ProductClickStats {
  buyClicks: number;
  whatsappClicks: number;
  detailViews: number;
  lastClickedAt?: string;
}

export type ClickStatsMap = Record<string, ProductClickStats>;

export interface ContactMessage {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
  status: 'unread' | 'read';
}

export interface AdminSettings {
  whatsappNumber: string;
  storeLynkUrl: string;
}

export interface AdminBackupPayload {
  version: number;
  exportedAt: string;
  products: ManagedProduct[];
  clickStats: ClickStatsMap;
  settings: AdminSettings;
  messages?: ContactMessage[];
  articles?: BlogArticle[];
}

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  whatsappNumber: '6285156000000',
  storeLynkUrl: 'https://lynk.id/nymousex',
};

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}

export function sanitizeExternalUrl(url: string | undefined, fallback = 'https://lynk.id/nymousex'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return fallback;
}

export function buildWhatsappUrl(
  whatsappNumber: string,
  productTitle: string,
  customMessage?: string
): string {
  const digits = (whatsappNumber || DEFAULT_ADMIN_SETTINGS.whatsappNumber).replace(/[^0-9]/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits || '6285156000000';
  const msg =
    customMessage ||
    `Halo NymouseX, saya ingin bertanya tentang produk "${productTitle}".`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

export function createBlockId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function buildBlogTemplateBlocks(product: {
  title: string;
  tagline: string;
  fullDescription: string;
  imageUrl?: string;
  checkoutUrl: string;
  benefits?: string[];
  pricePromo?: number;
}): PageBlock[] {
  return [
    {
      id: createBlockId('blog-h'),
      type: 'heading',
      label: 'Judul Artikel',
      eyebrow: 'Panduan & Insight · NymouseX',
      text: product.title,
      headingLevel: 'h2',
      align: 'left',
    },
    {
      id: createBlockId('blog-img'),
      type: 'image',
      label: 'Gambar Cover',
      imageUrl: product.imageUrl || '',
      imageCaption: product.tagline,
    },
    {
      id: createBlockId('blog-intro'),
      type: 'text',
      label: 'Paragraf Pembuka',
      text: product.fullDescription,
      align: 'left',
    },
    {
      id: createBlockId('blog-points'),
      type: 'checklist',
      label: 'Poin Utama',
      sectionTitle: 'Ringkasan Materi & Manfaat Utama',
      items:
        product.benefits && product.benefits.length > 0
          ? product.benefits
          : [
              'Alur kerja terstruktur dari nol sampai siap dipublikasikan.',
              'Template dan panduan praktis yang bisa langsung diikuti hari ini.',
              'Cocok untuk pemula, kreator konten, maupun pelaku bisnis digital.',
            ],
      bulletStyle: 'check',
    },
    {
      id: createBlockId('blog-div'),
      type: 'divider',
      label: 'Pemisah',
      dividerSize: 'md',
      showLine: true,
    },
    {
      id: createBlockId('blog-cta'),
      type: 'cta',
      label: 'Tombol Akses Produk',
      ctaLabel: product.pricePromo
        ? `Dapatkan Sekarang (${formatRupiah(product.pricePromo)})`
        : 'Akses Produk di Lynk.id',
      ctaSubtext: 'Akses instan langsung melalui halaman resmi NymouseX di Lynk.id.',
      ctaUrl: product.checkoutUrl,
      ctaAction: 'external',
      ctaStyle: 'primary',
    },
  ];
}

export function createNewBlock(type: PageBlockType, checkoutUrl = 'https://lynk.id/nymousex'): PageBlock {
  switch (type) {
    case 'heading':
      return {
        id: createBlockId('heading'),
        type: 'heading',
        label: 'Heading / Judul Bagian',
        eyebrow: 'Highlight',
        text: 'Judul Bagian Baru yang Menarik Perhatian',
        headingLevel: 'h2',
        align: 'left',
      };
    case 'text':
      return {
        id: createBlockId('text'),
        type: 'text',
        label: 'Paragraf Teks',
        text: 'Tulis penjelasan persuasif, cerita singkat, atau detail tambahan untuk meyakinkan calon pembeli di sini.',
        align: 'left',
      };
    case 'image':
      return {
        id: createBlockId('image'),
        type: 'image',
        label: 'Gambar / Mockup',
        imageUrl: '',
        imageCaption: 'Tambahkan URL gambar atau unggah file gambar dari perangkat Anda.',
      };
    case 'checklist':
      return {
        id: createBlockId('checklist'),
        type: 'checklist',
        label: 'Daftar Checklist / Bullet',
        sectionTitle: 'Poin Penting yang Wajib Anda Tahu',
        items: [
          'Langkah praktis yang mudah diikuti bahkan oleh pemula',
          'Materi bisa langsung diterapkan tanpa alat berbayar mahal',
          'Update panduan dan akses materi fleksibel kapan saja',
        ],
        bulletStyle: 'check',
      };
    case 'cta':
      return {
        id: createBlockId('cta'),
        type: 'cta',
        label: 'Tombol CTA Custom',
        ctaLabel: 'AKU MAU SOLUSINYA',
        ctaSubtext: 'Klik tombol di atas untuk langsung menuju penawaran promo.',
        ctaUrl: checkoutUrl,
        ctaAction: 'scroll-pricing',
        ctaStyle: 'red',
      };
    case 'divider':
      return {
        id: createBlockId('divider'),
        type: 'divider',
        label: 'Spacer / Divider',
        dividerSize: 'md',
        showLine: true,
      };
    case 'scalev-bonuses':
      return {
        id: createBlockId('bonus'),
        type: 'scalev-bonuses',
        label: 'Bonus Eksklusif',
        sectionTitle: 'Bonus Eksklusif Hari Ini (Gratis)',
        sectionSubtitle: 'Dapatkan bonus tambahan berikut tanpa biaya ekstra selama masa promo.',
        bonuses: [
          {
            id: createBlockId('b-item'),
            title: 'Bonus Template Siap Pakai',
            description: 'File template siap edit agar eksekusi jauh lebih cepat.',
            valueAmount: 149000,
            badgeLabel: 'BONUS #1',
          },
        ],
      };
    case 'scalev-testimonials':
      return {
        id: createBlockId('testi'),
        type: 'scalev-testimonials',
        label: 'Bukti & Testimoni',
        sectionTitle: 'Apa Kata Mereka yang Sudah Mempraktikkan?',
        sectionSubtitle: 'Pengalaman nyata dari pengguna produk digital NymouseX.',
        testimonials: [
          {
            id: createBlockId('t-item'),
            name: 'Raka Pratama',
            role: 'Freelancer & Kreator Digital',
            quote: 'Alurnya jelas banget, dari bingung mulai dari mana sampai akhirnya punya produk digital sendiri.',
            resultTag: 'Eksekusi lebih cepat 3x',
            rating: 5,
          },
        ],
      };
    case 'scalev-pricing':
      return {
        id: createBlockId('pricing'),
        type: 'scalev-pricing',
        label: 'Box Harga & Urgensi',
        sectionTitle: 'Ambil Akses Promo Hari Ini',
        totalValueAmount: 599000,
        priceOriginal: 299000,
        pricePromo: 99000,
        urgencyText: 'Harga promo khusus batch aktif. Sewaktu-waktu dapat kembali ke harga normal.',
        primaryCtaLabel: 'DAPATKAN DISKONNYA SEKARANG',
        whatsappCtaLabel: 'TANYA LEWAT WHATSAPP',
        guaranteeNote: 'Akses instan setelah pembayaran terkonfirmasi di Lynk.id.',
      };
    default:
      return {
        id: createBlockId('text'),
        type: 'text',
        label: 'Paragraf Teks',
        text: 'Konten blok baru.',
        align: 'left',
      };
  }
}

export const CATEGORY_OPTIONS: ProductCategory[] = [
  'AI Blueprint',
  'Claude & Motion',
  'Ads & Growth',
  'AI Subscription',
];
