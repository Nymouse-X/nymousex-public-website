import React from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Gift,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  formatRupiah,
  ManagedProduct,
  PageBlock,
  sanitizeExternalUrl,
} from '../data/productTypes';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

interface ScalevPageRendererProps {
  product: ManagedProduct;
  previewDevice?: 'desktop' | 'mobile';
  isEditorPreview?: boolean;
  activeBlockId?: string | null;
  onSelectBlock?: (blockId: string) => void;
  onTrackBuyClick?: (productId: string) => void;
}

export const ScalevPageRenderer: React.FC<ScalevPageRendererProps> = ({
  product,
  previewDevice = 'desktop',
  isEditorPreview = false,
  activeBlockId = null,
  onSelectBlock,
  onTrackBuyClick,
}) => {
  const isMobileFrame = previewDevice === 'mobile';
  const defaultCheckoutUrl = sanitizeExternalUrl(product.checkoutUrl);

  const scrollToPricing = () => {
    const targetId = isEditorPreview
      ? `preview-pricing-${product.id}`
      : 'scalev-pricing';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderBlock = (block: PageBlock) => {
    switch (block.type) {
      case 'scalev-hero': {
        const heroImg = block.heroImageUrl || product.darkImage || product.imageUrl;
        const heroLightImg = block.heroImageUrl ? undefined : product.lightImage;
        return (
          <section className="scalev-section scalev-hero-card">
            <div
              className={`grid gap-7 items-center ${
                isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
              }`}
            >
              <div className={isMobileFrame ? '' : 'lg:col-span-7'}>
                {block.eyebrow && (
                  <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                    {block.eyebrow}
                  </div>
                )}

                <h1
                  className={`mt-3 font-extrabold tracking-tight text-white leading-[1.08] text-balance ${
                    isMobileFrame ? 'text-2xl' : 'text-3xl sm:text-4xl md:text-[42px]'
                  }`}
                >
                  {block.headline || product.title}
                </h1>

                {block.subheadline && (
                  <p
                    className={`mt-4 text-slate-300 leading-relaxed ${
                      isMobileFrame ? 'text-sm' : 'text-sm md:text-base'
                    }`}
                  >
                    {block.subheadline}
                  </p>
                )}

                {block.painBullets && block.painBullets.length > 0 && (
                  <div className="mt-6 space-y-2.5">
                    <div className="text-xs font-semibold text-slate-200">
                      Apakah ini yang sedang Anda rasakan?
                    </div>
                    <ul className="space-y-2 m-0 p-0 list-none">
                      {block.painBullets.map((point, idx) => (
                        <li
                          key={`${block.id}-pain-${idx}`}
                          className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                        >
                          <AlertCircle
                            className="h-4 w-4 shrink-0 text-rose-400 mt-0.5 scalev-pain-icon"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToPricing}
                    className="scalev-red-cta inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap"
                  >
                    <span>{block.heroCtaText || 'Lihat Penawaran Promo'}</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="text-xs text-slate-400 tabular-nums">
                    Promo hari ini:{' '}
                    <strong className="text-white font-bold">
                      {formatRupiah(product.pricePromo)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className={isMobileFrame ? '' : 'lg:col-span-5'}>
                <ThemeAdaptiveMedia
                  darkImage={heroImg}
                  lightImage={heroLightImg}
                  fallbackImage={product.imageUrl}
                  alt={product.imageAlt || product.title}
                  variant="detail"
                  className="aspect-[4/3]"
                  fallbackContent={
                    <div className="rounded-xl border border-white/15 bg-gradient-to-br from-[#231f42] to-[#0d0f18] p-6 aspect-[4/3] flex flex-col justify-between">
                      <span className="text-[10px] font-mono tracking-widest text-cyan-300 uppercase">
                        {product.coverMark}
                      </span>
                      <div className="text-2xl font-extrabold tracking-tight leading-tight text-white">
                        {product.title}
                      </div>
                      <span className="text-xs text-slate-400">NymouseX Digital Store</span>
                    </div>
                  }
                />
              </div>
            </div>
          </section>
        );
      }

      case 'scalev-problems': {
        const problems = block.problems ?? [];
        return (
          <section className="scalev-section">
            <div className="max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-rose-300">
                Masalah &amp; Kendala Nyata
              </div>
              <h2
                className={`mt-2 font-extrabold tracking-tight text-white leading-tight text-balance ${
                  isMobileFrame ? 'text-xl' : 'text-2xl md:text-3xl'
                }`}
              >
                {block.sectionTitle}
              </h2>
              {block.sectionSubtitle && (
                <p className="mt-3 text-sm md:text-[15px] text-slate-300 leading-relaxed">
                  {block.sectionSubtitle}
                </p>
              )}
            </div>

            <div
              className={`mt-6 grid gap-4 ${
                isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {problems.map((prob, idx) => (
                <div key={prob.id || idx} className="scalev-problem-item">
                  <div className="flex items-start gap-3">
                    <span className="scalev-problem-num tabular-nums">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm md:text-[15px] font-bold text-white leading-snug">
                        {prob.title}
                      </h3>
                      <p className="mt-1.5 text-xs md:text-sm text-slate-300 leading-relaxed">
                        {prob.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'scalev-cta-bar': {
        const action = block.ctaAction ?? 'scroll-pricing';
        const styleType = block.ctaStyle ?? 'red';
        const ctaClass =
          styleType === 'red'
            ? 'scalev-red-cta'
            : styleType === 'outline'
              ? 'btn btn-ghost'
              : 'btn btn-primary';

        return (
          <section className="scalev-cta-band text-center">
            {action === 'scroll-pricing' ? (
              <button
                type="button"
                onClick={scrollToPricing}
                className={`${ctaClass} w-full sm:w-auto min-w-[260px] inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-sm md:text-base font-extrabold tracking-wide cursor-pointer`}
              >
                <span>{block.ctaLabel || 'AKU MAU SOLUSINYA'}</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <a
                href={sanitizeExternalUrl(block.ctaUrl, defaultCheckoutUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackBuyClick?.(product.id)}
                className={`${ctaClass} w-full sm:w-auto min-w-[260px] inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-sm md:text-base font-extrabold tracking-wide`}
              >
                <span>{block.ctaLabel || 'DAPATKAN SEKARANG'}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            )}
            {block.ctaSubtext && (
              <p className="mt-3 text-xs text-slate-400 max-w-xl mx-auto">
                {block.ctaSubtext}
              </p>
            )}
          </section>
        );
      }

      case 'scalev-benefits': {
        const benefits = block.benefits ?? [];
        return (
          <section className="scalev-section">
            <div className="max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Solusi &amp; Isi Paket Lengkap
              </div>
              <h2
                className={`mt-2 font-extrabold tracking-tight text-white leading-tight text-balance ${
                  isMobileFrame ? 'text-xl' : 'text-2xl md:text-3xl'
                }`}
              >
                {block.sectionTitle || 'Apa yang Akan Anda Dapatkan'}
              </h2>
              {block.sectionSubtitle && (
                <p className="mt-3 text-sm md:text-[15px] text-slate-300 leading-relaxed">
                  {block.sectionSubtitle}
                </p>
              )}
            </div>

            <div
              className={`mt-6 grid gap-3.5 ${
                isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {benefits.map((item, idx) => (
                <div key={item.id || idx} className="scalev-benefit-item">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 scalev-check-icon mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm md:text-[15px] font-bold text-white leading-snug">
                      {item.title}
                    </h3>
                    {item.detail && item.detail !== item.title && (
                      <p className="mt-1 text-xs md:text-sm text-slate-300 leading-relaxed">
                        {item.detail}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'scalev-bonuses': {
        const bonuses = block.bonuses ?? [];
        return (
          <section className="scalev-section">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>Bonus Eksklusif</span>
              </div>
              <h2
                className={`mt-2 font-extrabold tracking-tight text-white leading-tight text-balance ${
                  isMobileFrame ? 'text-xl' : 'text-2xl md:text-3xl'
                }`}
              >
                {block.sectionTitle || 'Bonus Eksklusif Gratis Hari Ini'}
              </h2>
              {block.sectionSubtitle && (
                <p className="mt-3 text-sm md:text-[15px] text-slate-300 leading-relaxed">
                  {block.sectionSubtitle}
                </p>
              )}
            </div>

            <div
              className={`mt-6 grid gap-5 ${
                isMobileFrame
                  ? 'grid-cols-1'
                  : bonuses.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-3'
              }`}
            >
              {bonuses.map((bonus, idx) => (
                <div key={bonus.id || idx} className="scalev-bonus-card flex flex-col">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg mb-4">
                    <ThemeAdaptiveMedia
                      darkImage={bonus.imageUrl}
                      fallbackImage={bonus.imageUrl}
                      alt={bonus.title}
                      variant="card"
                      className="h-full w-full"
                      fallbackContent={
                        <div className="scalev-bonus-visual h-full w-full flex flex-col justify-between p-4">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300">
                            {bonus.badgeLabel || `BONUS #${idx + 1}`}
                          </span>
                          <div className="text-sm font-extrabold text-white leading-snug line-clamp-2">
                            {bonus.title}
                          </div>
                          <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                            {bonus.valueAmount > 0
                              ? `Senilai ${formatRupiah(bonus.valueAmount)}`
                              : 'Sudah termasuk dalam paket'}
                          </span>
                        </div>
                      }
                    />
                  </div>

                  <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    {bonus.badgeLabel || `BONUS #${idx + 1}`}
                  </div>
                  <h3 className="mt-1.5 text-sm md:text-[15px] font-bold text-white leading-snug">
                    {bonus.title}
                  </h3>
                  <p className="mt-2 text-xs md:text-sm text-slate-300 leading-relaxed flex-1">
                    {bonus.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs tabular-nums">
                    {bonus.valueAmount > 0 ? (
                      <span className="text-slate-400 line-through">
                        Nilai {formatRupiah(bonus.valueAmount)}
                      </span>
                    ) : (
                      <span className="text-slate-400">Termasuk dalam paket utama</span>
                    )}
                    <span className="font-extrabold scalev-free-tag">GRATIS</span>
                  </div>
                </div>
              ))}
            </div>

            {block.totalValueNote && (
              <div className="mt-6 scalev-value-banner text-sm text-slate-200 leading-relaxed">
                {block.totalValueNote}
              </div>
            )}
          </section>
        );
      }

      case 'scalev-testimonials': {
        const testimonials = block.testimonials ?? [];
        return (
          <section className="scalev-section">
            <div className="max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Bukti &amp; Testimoni Pembeli
              </div>
              <h2
                className={`mt-2 font-extrabold tracking-tight text-white leading-tight text-balance ${
                  isMobileFrame ? 'text-xl' : 'text-2xl md:text-3xl'
                }`}
              >
                {block.sectionTitle || 'Bukti & Pengalaman Pembeli'}
              </h2>
              {block.sectionSubtitle && (
                <p className="mt-3 text-sm md:text-[15px] text-slate-300 leading-relaxed">
                  {block.sectionSubtitle}
                </p>
              )}
            </div>

            <div
              className={`mt-6 grid gap-4 ${
                isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
              }`}
            >
              {testimonials.map((t, idx) => (
                <div key={t.id || idx} className="scalev-testi-card flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-3" aria-label={`${t.rating} dari 5 bintang`}>
                      {Array.from({ length: Math.min(5, Math.max(1, t.rating || 5)) }).map(
                        (_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="h-3.5 w-3.5 fill-current"
                            aria-hidden="true"
                          />
                        )
                      )}
                    </div>
                    <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                      “{t.quote}”
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10">
                    <div className="text-sm font-bold text-white">{t.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {t.role}
                      {t.resultTag ? ` · ${t.resultTag}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {block.totalValueNote && (
              <div className="mt-6 scalev-value-banner text-sm text-slate-200 leading-relaxed">
                {block.totalValueNote}
              </div>
            )}
          </section>
        );
      }

      case 'scalev-pricing': {
        const promo = block.pricePromo ?? product.pricePromo;
        const original = block.priceOriginal ?? product.priceOriginal;
        const totalValue = block.totalValueAmount ?? 0;
        // "Hemat" hanya dihitung dari harga coret resmi. Bila Lynk.id tidak
        // menampilkan harga coret, tidak ada angka hemat/diskon yang dikarang.
        const hasOfficialOriginal = original > 0 && original > promo;
        const hasTotalValue = totalValue > 0;
        const savings = hasOfficialOriginal ? original - promo : 0;
        const discountPercent =
          hasOfficialOriginal && original > 0
            ? Math.floor(((original - promo) / original) * 100)
            : 0;
        const checkoutHref = sanitizeExternalUrl(block.ctaUrl, defaultCheckoutUrl);

        return (
          <section
            id={isEditorPreview ? `preview-pricing-${product.id}` : 'scalev-pricing'}
            className="scalev-pricing-box text-center"
          >
            <div className="text-xs font-mono uppercase tracking-widest text-amber-300">
              Penawaran Promo Khusus Hari Ini
            </div>

            <h2
              className={`mt-2.5 font-extrabold tracking-tight text-white leading-tight text-balance max-w-2xl mx-auto ${
                isMobileFrame ? 'text-xl' : 'text-2xl md:text-4xl'
              }`}
            >
              {block.sectionTitle || `Ambil Akses ${product.title} Sekarang`}
            </h2>

            <div className="mt-6 max-w-md mx-auto space-y-1.5 tabular-nums">
              {hasTotalValue && (
                <div className="text-xs md:text-sm text-slate-400">
                  Total Nilai Paket + Semua Bonus:{' '}
                  <span className="line-through text-slate-300">
                    {formatRupiah(totalValue)}
                  </span>
                </div>
              )}
              {hasOfficialOriginal && (
                <div className="text-sm md:text-base text-slate-400">
                  Harga Normal:{' '}
                  <span className="line-through text-rose-300 font-semibold">
                    {formatRupiah(original)}
                  </span>
                </div>
              )}
              <div className="pt-2">
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                  Investasi Promo Hari Ini
                </div>
                <div
                  className={`mt-1 font-black tracking-tight scalev-promo-price ${
                    isMobileFrame ? 'text-4xl' : 'text-5xl md:text-6xl'
                  }`}
                >
                  {formatRupiah(promo)}
                </div>
                {savings > 0 && (
                  <div className="mt-1.5 text-xs font-semibold scalev-free-tag">
                    Hemat {formatRupiah(savings)}
                    {discountPercent > 0 ? ` (${discountPercent}%)` : ''} untuk pemesanan batch
                    ini
                  </div>
                )}
              </div>
            </div>

            {(block.urgencyText || block.stockNote) && (
              <div className="mt-4 max-w-lg mx-auto space-y-1.5">
                {block.urgencyText && (
                  <p className="text-xs md:text-sm text-amber-100 leading-relaxed">
                    {block.urgencyText}
                  </p>
                )}
                {block.stockNote && (
                  <p className="text-xs md:text-sm text-rose-200 leading-relaxed inline-flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{block.stockNote}</span>
                  </p>
                )}
              </div>
            )}

            {/* Hanya satu tombol utama. Box harga tetap simetris & center. */}
            <div className="mt-7 flex flex-col items-stretch sm:items-center justify-center max-w-xl mx-auto">
              <a
                href={checkoutHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackBuyClick?.(product.id)}
                className="scalev-red-cta w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-sm md:text-base font-extrabold tracking-wide whitespace-nowrap"
              >
                <span>{block.primaryCtaLabel || 'DAPATKAN DISKONNYA SEKARANG'}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {block.guaranteeNote && (
              <div className="mt-5 inline-flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 scalev-check-icon" aria-hidden="true" />
                <span>{block.guaranteeNote}</span>
              </div>
            )}
          </section>
        );
      }

      case 'heading': {
        const alignCls = block.align === 'center' ? 'text-center mx-auto' : 'text-left';
        return (
          <section className={`scalev-custom-block max-w-3xl ${alignCls}`}>
            {block.eyebrow && (
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                {block.eyebrow}
              </div>
            )}
            {block.headingLevel === 'h3' ? (
              <h3 className="mt-1.5 text-xl md:text-2xl font-bold tracking-tight text-white text-balance">
                {block.text}
              </h3>
            ) : (
              <h2 className="mt-2 text-2xl md:text-3xl font-extrabold tracking-tight text-white text-balance">
                {block.text}
              </h2>
            )}
          </section>
        );
      }

      case 'text': {
        const alignCls = block.align === 'center' ? 'text-center mx-auto' : 'text-left';
        const paragraphs = (block.text || '').split(/\n+/).filter(Boolean);
        return (
          <section className={`scalev-custom-block max-w-3xl space-y-3 ${alignCls}`}>
            {paragraphs.map((para, idx) => (
              <p key={idx} className="text-sm md:text-base text-slate-300 leading-relaxed m-0">
                {para}
              </p>
            ))}
          </section>
        );
      }

      case 'image': {
        return (
          <section className="scalev-custom-block">
            <div className="max-w-3xl mx-auto">
              <ThemeAdaptiveMedia
                darkImage={block.imageUrl}
                fallbackImage={block.imageUrl}
                alt={block.imageCaption || product.title}
                variant="detail"
                className="aspect-[16/10]"
                fallbackContent={
                  <div className="aspect-[16/10] w-full rounded-xl border border-white/10 bg-white/[0.03] flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Slot Gambar Belum Diisi
                    </span>
                    <span className="mt-1 text-xs text-slate-400">
                      Tempel URL gambar atau unggah file di panel editor.
                    </span>
                  </div>
                }
              />
              {block.imageCaption && (
                <p className="mt-2.5 text-center text-xs text-slate-400">
                  {block.imageCaption}
                </p>
              )}
            </div>
          </section>
        );
      }

      case 'checklist': {
        const items = block.items ?? [];
        const isCheck = (block.bulletStyle ?? 'check') === 'check';
        return (
          <section className="scalev-section">
            {block.sectionTitle && (
              <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                {block.sectionTitle}
              </h3>
            )}
            <ul className="mt-4 space-y-2.5 m-0 p-0 list-none">
              {items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
                  {isCheck ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 scalev-check-icon mt-1"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-300 shrink-0" />
                  )}
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      }

      case 'cta': {
        const action = block.ctaAction ?? 'external';
        const styleType = block.ctaStyle ?? 'primary';
        const ctaClass =
          styleType === 'red'
            ? 'scalev-red-cta'
            : styleType === 'outline'
              ? 'btn btn-ghost'
              : 'btn btn-primary';

        return (
          <section className="scalev-cta-band text-center">
            {action === 'scroll-pricing' ? (
              <button
                type="button"
                onClick={scrollToPricing}
                className={`${ctaClass} inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold cursor-pointer`}
              >
                <span>{block.ctaLabel || 'Lihat Penawaran'}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <a
                href={sanitizeExternalUrl(block.ctaUrl, defaultCheckoutUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackBuyClick?.(product.id)}
                className={`${ctaClass} inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold`}
              >
                <span>{block.ctaLabel || 'Akses Sekarang'}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {block.ctaSubtext && (
              <p className="mt-2.5 text-xs text-slate-400">{block.ctaSubtext}</p>
            )}
          </section>
        );
      }

      case 'scalev-faq': {
        const faqs = block.faqs ?? [];
        if (faqs.length === 0) return null;
        return (
          <section className="scalev-section">
            <div className="max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Q&A · Pertanyaan Umum
              </div>
              <h2
                className={`mt-2 font-extrabold tracking-tight text-white leading-tight text-balance ${
                  isMobileFrame ? 'text-xl' : 'text-2xl md:text-3xl'
                }`}
              >
                {block.sectionTitle || 'Pertanyaan Umum Seputar Produk Ini'}
              </h2>
              {block.sectionSubtitle && (
                <p className="mt-3 text-sm md:text-[15px] text-slate-300 leading-relaxed">
                  {block.sectionSubtitle}
                </p>
              )}
            </div>

            <div className="mt-6 max-w-3xl divide-y divide-white/10 border-y border-white/10">
              {faqs.map((faq, idx) => (
                <details key={faq.id || idx} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm md:text-base font-bold text-white leading-snug [&::-webkit-details-marker]:hidden">
                    <span>{faq.q}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 mt-1 text-cyan-300 transition-transform duration-300 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2.5 text-sm md:text-[15px] text-slate-300 leading-relaxed m-0">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        );
      }

      case 'divider': {
        const padClass =
          block.dividerSize === 'lg'
            ? 'py-8'
            : block.dividerSize === 'sm'
              ? 'py-2'
              : 'py-5';
        return (
          <div className={padClass} aria-hidden="true">
            {block.showLine !== false && <hr className="border-0 border-t border-white/10" />}
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className={`space-y-6 ${isMobileFrame ? 'px-4 py-5' : ''}`}>
      {product.blocks.map((block) => {
        const isSelected = isEditorPreview && activeBlockId === block.id;
        return (
          <div
            key={block.id}
            onClick={
              isEditorPreview && onSelectBlock
                ? (e) => {
                    e.stopPropagation();
                    onSelectBlock(block.id);
                  }
                : undefined
            }
            className={
              isEditorPreview
                ? `rounded-2xl transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-amber-400/80 ring-offset-2 ring-offset-transparent'
                      : 'hover:ring-1 hover:ring-white/25'
                  }`
                : ''
            }
          >
            {renderBlock(block)}
          </div>
        );
      })}
    </div>
  );
};
