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
 * Data Review Pelanggan.
 * Catatan: Entri dengan `isDemo: true` adalah contoh preview desain dan wajib diberi label "DEMO REVIEW".
 * Entri asli dari pembeli terverifikasi nantinya ditambahkan dengan `verifiedPurchase: true` dan `isDemo: false`.
 */
export const REVIEWS_DATA: CustomerReview[] = [
  {
    id: 'demo-1',
    reviewerName: 'Andi Pratama',
    role: 'Freelancer',
    productId: 'ai-money-blueprint',
    productName: 'AI Money Blueprint',
    rating: 5,
    comment:
      'Struktur materinya runtut dari dasar sampai praktik. Sangat membantu buat freelancer yang ingin merapikan workflow AI tanpa bingung mulai dari mana.',
    date: '2026-11-18',
    dateDisplay: '18 Nov 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
  {
    id: 'demo-2',
    reviewerName: 'Rina Maharani',
    role: 'Mahasiswa',
    productId: 'ai-money-blueprint',
    productName: 'AI Money Blueprint',
    rating: 5,
    comment:
      'Penjelasan peta skill AI dan pembagian stack gratis vs berbayar sangat ramah pemula. Jadi tahu tools mana yang cukup pakai versi gratis dulu.',
    date: '2026-11-15',
    dateDisplay: '15 Nov 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
  {
    id: 'demo-3',
    reviewerName: 'Fajar Ramadhan',
    role: 'Content Creator',
    productId: 'mel31-animasi-claude',
    productName: 'Mel31-Animasi Claude',
    rating: 5,
    comment:
      'File skill, template storyboard, dan 4 video tutorialnya memudahkan pembuatan animasi Reels/TikTok secara konsisten.',
    date: '2026-11-12',
    dateDisplay: '12 Nov 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
  {
    id: 'demo-4',
    reviewerName: 'Dinda Putri',
    role: 'Online Seller',
    productId: 'meta-ads-reset',
    productName: 'META ADS RESET 0.1 – Belajar Baca Data Iklan',
    rating: 5,
    comment:
      'Akhirnya paham cara membaca metrik iklan Meta Ads dengan objektif sebelum mengambil keputusan lanjut atau stop campaign.',
    date: '2026-11-09',
    dateDisplay: '9 Nov 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
  {
    id: 'demo-5',
    reviewerName: 'Rizky Saputra',
    role: 'Video Creator',
    productId: 'claude-motion-graphic',
    productName: 'Video Motion Graphic di Claude (Tanpa Claude Pro)',
    rating: 5,
    comment:
      'Workflow-nya praktis karena bisa jalan tanpa langganan Pro dan mendukung rasio Reels 9:16 maupun widescreen 16:9.',
    date: '2026-11-05',
    dateDisplay: '5 Nov 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
  {
    id: 'demo-6',
    reviewerName: 'Bagas Wijaya',
    role: 'Motion Editor',
    productId: 'flowmotion-claude-skill',
    productName: 'Skill Edit Motion Graphic Claude (FlowMotion)',
    rating: 5,
    comment:
      'Integrasi Claude Code dan Remotion membuat sinkronisasi audio talking head ke motion graphic jauh lebih cepat dan rapi.',
    date: '2026-10-28',
    dateDisplay: '28 Okt 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
  {
    id: 'demo-7',
    reviewerName: 'Nabila Zahra',
    role: 'Digital Creator',
    productId: 'google-gemini-1m',
    productName: 'Google Gemini Subscription 1 Month',
    rating: 5,
    comment:
      'Proses aktivasi Family Sharing jelas dan langsung bisa dipakai untuk riset Gemini Pro sekaligus eksplor visual Imagen 4 & Veo 3.',
    date: '2026-10-22',
    dateDisplay: '22 Okt 2026',
    verifiedPurchase: false,
    isDemo: true,
  },
];
