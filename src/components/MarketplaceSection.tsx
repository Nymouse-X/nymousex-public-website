import React, { useMemo, useState } from 'react';
import { getCheckoutConfig, LYNK_STORE_URL } from '../data/checkoutConfig';
import {
  DIGITAL_PRODUCTS,
  DigitalProduct,
  ProductCategory,
} from '../data/marketplaceData';
import {
  handleCardPointerLeave,
  handleCardPointerMove,
  handleMagneticPointerLeave,
  handleMagneticPointerMove,
  useScrollReveal,
} from '../utils/interactiveMotion';
import { MobileFloatingSheet } from './MobileFloatingSheet';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

type CategoryFilter = 'All' | ProductCategory;

const PRODUCT_CATEGORIES: CategoryFilter[] = [
  'All',
  'AI Blueprint',
  'Claude & Motion',
  'Ads & Growth',
  'AI Subscription',
];

interface MarketplaceSectionProps {
  onViewProduct: (product: DigitalProduct) => void;
  onBuyProduct: (product: DigitalProduct) => void;
  onSpotlightMove: (e: React.PointerEvent<HTMLElement>) => void;
}

export const MarketplaceSection: React.FC<MarketplaceSectionProps> = ({
  onViewProduct,
  onBuyProduct,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileCatalogSheetOpen, setMobileCatalogSheetOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DIGITAL_PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.title.toLowerCase().includes(q) ||
        product.summary.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  // Re-trigger reveal observer when category or search changes so newly mounted cards animate in
  useScrollReveal([selectedCategory, searchQuery]);

  const renderProductCard = (
    product: DigitalProduct,
    idx: number,
    options?: { isMobileCarousel?: boolean; inPopup?: boolean }
  ) => {
    const checkout = getCheckoutConfig(product.id);
    const isMobileCarousel = Boolean(options?.isMobileCarousel);
    const inPopup = Boolean(options?.inPopup);

    return (
      <article
        key={`${inPopup ? 'popup-' : ''}${product.id}`}
        data-reveal={inPopup || isMobileCarousel ? undefined : ''}
        style={
          !inPopup && !isMobileCarousel
            ? ({ '--reveal-delay': `${(idx % 6) * 80}ms` } as React.CSSProperties)
            : undefined
        }
        className={`product spotlight-card ${!inPopup && !isMobileCarousel ? 'tilt-card' : ''} ${
          isMobileCarousel ? 'mobile-snap-card w-[83vw] max-w-[330px]' : ''
        } ${product.featured ? 'border-violet-400/45 shadow-lg shadow-violet-950/25' : ''}`}
        onPointerMove={
          !inPopup && !isMobileCarousel
            ? (e) => handleCardPointerMove(e, { maxTilt: 3.4 })
            : undefined
        }
        onPointerLeave={!inPopup && !isMobileCarousel ? handleCardPointerLeave : undefined}
      >
        <ThemeAdaptiveMedia
          darkImage={product.darkImage}
          lightImage={product.lightImage}
          fallbackImage={product.imageUrl}
          alt={product.imageAlt ?? product.title}
          variant="card"
          hoverZoom
          withBottomScrim
          className="aspect-[4/3] cursor-pointer group"
          onClick={() => {
            if (inPopup) setMobileCatalogSheetOpen(false);
            onViewProduct(product);
          }}
          fallbackContent={
            <div className={`h-full w-full product-cover cover-accent-${product.coverAccent}`}>
              <div className="cover-sheet">
                <span className="cover-mark">{product.coverMark}</span>
                <span className="cover-title">
                  {product.coverTitleLines.map((line, lineIdx) => (
                    <React.Fragment key={line}>
                      {line}
                      {lineIdx < product.coverTitleLines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </span>
                <span className="cover-lines" />
              </div>
            </div>
          }
        />

        <div className="product-body">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
            <span className="text-cyan-300 truncate">{product.category}</span>
            {product.badge && (
              <span
                className={`shrink-0 ${
                  product.featured
                    ? 'text-violet-300'
                    : product.id === 'gemini-pro-flow-18m'
                      ? 'text-amber-300'
                      : 'text-slate-400'
                }`}
              >
                {product.badge}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-base sm:text-lg font-bold text-white leading-snug text-balance">
            {product.title}
          </h3>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed flex-1">
            {product.summary}
          </p>

          <div className="mt-3 pt-3 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between gap-2 min-w-0">
            <span className="font-mono text-violet-200 whitespace-nowrap tabular-nums">
              {checkout.priceLabel}
            </span>
            <span className="font-mono text-cyan-300/90 truncate min-w-0">
              {checkout.url.replace('https://', '')}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-2.5 text-xs font-semibold text-white hover:border-violet-400/60 hover:bg-violet-400/10 transition-all duration-200 cursor-pointer whitespace-nowrap"
              onClick={() => {
                if (inPopup) setMobileCatalogSheetOpen(false);
                onViewProduct(product);
              }}
            >
              Lihat Detail
            </button>
            {checkout.isConfigured ? (
              <a
                href={checkout.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cta-gradient rounded-lg bg-gradient-to-r from-[#bdb3ff] via-[#9b8cff] to-[#69e3d1] px-3 py-2.5 text-xs font-bold text-[#06070b] text-center whitespace-nowrap"
              >
                {product.id === 'gemini-pro-flow-18m'
                  ? 'Cek Stok ↗'
                  : 'Beli Sekarang ↗'}
              </a>
            ) : (
              <button
                type="button"
                className="btn-cta-gradient rounded-lg bg-gradient-to-r from-[#bdb3ff] via-[#9b8cff] to-[#69e3d1] px-3 py-2.5 text-xs font-bold text-[#06070b] cursor-pointer whitespace-nowrap"
                onClick={() => {
                  if (inPopup) setMobileCatalogSheetOpen(false);
                  onBuyProduct(product);
                }}
              >
                Beli Sekarang ↗
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="section" id="products">
      <div className="wrap">
        <div className="section-head" data-reveal="">
          <div>
            <div className="eyebrow">Etalase Produk Digital</div>
            <h2>Semua produk digital NymouseX.</h2>
          </div>
          <p>
            Jelajahi etalase produk digital NymouseX termasuk AI Money Blueprint, atau kunjungi
            toko resmi Lynk.id untuk melihat seluruh katalog dan harga terbaru.
          </p>
        </div>

        {/* Category Filter & Search Controls */}
        <div
          id="product-categories"
          data-reveal=""
          style={{ '--reveal-delay': '60ms' } as React.CSSProperties}
          className="mb-6 md:mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter kategori produk digital"
          >
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`filter-btn whitespace-nowrap shrink-0 ${
                  selectedCategory === category ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="productSearch" className="sr-only">
              Cari produk digital
            </label>
            <input
              id="productSearch"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk, topik, atau kategori..."
              className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Marketplace Catalog */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0e1019] p-10 text-center">
            <p className="text-sm text-slate-300">
              Tidak ada produk yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              className="btn btn-ghost mt-4"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Compact Swipe Carousel + Floating Popup Trigger */}
            <div className="md:hidden">
              <div className="mobile-snap-row">
                {filteredProducts.map((product, idx) =>
                  renderProductCard(product, idx, { isMobileCarousel: true })
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 truncate">
                  Geser produk ({filteredProducts.length} item) →
                </span>
                <button
                  type="button"
                  onClick={() => setMobileCatalogSheetOpen(true)}
                  className="rounded-lg border border-violet-400/35 bg-violet-400/10 px-3 py-2 text-xs font-semibold leading-none text-violet-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Lihat Semua (Popup) ↗
                </button>
              </div>
            </div>

            {/* Desktop 100% Preserved 3-Column Grid */}
            <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product, idx) => renderProductCard(product, idx))}
            </div>
          </>
        )}

        {/* Direct Lynk.id Storefront Banner for Full Catalog */}
        <div
          data-reveal=""
          style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
          className="mt-8 rounded-2xl border border-cyan-400/25 bg-gradient-to-r from-[#121528] via-[#101420] to-[#0c191c] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 spotlight-card tilt-card"
          onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 1.8 })}
          onPointerLeave={handleCardPointerLeave}
        >
          <div className="min-w-0">
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
              Official Lynk.id Storefront
            </div>
            <h3 className="mt-1.5 text-xl md:text-2xl font-bold text-white leading-snug text-balance">
              Lihat semua produk lengkap &amp; harga promo di Lynk.id NymouseX
            </h3>
            <p className="mt-2 text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed m-0">
              Seluruh produk digital NymouseX—termasuk AI Money Blueprint dan rilisan lainnya—dapat
              diakses, dibeli, dan diunduh langsung melalui halaman resmi kami di{' '}
              <span className="font-mono text-white">lynk.id/nymousex</span>.
            </p>
          </div>
          <a
            href={LYNK_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-magnetic whitespace-nowrap shrink-0"
            onPointerMove={(e) => handleMagneticPointerMove(e, 4.5)}
            onPointerLeave={handleMagneticPointerLeave}
          >
            Buka Semua Produk di Lynk.id <span className="arrow">↗</span>
          </a>
        </div>
      </div>

      {/* Mobile Floating Popup for Vertical Scrolling through All Products */}
      <MobileFloatingSheet
        open={mobileCatalogSheetOpen}
        onClose={() => setMobileCatalogSheetOpen(false)}
        eyebrow="Etalase Produk Digital"
        title={`Semua Produk (${filteredProducts.length})`}
        subtitle="Scroll ke bawah di dalam popup untuk melihat seluruh produk digital NymouseX."
        footer={
          <a
            href={LYNK_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary w-full justify-center"
          >
            Buka Toko Resmi Lynk.id <span className="arrow">↗</span>
          </a>
        }
      >
        <div className="space-y-4">
          {filteredProducts.map((product, idx) =>
            renderProductCard(product, idx, { inPopup: true })
          )}
        </div>
      </MobileFloatingSheet>
    </section>
  );
};
