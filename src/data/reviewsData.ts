export interface CustomerReview {
  id: string;
  reviewerName: string;
  role: string;
  productId: string;
  productName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  date: string; // ISO date string YYYY-MM-DD for accurate sorting
  dateDisplay: string;
  verifiedPurchase: boolean;
  isDemo: boolean;
}

export interface TransactionStats {
  totalVerifiedSales: number;
  byProduct: Record<string, number>;
}

/**
 * Statistik transaksi asli.
 * Jangan ubah menjadi angka perkiraan; hanya isi berdasarkan data transaksi yang tercatat.
 */
export const TRANSACTION_STATS: TransactionStats = {
  totalVerifiedSales: 0,
  byProduct: {
    'ai-money-blueprint': 0,
    'mel31-animasi-claude': 0,
    'meta-ads-reset': 0,
    'gemini-pro-flow-18m': 0,
    'google-gemini-1m': 0,
    'claude-motion-graphic': 0,
    'flowmotion-claude-skill': 0,
  },
};

/**
 * Ulasan pelanggan terverifikasi.
 *
 * Proyek ini belum memiliki integrasi pengambilan ulasan Lynk.id, jadi array ini
 * sengaja dikosongkan. Jangan isi dengan data contoh, estimasi, atau testimoni fiktif.
 * Entri baru hanya boleh ditambahkan setelah tersedia melalui mekanisme yang benar-benar
 * didukung proyek dan dapat diverifikasi (`verifiedPurchase: true`, `isDemo: false`).
 */
export const REVIEWS_DATA: CustomerReview[] = [
  // Review asli dari pembeli terverifikasi ditambahkan di sini dengan
  // `verifiedPurchase: true` dan `isDemo: false`. Kosong sampai data resmi tersedia.
];
