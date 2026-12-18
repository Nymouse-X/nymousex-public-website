import React, { useState } from 'react';
import { getCheckoutConfig } from '../data/checkoutConfig';
import {
  AI_BLUEPRINT_CUSTOMER_PROBLEMS,
  AI_BLUEPRINT_MODULES,
  AI_BLUEPRINT_WHY_FIT,
} from '../data/marketplaceData';
import { ManagedProduct, sanitizeExternalUrl } from '../data/productTypes';
import {
  handleCardPointerLeave,
  handleCardPointerMove,
  handleMagneticPointerLeave,
  handleMagneticPointerMove,
} from '../utils/interactiveMotion';
import { MobileFloatingSheet } from './MobileFloatingSheet';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

interface BlueprintSpotlightSectionProps {
  product: ManagedProduct;
  onViewFullDetail: (product: ManagedProduct) => void;
  onTrackBuyClick?: (productId: string) => void;
  onSpotlightMove: (e: React.PointerEvent<HTMLElement>) => void;
}

export const BlueprintSpotlightSection: React.FC<BlueprintSpotlightSectionProps> = ({
  product,
  onViewFullDetail,
  onTrackBuyClick,
}) => {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  // Mobile-only compact view & floating popup state
  const [mobileCompareTab, setMobileCompareTab] = useState<'problem' | 'solution'>('problem');
  const [mobileCompareSheetOpen, setMobileCompareSheetOpen] = useState(false);
  const [mobileModulesSheetOpen, setMobileModulesSheetOpen] = useState(false);
  const [activeSheetModuleCode, setActiveSheetModuleCode] = useState<string>(
    AI_BLUEPRINT_MODULES[0]?.code ?? 'MODUL 01'
  );

  const fallbackCheckout = getCheckoutConfig(product.id);
  const checkout = {
    ...fallbackCheckout,
    url: sanitizeExternalUrl(product.checkoutUrl, fallbackCheckout.url),
  };

  const toggleModule = (code: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const openMobileModulePopup = (code: string) => {
    setActiveSheetModuleCode(code);
    setExpandedModules((prev) => ({ ...prev, [code]: true }));
    setMobileModulesSheetOpen(true);
  };

  return (
    <section className="section" id="blueprint">
      <div className="wrap space-y-10 md:space-y-12">
        {/* 1. Masalah Customer vs Kenapa Cocok Untuk Mereka */}
        {/* Mobile Compact Switcher + Floating Popup Trigger (prevents overly long vertical scroll on mobile) */}
        <div className="md:hidden space-y-3" data-reveal="">
          <div className="rounded-2xl border border-white/10 bg-[#0e1019]/90 p-5 spotlight-card">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <button
                type="button"
                onClick={() => setMobileCompareTab('problem')}
                className={`rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold tracking-normal leading-tight transition-colors cursor-pointer whitespace-nowrap text-center ${
                  mobileCompareTab === 'problem'
                    ? 'bg-rose-400/15 text-rose-300 border border-rose-400/35'
                    : 'text-slate-400'
                }`}
              >
                Masalah Pemula
              </button>
              <button
                type="button"
                onClick={() => setMobileCompareTab('solution')}
                className={`rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold tracking-normal leading-tight transition-colors cursor-pointer whitespace-nowrap text-center ${
                  mobileCompareTab === 'solution'
                    ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/35'
                    : 'text-slate-400'
                }`}
              >
                Solusi Blueprint
              </button>
            </div>

            {mobileCompareTab === 'problem' ? (
              <div className="mt-4">
                <div className="eyebrow text-[10px]">Masalah yang sering dihadapi</div>
                <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-white leading-snug text-balance">
                  Kenapa banyak orang mentok saat ingin menghasilkan uang dari AI?
                </h3>
                <div className="mt-4 mobile-snap-row">
                  {AI_BLUEPRINT_CUSTOMER_PROBLEMS.map((item, idx) => (
                    <div
                      key={item.problem}
                      onClick={() => setMobileCompareSheetOpen(true)}
                      className="mobile-snap-card w-[78vw] max-w-[290px] rounded-xl border border-rose-400/20 bg-white/[0.025] p-4 cursor-pointer"
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-rose-400/30 bg-rose-400/10 text-[10px] font-mono font-bold text-rose-300 tabular-nums">
                        0{idx + 1}
                      </span>
                      <h4 className="mt-2.5 text-sm font-bold text-white leading-snug">
                        {item.problem}
                      </h4>
                      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <div className="eyebrow text-[10px]">Solusi terstruktur</div>
                <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-white leading-snug text-balance">
                  Kenapa AI Money Blueprint cocok untuk kamu?
                </h3>
                <div className="mt-4 mobile-snap-row">
                  {AI_BLUEPRINT_WHY_FIT.map((reason) => (
                    <div
                      key={reason.title}
                      onClick={() => setMobileCompareSheetOpen(true)}
                      className="mobile-snap-card w-[78vw] max-w-[290px] rounded-xl border border-cyan-400/25 bg-white/[0.025] p-4 cursor-pointer"
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-cyan-400/35 bg-cyan-400/10 text-xs font-bold text-cyan-300">
                        ✓
                      </span>
                      <h4 className="mt-2.5 text-sm font-bold text-white leading-snug">
                        {reason.title}
                      </h4>
                      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {reason.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-white/10">
              <span className="text-[11px] text-slate-400 truncate">
                Geser kartu →
              </span>
              <button
                type="button"
                onClick={() => setMobileCompareSheetOpen(true)}
                className="rounded-lg border border-violet-400/35 bg-violet-400/10 px-3 py-2 text-xs font-semibold leading-none text-violet-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                Buka Popup Lengkap ↗
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Layout: 100% Preserved 2-Column Masalah vs Solusi */}
        <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Card: Realita & Hambatan */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
            className="lg:col-span-6 rounded-2xl border border-rose-400/20 bg-[#0e1019]/90 p-6 md:p-8 spotlight-card tilt-card flex flex-col justify-between relative"
            onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 2.6 })}
            onPointerLeave={handleCardPointerLeave}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pb-4 border-b border-white/10">
                <div className="eyebrow">Masalah yang sering dihadapi</div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-rose-300 shrink-0">
                  Realita Pemula
                </span>
              </div>

              <h3 className="mt-5 text-2xl md:text-[26px] font-extrabold tracking-tight text-white leading-snug text-balance">
                Kenapa banyak orang mentok saat ingin menghasilkan uang dari AI?
              </h3>
              <p className="mt-2.5 text-xs md:text-sm text-slate-400 leading-relaxed">
                Kebanyakan bukan kurang niat, tapi terjebak di 4 hambatan klasik ini:
              </p>

              <div className="mt-6 space-y-3">
                {AI_BLUEPRINT_CUSTOMER_PROBLEMS.map((item, idx) => (
                  <div
                    key={item.problem}
                    className="group rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-all duration-300 hover:border-rose-400/40 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-400/10 text-[11px] font-mono font-bold text-rose-300 tabular-nums">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-sm md:text-[15px] font-bold text-white leading-snug">
                          {item.problem}
                        </h4>
                        <p className="mt-1.5 text-xs md:text-[13px] text-slate-300 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
              Jika satu saja poin di atas terasa akrab, kamu tidak butuh lebih banyak teori—kamu
              butuh peta eksekusi yang urut.
            </div>
          </div>

          {/* Right Card: Solusi Terstruktur */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
            className="lg:col-span-6 rounded-2xl border border-cyan-400/35 bg-[#0d141a]/90 p-6 md:p-8 spotlight-card tilt-card flex flex-col justify-between relative"
            onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 2.6 })}
            onPointerLeave={handleCardPointerLeave}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pb-4 border-b border-white/10">
                <div className="eyebrow">Solusi terstruktur</div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 shrink-0">
                  Jalur Eksekusi
                </span>
              </div>

              <h3 className="mt-5 text-2xl md:text-[26px] font-extrabold tracking-tight text-white leading-snug text-balance">
                Kenapa AI Money Blueprint cocok untuk kamu?
              </h3>
              <p className="mt-2.5 text-xs md:text-sm text-slate-400 leading-relaxed">
                Dirancang sebagai panduan praktis langkah demi langkah, dari riset sampai penjualan:
              </p>

              <div className="mt-6 space-y-3.5">
                {AI_BLUEPRINT_WHY_FIT.map((reason) => (
                  <div
                    key={reason.title}
                    className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition-all duration-300 hover:border-cyan-400/45 hover:bg-white/[0.045]"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-400/10 text-xs font-bold text-cyan-300">
                        ✓
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-sm md:text-[15px] font-bold text-white leading-snug">
                          {reason.title}
                        </h4>
                        <p className="mt-1.5 text-xs md:text-[13px] text-slate-300 leading-relaxed">
                          {reason.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-violet-400/30 bg-violet-400/[0.07] p-4 md:p-5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">
                Paling Pas Untuk
              </div>
              <p className="mt-1.5 text-xs md:text-[13px] text-slate-200 leading-relaxed">
                Pemula tanpa pengalaman jualan digital, pelajar/mahasiswa, freelancer, kreator
                konten, hingga online seller yang ingin membangun produk digital pertama dari riset
                sampai iklan.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Product Spotlight Card: AI Money Blueprint Photo + Core Value & CTAs */}
        <div
          data-reveal=""
          style={{ '--reveal-delay': '60ms' } as React.CSSProperties}
          className="rounded-2xl border border-violet-400/30 bg-gradient-to-br from-[#16152c]/95 via-[#10121e]/95 to-[#0b1318]/95 p-5 sm:p-6 md:p-10 spotlight-card tilt-card"
          onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 2.2 })}
          onPointerLeave={handleCardPointerLeave}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-5">
              <ThemeAdaptiveMedia
                darkImage={product.darkImage}
                lightImage={product.lightImage}
                fallbackImage={product.imageUrl}
                alt={product.imageAlt ?? product.title}
                variant="spotlight"
                hoverZoom
                className="aspect-[4/3] group"
                fallbackContent={
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#231f42] to-[#0d0f18] p-6">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                      {product.coverMark}
                    </span>
                    <div className="text-3xl font-extrabold leading-tight text-white">
                      AI MONEY
                      <br />
                      <span className="gradient-text">BLUEPRINT</span>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      10 Modul Lengkap + Bonus
                    </span>
                  </div>
                }
              />
            </div>

            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-[11px] md:text-xs font-mono uppercase tracking-wider text-cyan-300">
                <span>Produk Utama NymouseX</span>
                <span aria-hidden="true">·</span>
                <span>10 Modul PDF + 2 Bonus</span>
              </div>

              <h2 className="mt-3 text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
                {product.title}
              </h2>

              <p className="mt-3.5 text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl">
                {product.fullDescription}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={checkout.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onTrackBuyClick?.(product.id)}
                  className="btn btn-primary btn-magnetic whitespace-nowrap"
                  onPointerMove={(e) => handleMagneticPointerMove(e, 4.5)}
                  onPointerLeave={handleMagneticPointerLeave}
                >
                  Dapatkan di Lynk.id <span className="arrow">↗</span>
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-magnetic whitespace-nowrap"
                  onClick={() => onViewFullDetail(product)}
                  onPointerMove={(e) => handleMagneticPointerMove(e, 3.5)}
                  onPointerLeave={handleMagneticPointerLeave}
                >
                  Lihat Detail Lengkap <span className="arrow">↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Isi Produk: 10 Modul Lengkap + Bonus */}
        <div
          data-reveal=""
          style={{ '--reveal-delay': '60ms' } as React.CSSProperties}
          className="rounded-2xl border border-white/10 bg-[#0e1019]/90 p-5 sm:p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="eyebrow">Isi Produk Lengkap</div>
              <h3 className="mt-3 text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight text-balance">
                10 Modul Utama + 2 Bonus Panduan
              </h3>
            </div>
            <p className="text-xs md:text-sm text-slate-400 max-w-md m-0 leading-relaxed">
              Klik setiap modul di bawah untuk melihat daftar file materi PDF yang akan kamu
              pelajari dari awal hingga siap jualan.
            </p>
          </div>

          {/* Mobile Compact Horizontal Swipe Carousel + Floating Popup for All 10 Modules */}
          <div className="md:hidden">
            <div className="mobile-snap-row">
              {AI_BLUEPRINT_MODULES.map((mod) => (
                <button
                  key={mod.code}
                  type="button"
                  onClick={() => openMobileModulePopup(mod.code)}
                  className="mobile-snap-card w-[76vw] max-w-[285px] text-left rounded-xl border border-white/12 bg-white/[0.025] p-4 active:scale-[0.98] transition-transform cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-cyan-300">{mod.code}</span>
                      <span className="text-[10px] font-mono text-violet-300">
                        {mod.topics.length} materi ↗
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-white leading-snug">
                      {mod.title}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed line-clamp-2 m-0">
                      {mod.summary}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] font-mono text-cyan-300">
                    Ketuk untuk baca isi modul →
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 truncate">
                Geser untuk 10 modul →
              </span>
              <button
                type="button"
                onClick={() => setMobileModulesSheetOpen(true)}
                className="rounded-lg border border-violet-400/35 bg-violet-400/10 px-3 py-2 text-xs font-semibold leading-none text-violet-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                Lihat Semua 10 Modul ↗
              </button>
            </div>
          </div>

          {/* Desktop 100% Preserved 2-Column Accordion Grid with Spotlight, Tilt & Stagger */}
          <div className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
            {[AI_BLUEPRINT_MODULES.slice(0, 5), AI_BLUEPRINT_MODULES.slice(5)].map(
              (columnModules, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-3.5">
                  {columnModules.map((mod, rowIdx) => {
                    const isExpanded = Boolean(expandedModules[mod.code]);
                    const staggerIndex = colIdx * 5 + rowIdx;
                    return (
                      <div
                        key={mod.code}
                        data-reveal=""
                        style={{ '--reveal-delay': `${(staggerIndex % 5) * 80}ms` } as React.CSSProperties}
                        onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 3 })}
                        onPointerLeave={handleCardPointerLeave}
                        className={`rounded-xl border spotlight-card tilt-card transition-colors ${
                          isExpanded
                            ? 'border-violet-400/55 bg-[#141728]'
                            : 'border-white/10 bg-white/[0.02] hover:border-violet-400/35'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleModule(mod.code)}
                          className="w-full p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <span className="text-[11px] font-mono text-cyan-300">{mod.code}</span>
                            <div className="mt-1 text-sm md:text-base font-bold text-white leading-snug">
                              {mod.title}
                            </div>
                            <p className="mt-1 text-xs text-slate-400 leading-relaxed m-0">
                              {mod.summary}
                            </p>
                          </div>
                          <span
                            className={`text-lg font-mono text-cyan-300 shrink-0 transition-transform duration-300 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          >
                            {isExpanded ? '−' : '+'}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-white/10 px-4 py-3.5 bg-black/25">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                              Materi di dalam modul ini:
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-200">
                              {mod.topics.map((topic) => (
                                <li key={topic} className="flex items-start gap-2 leading-relaxed">
                                  <span className="text-violet-300">•</span>
                                  <span>{topic}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
            )}
          </div>

          {/* Bonus Callout */}
          <div
            data-reveal=""
            style={{ '--reveal-delay': '120ms' } as React.CSSProperties}
            onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 1.8 })}
            onPointerLeave={handleCardPointerLeave}
            className="mt-5 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.05] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 spotlight-card tilt-card"
          >
            <div className="min-w-0">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Bonus Materi Tambahan
              </div>
              <div className="mt-1.5 text-sm font-semibold text-white leading-snug">
                {product.bonuses.slice(0, 2).join(' · ')}
              </div>
            </div>
            <a
              href={checkout.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-magnetic whitespace-nowrap shrink-0"
              onPointerMove={(e) => handleMagneticPointerMove(e, 4.5)}
              onPointerLeave={handleMagneticPointerLeave}
            >
              Beli AI Money Blueprint di Lynk.id <span className="arrow">↗</span>
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Floating Popup: Masalah & Solusi Lengkap */}
      <MobileFloatingSheet
        open={mobileCompareSheetOpen}
        onClose={() => setMobileCompareSheetOpen(false)}
        eyebrow="AI Money Blueprint"
        title="Masalah Pemula & Solusi Terstruktur"
        subtitle="Geser ke bawah untuk membaca perbandingan lengkapnya."
        footer={
          <a
            href={checkout.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary w-full justify-center"
          >
            Dapatkan AI Money Blueprint <span className="arrow">↗</span>
          </a>
        }
      >
        <div className="space-y-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-rose-300 mb-2.5">
              4 Hambatan Klasik Pemula
            </div>
            <div className="space-y-2.5">
              {AI_BLUEPRINT_CUSTOMER_PROBLEMS.map((item, idx) => (
                <div
                  key={item.problem}
                  className="rounded-xl border border-rose-400/20 bg-white/[0.025] p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-rose-400/30 bg-rose-400/10 text-[10px] font-mono font-bold text-rose-300 tabular-nums">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white leading-snug">{item.problem}</h4>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed m-0">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 mb-2.5">
              Kenapa AI Money Blueprint Cocok Untuk Kamu
            </div>
            <div className="space-y-2.5">
              {AI_BLUEPRINT_WHY_FIT.map((reason) => (
                <div
                  key={reason.title}
                  className="rounded-xl border border-cyan-400/25 bg-white/[0.025] p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-cyan-400/35 bg-cyan-400/10 text-xs font-bold text-cyan-300">
                      ✓
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white leading-snug">{reason.title}</h4>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed m-0">
                        {reason.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-violet-400/30 bg-violet-400/[0.08] p-4">
              <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">
                Paling Pas Untuk
              </div>
              <p className="mt-1.5 text-xs text-slate-200 leading-relaxed m-0">
                Pemula tanpa pengalaman jualan digital, pelajar/mahasiswa, freelancer, kreator
                konten, hingga online seller yang ingin membangun produk digital pertama dari riset
                sampai iklan.
              </p>
            </div>
          </div>
        </div>
      </MobileFloatingSheet>

      {/* Mobile Floating Popup: 10 Modul Utama */}
      <MobileFloatingSheet
        open={mobileModulesSheetOpen}
        onClose={() => setMobileModulesSheetOpen(false)}
        eyebrow="Isi Produk Lengkap"
        title="10 Modul Utama + 2 Bonus"
        subtitle="Ketuk modul mana saja untuk membuka daftar file PDF di dalamnya."
        footer={
          <a
            href={checkout.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary w-full justify-center"
          >
            Beli AI Money Blueprint di Lynk.id <span className="arrow">↗</span>
          </a>
        }
      >
        <div className="space-y-2.5">
          {AI_BLUEPRINT_MODULES.map((mod) => {
            const isOpen =
              Boolean(expandedModules[mod.code]) || activeSheetModuleCode === mod.code;
            return (
              <div
                key={mod.code}
                className={`rounded-xl border transition-colors ${
                  isOpen
                    ? 'border-violet-400/50 bg-[#141728]'
                    : 'border-white/10 bg-white/[0.025]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    if (activeSheetModuleCode === mod.code && isOpen) {
                      setActiveSheetModuleCode('');
                      setExpandedModules((prev) => ({ ...prev, [mod.code]: false }));
                    } else {
                      setActiveSheetModuleCode(mod.code);
                      setExpandedModules((prev) => ({ ...prev, [mod.code]: true }));
                    }
                  }}
                  className="w-full p-3.5 text-left flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-cyan-300">{mod.code}</span>
                    <div className="mt-1 text-sm font-bold text-white leading-snug">
                      {mod.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed m-0">
                      {mod.summary}
                    </p>
                  </div>
                  <span className="text-base font-mono text-cyan-300 shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-white/10 px-3.5 py-3 bg-black/25">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                      Materi di dalam modul ini:
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {mod.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-violet-300">•</span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </MobileFloatingSheet>
    </section>
  );
};
