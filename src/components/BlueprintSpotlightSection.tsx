import React, { useState } from 'react';
import { getCheckoutConfig } from '../data/checkoutConfig';
import {
  AI_BLUEPRINT_CUSTOMER_PROBLEMS,
  AI_BLUEPRINT_MODULES,
  AI_BLUEPRINT_WHY_FIT,
  DigitalProduct,
} from '../data/marketplaceData';

interface BlueprintSpotlightSectionProps {
  product: DigitalProduct;
  onViewFullDetail: (product: DigitalProduct) => void;
  onSpotlightMove: (e: React.PointerEvent<HTMLElement>) => void;
}

export const BlueprintSpotlightSection: React.FC<BlueprintSpotlightSectionProps> = ({
  product,
  onViewFullDetail,
  onSpotlightMove,
}) => {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [imgFailed, setImgFailed] = useState(false);
  const checkout = getCheckoutConfig(product.id);

  const toggleModule = (code: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  return (
    <section className="section" id="blueprint">
      <div className="wrap space-y-12">
        {/* 1. Masalah Customer vs Kenapa Cocok Untuk Mereka */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Card: Realita & Hambatan */}
          <div
            className="lg:col-span-6 rounded-2xl border border-rose-400/20 bg-[#0e1019]/90 p-6 md:p-8 spotlight-card flex flex-col justify-between relative"
            onPointerMove={onSpotlightMove}
          >
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div className="eyebrow">Masalah yang sering dihadapi</div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-rose-300">
                  Realita Pemula
                </span>
              </div>

              <h3 className="mt-5 text-2xl md:text-[26px] font-extrabold tracking-tight text-white leading-snug">
                Kenapa banyak orang mentok saat ingin menghasilkan uang dari AI?
              </h3>
              <p className="mt-2 text-xs md:text-sm text-slate-400 leading-relaxed">
                Kebanyakan bukan kurang niat, tapi terjebak di 4 hambatan klasik ini:
              </p>

              <div className="mt-6 space-y-3">
                {AI_BLUEPRINT_CUSTOMER_PROBLEMS.map((item, idx) => (
                  <div
                    key={item.problem}
                    className="group rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-rose-400/35"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-400/10 text-[11px] font-mono font-bold text-rose-300 tabular-nums">
                        0{idx + 1}
                      </span>
                      <div>
                        <h4 className="text-sm md:text-[15px] font-bold text-white leading-snug">
                          {item.problem}
                        </h4>
                        <p className="mt-1 text-xs md:text-[13px] text-slate-300 leading-relaxed">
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
            className="lg:col-span-6 rounded-2xl border border-cyan-400/35 bg-[#0d141a]/90 p-6 md:p-8 spotlight-card flex flex-col justify-between relative"
            onPointerMove={onSpotlightMove}
          >
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div className="eyebrow">Solusi terstruktur</div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                  Jalur Eksekusi
                </span>
              </div>

              <h3 className="mt-5 text-2xl md:text-[26px] font-extrabold tracking-tight text-white leading-snug">
                Kenapa AI Money Blueprint cocok untuk kamu?
              </h3>
              <p className="mt-2 text-xs md:text-sm text-slate-400 leading-relaxed">
                Dirancang sebagai panduan praktis langkah demi langkah, dari riset sampai penjualan:
              </p>

              <div className="mt-6 space-y-3.5">
                {AI_BLUEPRINT_WHY_FIT.map((reason) => (
                  <div
                    key={reason.title}
                    className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition-colors hover:border-cyan-400/40"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-400/10 text-xs font-bold text-cyan-300">
                        ✓
                      </span>
                      <div>
                        <h4 className="text-sm md:text-[15px] font-bold text-white leading-snug">
                          {reason.title}
                        </h4>
                        <p className="mt-1 text-xs md:text-[13px] text-slate-300 leading-relaxed">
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
          className="rounded-2xl border border-violet-400/30 bg-gradient-to-br from-[#16152c]/95 via-[#10121e]/95 to-[#0b1318]/95 p-6 md:p-10 spotlight-card"
          onPointerMove={onSpotlightMove}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0d0f18] aspect-[4/3] shadow-2xl">
                {product.imageUrl && !imgFailed ? (
                  <img
                    src={product.imageUrl}
                    alt={product.imageAlt ?? product.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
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
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
                <span>Produk Utama NymouseX</span>
                <span aria-hidden="true">·</span>
                <span>10 Modul PDF + 2 Bonus</span>
              </div>

              <h2 className="mt-3 text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.06]">
                {product.title}
              </h2>

              <p className="mt-4 text-sm md:text-base text-slate-300 leading-relaxed">
                {product.fullDescription}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={checkout.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary whitespace-nowrap"
                >
                  Dapatkan di Lynk.id <span className="arrow">↗</span>
                </a>
                <button
                  type="button"
                  className="btn btn-ghost whitespace-nowrap"
                  onClick={() => onViewFullDetail(product)}
                >
                  Lihat Detail Lengkap <span className="arrow">↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Isi Produk: 10 Modul Lengkap + Bonus (dari Google Drive PRODUK 1) */}
        <div className="rounded-2xl border border-white/10 bg-[#0e1019]/90 p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="eyebrow">Isi Produk Lengkap</div>
              <h3 className="mt-3 text-2xl md:text-3xl font-bold text-white">
                10 Modul Utama + 2 Bonus Panduan
              </h3>
            </div>
            <p className="text-xs md:text-sm text-slate-400 max-w-md m-0">
              Klik setiap modul di bawah untuk melihat daftar file materi PDF yang akan kamu
              pelajari dari awal hingga siap jualan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
            {[AI_BLUEPRINT_MODULES.slice(0, 5), AI_BLUEPRINT_MODULES.slice(5)].map(
              (columnModules, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-3">
                  {columnModules.map((mod) => {
                    const isExpanded = Boolean(expandedModules[mod.code]);
                    return (
                      <div
                        key={mod.code}
                        className={`rounded-xl border transition-colors ${
                          isExpanded
                            ? 'border-violet-400/50 bg-[#141728]'
                            : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleModule(mod.code)}
                          className="w-full p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
                        >
                          <div>
                            <span className="text-[11px] font-mono text-cyan-300">{mod.code}</span>
                            <div className="mt-1 text-sm md:text-base font-bold text-white">
                              {mod.title}
                            </div>
                            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                              {mod.summary}
                            </p>
                          </div>
                          <span className="text-lg font-mono text-cyan-300 shrink-0">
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
                                <li key={topic} className="flex items-start gap-2">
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
          <div className="mt-5 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.05] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Bonus Materi Tambahan
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                {product.bonuses.slice(0, 2).join(' · ')}
              </div>
            </div>
            <a
              href={checkout.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary whitespace-nowrap shrink-0"
            >
              Beli AI Money Blueprint di Lynk.id <span className="arrow">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
