/**
 * Konfigurasi URL Checkout Lynk.id NymouseX.
 * Setiap produk di etalase dipetakan 1-ke-1 ke tautan dan judul asli di Lynk.id.
 */

export interface ProductCheckoutConfig {
  productId: string;
  productName: string;
  url: string;
  isConfigured: boolean;
  priceLabel: string;
  priceNeedsVerification: boolean;
}

export const LYNK_STORE_URL = 'https://lynk.id/nymousex';

export const LYNK_CHECKOUT_CONFIG: Record<string, ProductCheckoutConfig> = {
  'ai-money-blueprint': {
    productId: 'ai-money-blueprint',
    productName: 'AI Money Blueprint – Panduan Lengkap Membangun Bisnis Digital dengan AI',
    url: 'https://lynk.id/nymousex/zqx0w8466k80',
    isConfigured: true,
    priceLabel: 'Cek Harga di Lynk.id',
    priceNeedsVerification: true,
  },
  'mel31-animasi-claude': {
    productId: 'mel31-animasi-claude',
    productName: 'Mel31-Animasi Claude',
    url: 'https://lynk.id/nymousex/vr8lp8md80r0',
    isConfigured: true,
    priceLabel: 'Cek Harga di Lynk.id',
    priceNeedsVerification: true,
  },
  'meta-ads-reset': {
    productId: 'meta-ads-reset',
    productName: 'META ADS RESET 0.1 – Belajar Baca Data Iklan',
    url: 'https://lynk.id/nymousex/41ex020o9g6n',
    isConfigured: true,
    priceLabel: 'Cek Harga di Lynk.id',
    priceNeedsVerification: true,
  },
  'gemini-pro-flow-18m': {
    productId: 'gemini-pro-flow-18m',
    productName: 'GEMINI PRO + FLOW 18 BULAN',
    url: 'https://lynk.id/nymousex/75mzvn774l7k',
    isConfigured: true,
    priceLabel: 'Cek Ketersediaan di Lynk.id',
    priceNeedsVerification: true,
  },
  'google-gemini-1m': {
    productId: 'google-gemini-1m',
    productName: 'Google Gemini Subscription 1 Month',
    url: 'https://lynk.id/nymousex/r1d5zpqyz8ny',
    isConfigured: true,
    priceLabel: 'Cek Harga di Lynk.id',
    priceNeedsVerification: true,
  },
  'claude-motion-graphic': {
    productId: 'claude-motion-graphic',
    productName: 'Video Motion Graphic di Claude (Tanpa Claude Pro)',
    url: 'https://lynk.id/nymousex/n2wn8l98wjjz',
    isConfigured: true,
    priceLabel: 'Cek Harga di Lynk.id',
    priceNeedsVerification: true,
  },
  'flowmotion-claude-skill': {
    productId: 'flowmotion-claude-skill',
    productName: 'Skill Edit Motion Graphic Claude (FlowMotion)',
    url: 'https://lynk.id/nymousex/5xg22088dkye',
    isConfigured: true,
    priceLabel: 'Cek Harga di Lynk.id',
    priceNeedsVerification: true,
  },
};

export function getCheckoutConfig(productId: string): ProductCheckoutConfig {
  return (
    LYNK_CHECKOUT_CONFIG[productId] ?? {
      productId,
      productName: 'Produk Digital NymouseX',
      url: LYNK_STORE_URL,
      isConfigured: true,
      priceLabel: 'Cek Harga di Lynk.id',
      priceNeedsVerification: true,
    }
  );
}
