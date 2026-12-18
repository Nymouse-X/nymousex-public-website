import React, { useMemo, useState } from 'react';
import { getCheckoutConfig, LYNK_STORE_URL } from '../data/checkoutConfig';
import {
  DIGITAL_PRODUCTS,
  DigitalProduct,
  ProductCategory,
} from '../data/marketplaceData';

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
  onSpotlightMove,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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

  return (
    <section className="section" id="products">
      <div className="wrap">
        <div className="section-head">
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
          className="mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4"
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
              className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Marketplace Catalog Grid (termasuk AI Money Blueprint di dalam etalase!) */}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => {
              const checkout = getCheckoutConfig(product.id);
              const showPhoto = Boolean(product.imageUrl) && !failedImages[product.id];

              return (
                <article
                  key={product.id}
                  className={`product spotlight-card ${
                    product.featured ? 'border-violet-400/45 shadow-lg shadow-violet-950/25' : ''
                  }`}
                  onPointerMove={onSpotlightMove}
                >
                  <div
                    className={`relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#10121c] ${
                      !showPhoto ? `product-cover cover-accent-${product.coverAccent}` : ''
                    }`}
                    onClick={() => onViewProduct(product)}
                  >
                    {showPhoto ? (
                      <>
                        <img
                          src={product.imageUrl}
                          alt={product.imageAlt ?? product.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1019]/80 via-transparent to-transparent" />
                      </>
                    ) : (
                      <div className="cover-sheet">
                        <span className="cover-mark">{product.coverMark}</span>
                        <span className="cover-title">
                          {product.coverTitleLines.map((line, idx) => (
                            <React.Fragment key={line}>
                              {line}
                              {idx < product.coverTitleLines.length - 1 && <br />}
                            </React.Fragment>
                          ))}
                        </span>
                        <span className="cover-lines" />
                      </div>
                    )}
                  </div>

                  <div className="product-body">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
                      <span className="text-cyan-300">{product.category}</span>
                      {product.badge && (
                        <span
                          className={
                            product.featured
                              ? 'text-violet-300'
                              : product.id === 'gemini-pro-flow-18m'
                                ? 'text-amber-300'
                                : 'text-slate-400'
                          }
                        >
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold text-white">{product.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed flex-1">
                      {product.summary}
                    </p>

                    <div className="mt-3 pt-3 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between gap-2">
                      <span className="font-mono text-violet-200">{checkout.priceLabel}</span>
                      <span className="font-mono text-cyan-300/90 truncate max-w-[140px]">
                        {checkout.url.replace('https://', '')}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        className="rounded-lg border border-white/15 bg-white/[0.03] px-3 py-2.5 text-xs font-semibold text-white hover:border-violet-400/60 hover:bg-violet-400/10 transition-colors cursor-pointer whitespace-nowrap"
                        onClick={() => onViewProduct(product)}
                      >
                        Lihat Detail
                      </button>
                      {checkout.isConfigured ? (
                        <a
                          href={checkout.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-gradient-to-r from-[#bdb3ff] via-[#9b8cff] to-[#69e3d1] px-3 py-2.5 text-xs font-bold text-[#06070b] hover:opacity-95 transition-opacity text-center whitespace-nowrap"
                        >
                          {product.id === 'gemini-pro-flow-18m'
                            ? 'Cek Stok ↗'
                            : 'Beli Sekarang ↗'}
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="rounded-lg bg-gradient-to-r from-[#bdb3ff] via-[#9b8cff] to-[#69e3d1] px-3 py-2.5 text-xs font-bold text-[#06070b] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                          onClick={() => onBuyProduct(product)}
                        >
                          Beli Sekarang ↗
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Direct Lynk.id Storefront Banner for Full Catalog */}
        <div
          className="mt-8 rounded-2xl border border-cyan-400/25 bg-gradient-to-r from-[#121528] via-[#101420] to-[#0c191c] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 spotlight-card"
          onPointerMove={onSpotlightMove}
        >
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
              Official Lynk.id Storefront
            </div>
            <h3 className="mt-1.5 text-xl md:text-2xl font-bold text-white">
              Lihat semua produk lengkap &amp; harga promo di Lynk.id NymouseX
            </h3>
            <p className="mt-1.5 text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Seluruh produk digital NymouseX—termasuk AI Money Blueprint dan rilisan lainnya—dapat
              diakses, dibeli, dan diunduh langsung melalui halaman resmi kami di{' '}
              <span className="font-mono text-white">lynk.id/nymousex</span>.
            </p>
          </div>
          <a
            href={LYNK_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary whitespace-nowrap shrink-0"
          >
            Buka Semua Produk di Lynk.id <span className="arrow">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
};
