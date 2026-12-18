/**
 * Data harga & bonus produk NymouseX — TERVERIFIKASI dari halaman Lynk.id resmi.
 *
 * Tanggal verifikasi: 18 Desember 2026 (browser, read-only).
 * Sumber: halaman produk resmi di https://lynk.id/nymousex/<kode>
 *
 * Aturan:
 * - `promo`  = harga yang benar-benar dibayar pembeli di Lynk.id.
 * - `original` = harga coret / nilai paket sesuai yang tertera di Lynk.id.
 *               `undefined` berarti Lynk.id tidak menampilkan harga coret,
 *               sehingga kita TIDAK mengarang harga coret / diskon palsu.
 * - `bonus`  = bonus yang benar-benar tercantum di halaman Lynk.id.
 *               `valueAmount: 0` berarti Lynk.id tidak menyebut nilai rupiah,
 *               sehingga bonus tetap ditampilkan tanpa angka karangan.
 * - Tidak ada satu pun angka di file ini yang diestimasi atau asal-asalan.
 */

import { ScalevBonusItem } from './productTypes';

export type ProductStockStatus = 'available' | 'low' | 'out-of-stock';

export interface VerifiedProductPricing {
  productId: string;
  promo: number;
  original?: number;
  stock: ProductStockStatus;
  stockNote?: string;
  /** Catatan khusus harga, mis. produk dengan "custom pay" di Lynk.id. */
  priceNote?: string;
  /** Nilai utama materi (tanpa bonus) bila Lynk.id menyebutkannya. */
  mainMaterialValue?: number;
  bonuses: Array<Omit<ScalevBonusItem, 'id'>>;
  verifiedAt: string;
}

const VERIFIED_AT = '2026-12-18';

export const VERIFIED_PRODUCT_PRICING: Record<string, VerifiedProductPricing> = {
  'ai-money-blueprint': {
    productId: 'ai-money-blueprint',
    promo: 99000,
    original: 1657000,
    mainMaterialValue: 899000,
    stock: 'available',
    bonuses: [
      {
        title: 'Bonus #1: E-Book “Mengapa AI Bisa Menjadi Mesin Penghasil Uang”',
        description:
          'E-book pengantar mindset & peluang menghasilkan uang dengan AI, termasuk cara memilih arah yang masuk akal untuk pemula.',
        valueAmount: 50000,
        badgeLabel: 'BONUS E-BOOK #1',
      },
      {
        title: 'Bonus #2: E-Book “Revolusi AI & Perubahan Cara Manusia Menghasilkan Uang”',
        description:
          'E-book membahas pergeseran cara orang mencari nafkah di era AI beserta implikasi praktisnya untuk produk digital.',
        valueAmount: 80000,
        badgeLabel: 'BONUS E-BOOK #2',
      },
      {
        title: 'Bonus #3: E-Book “Panduan Membuat & Mengulas Produk Digital”',
        description:
          'E-book inti untuk menyusun produk digital yang layak dijual beserta cara mengulasnya agar kualitasnya konsisten.',
        valueAmount: 499000,
        badgeLabel: 'BONUS E-BOOK #3',
      },
      {
        title: 'Bonus #4: E-Book “Ide Produk Digital Miliaran untuk Pemula”',
        description:
          'Kumpulan ide produk digital bernilai miliaran yang bisa ditiru pemula, lengkap dengan sudut pandang pasar.',
        valueAmount: 129000,
        badgeLabel: 'BONUS E-BOOK #4',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },

  'mel31-animasi-claude': {
    productId: 'mel31-animasi-claude',
    promo: 49000,
    original: 99000,
    stock: 'available',
    bonuses: [
      {
        title: 'Bonus: 4 Video Tutorial Pembuatan Animasi Sekolah',
        description:
          'Video panduan praktis dari upload skill, membuat storyboard & naskah VO, hingga menghasilkan MP4 9:16 siap unggah.',
        valueAmount: 0,
        badgeLabel: 'BONUS VIDEO TUTORIAL',
      },
      {
        title: 'Bonus: E-Book Panduan Kustomisasi Seragam & Karakter',
        description:
          'Panduan bergambar untuk membuat animasi memakai seragam sekolah sendiri dan menjaga identitas visual sekolah.',
        valueAmount: 0,
        badgeLabel: 'BONUS E-BOOK',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },

  'meta-ads-reset': {
    productId: 'meta-ads-reset',
    promo: 99000,
    original: 299000,
    stock: 'available',
    bonuses: [
      {
        title: 'Bonus: Template Catatan Metrik Iklan Harian',
        description:
          'Lembar kerja terstruktur untuk mencatat CTR, CPC, CPM, dan ROAS setiap kampanye agar keputusan tidak lagi relies pada feeling.',
        valueAmount: 0,
        badgeLabel: 'BONUS TEMPLATE',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },

  'gemini-pro-flow-18m': {
    productId: 'gemini-pro-flow-18m',
    promo: 95000,
    stock: 'out-of-stock',
    stockNote: 'Stok 0 di Lynk.id — paket sedang tidak tersedia.',
    bonuses: [
      {
        title: 'Bonus: Panduan Aktivasi Cepat Lewat Tautan',
        description:
          'Panduan singkat cara mengaktifkan Gemini Pro 18 bulan beserta akses Flow 1.000 kredit per bulan setelah pembayaran.',
        valueAmount: 0,
        badgeLabel: 'BONUS PANDUAN',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },

  'google-gemini-1m': {
    productId: 'google-gemini-1m',
    promo: 19999,
    stock: 'low',
    stockNote: 'Stok terbatas di Lynk.id.',
    priceNote: 'Paket 1 tahun tersedia di halaman Lynk.id seharga Rp 170.000.',
    bonuses: [
      {
        title: 'Bonus: Panduan Aktivasi Google Family Sharing',
        description:
          'Langkah demi langkahヒートukan akun Gmail pribadi ke undangan Google Family Sharing agar Gemini Pro, Imagen 4, dan Veo 3 aktif.',
        valueAmount: 0,
        badgeLabel: 'BONUS PANDUAN',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },

  'claude-motion-graphic': {
    productId: 'claude-motion-graphic',
    promo: 10000,
    stock: 'available',
    priceNote:
      'Produk ini memakai “custom pay” di Lynk.id — Rp 10.000 adalah harga yang disarankan/minimum, pembeli bebas berinstitusi di atasnya.',
    bonuses: [
      {
        title: 'Bonus: 2 Video Kursus totaling 31 Menit',
        description:
          'Part 1 (13:12) Motion Graphic dan Part 2 (18:36) Motion Graphic Tools Implementation — alur dari ide sampai video selesai.',
        valueAmount: 0,
        badgeLabel: 'BONUS VIDEO KURSUS',
      },
      {
        title: 'Bonus: Tools Pendukung Produksi & Voice Over',
        description:
          'Daftar alat pendukung untuk mempercepat produksi visual dan menyisipkan voice over tanpa langganan layanan voice over.',
        valueAmount: 0,
        badgeLabel: 'BONUS TOOLS',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },

  'flowmotion-claude-skill': {
    productId: 'flowmotion-claude-skill',
    promo: 89000,
    original: 149000,
    stock: 'available',
    bonuses: [
      {
        title: 'Bonus: Panduan Penggunaan FlowMotion (PDF)',
        description:
          'Dokumen PDF penggunaan skill FlowMotion: alur transkrip per kata, review storyboard, Panel Revisi, sampai render MP4.',
        valueAmount: 0,
        badgeLabel: 'BONUS PANDUAN PDF',
      },
    ],
    verifiedAt: VERIFIED_AT,
  },
};

/** Harga coret hanya ditampilkan bila benar-benar tertera di Lynk.id. */
export function getVerifiedPricing(productId: string): VerifiedProductPricing | undefined {
  return VERIFIED_PRODUCT_PRICING[productId];
}

/** Total bonus yang punya nilai rupiah resmi. */
export function getVerifiedBonusTotal(productId: string): number {
  const pricing = VERIFIED_PRODUCT_PRICING[productId];
  if (!pricing) return 0;
  return pricing.bonuses.reduce((sum, b) => sum + (b.valueAmount || 0), 0);
}

/**
 * Total nilai paket yang ditampilkan pada box harga.
 * Hanya dihitung dari angka yang benar-benar tertera di Lynk.id.
 */
export function getVerifiedTotalValue(productId: string, fallbackOriginal?: number): number {
  const pricing = VERIFIED_PRODUCT_PRICING[productId];
  if (!pricing) return fallbackOriginal ?? 0;
  if (pricing.original !== undefined) return pricing.original;
  return (pricing.mainMaterialValue ?? 0) + getVerifiedBonusTotal(productId);
}

/** Nominal hemat = nilai paket − harga promo. 0 bila tidak ada harga coret resmi. */
export function getVerifiedSavings(productId: string): number {
  const pricing = VERIFIED_PRODUCT_PRICING[productId];
  if (!pricing || pricing.original === undefined) return 0;
  return Math.max(0, pricing.original - pricing.promo);
}

/** Persentase hemat, dibulatkan ke bawah. 0 bila tidak ada harga coret resmi. */
export function getVerifiedDiscountPercent(productId: string): number {
  const pricing = VERIFIED_PRODUCT_PRICING[productId];
  if (!pricing || pricing.original === undefined || pricing.original <= 0) return 0;
  return Math.floor(((pricing.original - pricing.promo) / pricing.original) * 100);
}
