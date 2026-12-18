import React, { useEffect, useMemo, useState } from 'react';
import { DIGITAL_PRODUCTS, DigitalProduct } from '../data/marketplaceData';
import { CustomerReview, REVIEWS_DATA } from '../data/reviewsData';
import {
  handleCardPointerLeave,
  handleCardPointerMove,
  handleMagneticPointerLeave,
  handleMagneticPointerMove,
  useScrollReveal,
} from '../utils/interactiveMotion';
import { MobileFloatingSheet } from './MobileFloatingSheet';

interface ReviewsSectionProps {
  onSelectProduct: (product: DigitalProduct) => void;
  onSpotlightMove: (e: React.PointerEvent<HTMLElement>) => void;
}

type ReviewSort = 'newest' | 'highest';

const LOCAL_REVIEWS_KEY = 'nymousex-user-reviews';

interface LocalSubmittedReview extends CustomerReview {
  isLocalSubmission?: boolean;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function formatStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  onSelectProduct,
}) => {
  const [selectedProductFilter, setSelectedProductFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ReviewSort>('newest');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [composerOpen, setComposerOpen] = useState(false);
  const [mobileReviewsSheetOpen, setMobileReviewsSheetOpen] = useState(false);

  const [localReviews, setLocalReviews] = useState<LocalSubmittedReview[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [formState, setFormState] = useState({
    reviewerName: '',
    role: '',
    productId: DIGITAL_PRODUCTS[0]?.id ?? 'ai-money-blueprint',
    rating: 5 as 1 | 2 | 3 | 4 | 5,
    comment: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(localReviews));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [localReviews]);

  const allReviews: LocalSubmittedReview[] = useMemo(
    () => [...localReviews, ...REVIEWS_DATA],
    [localReviews]
  );

  const verifiedCount = useMemo(
    () => allReviews.filter((r) => r.verifiedPurchase && !r.isDemo).length,
    [allReviews]
  );

  const productFilterOptions = useMemo(() => {
    const map = new Map<string, string>();
    allReviews.forEach((rev) => {
      if (!map.has(rev.productId)) {
        map.set(rev.productId, rev.productName);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [allReviews]);

  const filteredReviews = useMemo(() => {
    const list =
      selectedProductFilter === 'all'
        ? [...allReviews]
        : allReviews.filter((r) => r.productId === selectedProductFilter);

    list.sort((a, b) => {
      if (sortBy === 'highest') {
        if (b.rating !== a.rating) return b.rating - a.rating;
      }
      return b.date.localeCompare(a.date);
    });

    return list;
  }, [allReviews, selectedProductFilter, sortBy]);

  useScrollReveal([selectedProductFilter, sortBy, localReviews.length]);

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedProductFilter, sortBy]);

  const safeIndex =
    filteredReviews.length > 0 ? Math.min(activeIndex, filteredReviews.length - 1) : 0;
  const featuredReview = filteredReviews[safeIndex];

  const handleOpenProductById = (productId: string) => {
    const match = DIGITAL_PRODUCTS.find((p) => p.id === productId);
    if (match) {
      setMobileReviewsSheetOpen(false);
      onSelectProduct(match);
    }
  };

  const handleSubmitReview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = formState.reviewerName.trim();
    const role = formState.role.trim() || 'Pembeli Produk Digital';
    const comment = formState.comment.trim();

    if (name.length < 2) {
      setFormError('Masukkan nama kamu (minimal 2 karakter).');
      return;
    }
    if (comment.length < 15) {
      setFormError('Tulis pengalaman atau ulasan singkat minimal 15 karakter.');
      return;
    }

    const chosenProduct =
      DIGITAL_PRODUCTS.find((p) => p.id === formState.productId) ?? DIGITAL_PRODUCTS[0];
    const now = new Date();
    const isoDate = now.toISOString().slice(0, 10);
    const displayDate = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newReview: LocalSubmittedReview = {
      id: `local-${Date.now()}`,
      reviewerName: name,
      role,
      productId: chosenProduct.id,
      productName: chosenProduct.title,
      rating: formState.rating,
      comment,
      date: isoDate,
      dateDisplay: displayDate,
      verifiedPurchase: false,
      isDemo: false,
      isLocalSubmission: true,
    };

    setLocalReviews((prev) => [newReview, ...prev]);
    setSelectedProductFilter('all');
    setSortBy('newest');
    setActiveIndex(0);
    setFormError(null);
    setSubmittedNotice(true);
    setFormState((prev) => ({
      ...prev,
      reviewerName: '',
      role: '',
      comment: '',
      rating: 5,
    }));
    setComposerOpen(false);
  };

  const renderReviewCard = (
    review: LocalSubmittedReview,
    idx: number,
    options?: { isMobileCarousel?: boolean; inPopup?: boolean }
  ) => {
    const isSelected = idx === safeIndex;
    const isMobileCarousel = Boolean(options?.isMobileCarousel);
    const inPopup = Boolean(options?.inPopup);

    return (
      <article
        key={`${inPopup ? 'popup-' : ''}${review.id}`}
        data-reveal={inPopup || isMobileCarousel ? undefined : ''}
        style={
          !inPopup && !isMobileCarousel
            ? ({ '--reveal-delay': `${(idx % 6) * 80}ms` } as React.CSSProperties)
            : undefined
        }
        onClick={() => setActiveIndex(idx)}
        onPointerMove={
          !inPopup && !isMobileCarousel
            ? (e) => handleCardPointerMove(e, { maxTilt: 3 })
            : undefined
        }
        onPointerLeave={!inPopup && !isMobileCarousel ? handleCardPointerLeave : undefined}
        className={`rounded-2xl border p-5 spotlight-card ${
          !inPopup && !isMobileCarousel ? 'tilt-card' : ''
        } ${
          isMobileCarousel ? 'mobile-snap-card w-[80vw] max-w-[310px]' : ''
        } flex flex-col justify-between cursor-pointer transition-colors ${
          isSelected
            ? 'border-cyan-400/50 bg-[#0d141a]/90'
            : 'border-white/10 bg-[#0e1019]/90 hover:border-violet-400/40'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs tracking-wider text-amber-300">
              {formatStars(review.rating)}
            </span>
          </div>

          <p className="mt-3 text-xs md:text-[13px] text-slate-300 leading-relaxed">
            &ldquo;{review.comment}&rdquo;
          </p>
        </div>

        <div className="mt-5 pt-3.5 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-[10px] font-mono font-bold text-white">
                {getInitials(review.reviewerName)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {review.reviewerName}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{review.role}</div>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
              {review.dateDisplay}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenProductById(review.productId);
            }}
            className="mt-3 w-full text-left text-[11px] font-mono text-cyan-300 hover:underline truncate cursor-pointer"
          >
            {review.productName} →
          </button>
        </div>
      </article>
    );
  };

  return (
    <section className="section" id="reviews">
      <div className="wrap">
        <div className="section-head" data-reveal="">
          <div>
            <div className="eyebrow">Ulasan &amp; Kepercayaan Pembeli</div>
            <h2>Cerita &amp; ulasan pengguna produk NymouseX.</h2>
          </div>
          <p>
            Jelajahi ulasan berdasarkan produk, baca sorotan pengalaman pengguna, atau bagikan
            pengalamanmu setelah menggunakan produk digital NymouseX.
          </p>
        </div>

        {/* Status Bar & Interactive Controls */}
        <div
          data-reveal=""
          style={{ '--reveal-delay': '60ms' } as React.CSSProperties}
          className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0e1019]/90 p-5"
        >
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="font-mono uppercase tracking-wider text-slate-400">
                Ulasan Terverifikasi:
              </span>{' '}
              <strong className="text-white tabular-nums">{verifiedCount}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="reviewSort" className="sr-only">
              Urutkan ulasan
            </label>
            <select
              id="reviewSort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ReviewSort)}
              className="rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-mono text-white focus:border-violet-400 focus:outline-none cursor-pointer"
            >
              <option value="newest">Urutkan: Terbaru</option>
              <option value="highest">Urutkan: Rating Tertinggi</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSubmittedNotice(false);
                setComposerOpen((prev) => !prev);
              }}
              onPointerMove={(e) => handleMagneticPointerMove(e, 3.5)}
              onPointerLeave={handleMagneticPointerLeave}
              className="btn btn-primary btn-magnetic py-2 px-4 text-xs whitespace-nowrap"
            >
              {composerOpen ? 'Tutup Form' : '+ Tulis Ulasan'}
            </button>
          </div>
        </div>

        {submittedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-xl border border-cyan-400/35 bg-cyan-400/10 p-4 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-3"
          >
            <span>
              Terima kasih! Ulasanmu berhasil ditambahkan di tampilan browser ini dan langsung muncul
              di daftar ulasan di bawah.
            </span>
            <button
              type="button"
              onClick={() => setSubmittedNotice(false)}
              className="font-mono text-cyan-300 underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Interactive Review Composer */}
        {composerOpen && (
          <form
            onSubmit={handleSubmitReview}
            noValidate
            className="mb-8 rounded-2xl border border-violet-400/35 bg-[#0e1019]/90 p-6 md:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <div className="eyebrow">Bagikan Pengalamanmu</div>
                <h3 className="mt-2 text-xl font-bold text-white">
                  Tulis Ulasan Produk Digital
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Tersimpan otomatis di perangkatmu
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="reviewName"
                  className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Nama
                </label>
                <input
                  id="reviewName"
                  type="text"
                  placeholder="Nama panggilan / lengkap"
                  value={formState.reviewerName}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, reviewerName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reviewRole"
                  className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Profesi / Peran
                </label>
                <input
                  id="reviewRole"
                  type="text"
                  placeholder="Contoh: Freelancer, UMKM, Kreator"
                  value={formState.role}
                  onChange={(e) => setFormState((prev) => ({ ...prev, role: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reviewProduct"
                  className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Produk yang Dibeli
                </label>
                <select
                  id="reviewProduct"
                  value={formState.productId}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, productId: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                >
                  {DIGITAL_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                Rating Bintang
              </span>
              <div className="flex items-center gap-2" role="group" aria-label="Pilih rating">
                {([1, 2, 3, 4, 5] as const).map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} bintang`}
                    onClick={() => setFormState((prev) => ({ ...prev, rating: star }))}
                    className={`h-9 w-9 rounded-lg border text-base transition-colors cursor-pointer ${
                      star <= formState.rating
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                        : 'border-white/15 bg-white/[0.02] text-slate-400'
                    }`}
                  >
                    ★
                  </button>
                ))}
                <span className="ml-2 text-xs font-mono text-slate-300 tabular-nums">
                  {formState.rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="reviewComment"
                className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Ulasanmu
              </label>
              <textarea
                id="reviewComment"
                rows={3}
                placeholder="Ceritakan bagian apa yang paling membantu dari produk ini..."
                value={formState.comment}
                onChange={(e) => setFormState((prev) => ({ ...prev, comment: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-rose-300 m-0">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="btn btn-ghost py-2.5 px-4 text-xs"
              >
                Batal
              </button>
              <button type="submit" className="btn btn-primary py-2.5 px-5 text-xs">
                Kirim Ulasan ↗
              </button>
            </div>
          </form>
        )}

        {/* Verified-only empty state (no fabricated reviews) */}
        {allReviews.length === 0 && (
          <div
            data-reveal=""
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
            className="rounded-2xl border border-white/10 bg-[#0e1019]/90 p-6 md:p-8"
          >
            <h3 className="text-lg font-bold text-white">Belum ada ulasan pelanggan.</h3>
            <p className="mt-2 text-sm text-slate-300">
              Jadilah salah satu pengguna pertama yang membagikan pengalaman bersama NymouseX.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Ulasan ditampilkan hanya setelah tersedia melalui mekanisme resmi yang didukung
              proyek.
            </p>
          </div>
        )}

        {/* Interactive Featured Spotlight Quote Carousel */}
        {featuredReview && (
          <div
            data-reveal=""
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
            className="mb-7 rounded-2xl border border-violet-400/35 bg-gradient-to-br from-[#16152c]/95 via-[#10121e]/95 to-[#0b1318]/95 p-5 sm:p-6 md:p-9 spotlight-card tilt-card"
            onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 2 })}
            onPointerLeave={handleCardPointerLeave}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <span
                  className="text-sm tracking-widest text-amber-300"
                  aria-label={`Rating ${featuredReview.rating} dari 5`}
                >
                  {formatStars(featuredReview.rating)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Ulasan sebelumnya"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === 0 ? filteredReviews.length - 1 : prev - 1
                    )
                  }
                  className="h-8 w-8 rounded-lg border border-white/15 bg-white/[0.03] text-white hover:border-cyan-300/60 transition-colors cursor-pointer"
                >
                  ←
                </button>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums px-1">
                  {safeIndex + 1} / {filteredReviews.length}
                </span>
                <button
                  type="button"
                  aria-label="Ulasan berikutnya"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % filteredReviews.length)
                  }
                  className="h-8 w-8 rounded-lg border border-white/15 bg-white/[0.03] text-white hover:border-cyan-300/60 transition-colors cursor-pointer"
                >
                  →
                </button>
              </div>
            </div>

            <blockquote className="mt-5 md:mt-6 text-base sm:text-lg md:text-2xl font-bold text-white leading-relaxed tracking-tight m-0 text-pretty">
              &ldquo;{featuredReview.comment}&rdquo;
            </blockquote>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/35 bg-violet-400/15 text-xs font-mono font-bold text-violet-300">
                  {getInitials(featuredReview.reviewerName)}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">
                    {featuredReview.reviewerName}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {featuredReview.role} · {featuredReview.dateDisplay}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenProductById(featuredReview.productId)}
                className="rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:border-cyan-400/50 transition-colors cursor-pointer max-w-full truncate"
              >
                Produk: {featuredReview.productName} ↗
              </button>
            </div>
          </div>
        )}

        {/* Filter Tabs by Product */}
        <div
          data-reveal=""
          style={{ '--reveal-delay': '60ms' } as React.CSSProperties}
          className="mb-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter ulasan berdasarkan produk"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedProductFilter === 'all'}
            className={`filter-btn whitespace-nowrap ${
              selectedProductFilter === 'all' ? 'active' : ''
            }`}
            onClick={() => setSelectedProductFilter('all')}
          >
            Semua ({allReviews.length})
          </button>
          {productFilterOptions.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selectedProductFilter === item.id}
              className={`filter-btn whitespace-nowrap ${
                selectedProductFilter === item.id ? 'active' : ''
              }`}
              onClick={() => setSelectedProductFilter(item.id)}
            >
              {item.name.split('–')[0].trim()}
            </button>
          ))}
        </div>

        {/* Mobile Compact Swipe Carousel + Floating Popup Trigger */}
        {allReviews.length > 0 && (
          <div className="md:hidden">
            <div className="mobile-snap-row">
              {filteredReviews.map((review, idx) =>
                renderReviewCard(review, idx, { isMobileCarousel: true })
              )}
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 truncate">
                Geser ulasan →
              </span>
              <button
                type="button"
                onClick={() => setMobileReviewsSheetOpen(true)}
                className="rounded-lg border border-violet-400/35 bg-violet-400/10 px-3 py-2 text-xs font-semibold leading-none text-violet-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                Baca Semua Ulasan ({filteredReviews.length}) ↗
              </button>
            </div>
          </div>
        )}

        {/* Desktop 100% Preserved Review Cards Grid */}
        {allReviews.length > 0 && (
          <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReviews.map((review, idx) => renderReviewCard(review, idx))}
          </div>
        )}
      </div>

      {/* Mobile Floating Popup for All Reviews */}
      <MobileFloatingSheet
        open={mobileReviewsSheetOpen}
        onClose={() => setMobileReviewsSheetOpen(false)}
        eyebrow="Ulasan Pembeli"
        title={`Semua Ulasan (${filteredReviews.length})`}
        subtitle="Scroll ke bawah untuk membaca seluruh cerita pengguna produk NymouseX."
      >
        <div className="space-y-3.5">
          {filteredReviews.map((review, idx) =>
            renderReviewCard(review, idx, { inPopup: true })
          )}
        </div>
      </MobileFloatingSheet>
    </section>
  );
};
