import React, { useState } from 'react';
import { getCheckoutConfig } from '../data/checkoutConfig';
import {
  AI_BLUEPRINT_CURRICULUM,
  DigitalProduct,
} from '../data/marketplaceData';
import { REVIEWS_DATA, TRANSACTION_STATS } from '../data/reviewsData';

interface ProductDetailViewProps {
  product: DigitalProduct;
  onBack: () => void;
  onBuy: (product: DigitalProduct) => void;
  onContactStudio: (productName: string) => void;
}

type BlueprintTab =
  | 'skills'
  | 'assets'
  | 'stack'
  | 'roadmap'
  | 'budget';

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  onBack,
  onBuy,
  onContactStudio,
}) => {
  const [activeBlueprintTab, setActiveBlueprintTab] = useState<BlueprintTab>('skills');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showDemoPreviewReviews, setShowDemoPreviewReviews] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const checkout = getCheckoutConfig(product.id);
  const verifiedSales = TRANSACTION_STATS.byProduct[product.id] ?? 0;

  const verifiedProductReviews = REVIEWS_DATA.filter(
    (r) => r.productId === product.id && r.verifiedPurchase && !r.isDemo
  );
  const demoProductReviews = REVIEWS_DATA.filter(
    (r) => r.productId === product.id && r.isDemo
  );

  const isBlueprint = product.id === 'ai-money-blueprint';

  return (
    <div className="py-10 md:py-16">
      <div className="wrap">
        {/* Back Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-300/60 hover:text-white transition-colors cursor-pointer"
          >
            ← Kembali ke Marketplace
          </button>

          <div className="text-xs font-mono text-slate-400">
            <span>Digital Products</span>
            <span className="mx-2">/</span>
            <span className="text-cyan-300">{product.title}</span>
          </div>
        </div>

        {/* Main 2-Column Split: Product Content Left + Sticky Purchase Module Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 12 Structured Product Detail Sections */}
          <div className="lg:col-span-8 space-y-10">
            {/* 1 & 2. Cover + Header */}
            <div className="rounded-2xl border border-white/10 bg-[#0e1019]/90 p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
                <div className="md:col-span-5">
                  {product.imageUrl && !imgFailed ? (
                    <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0d0f18] aspect-[4/3] shadow-2xl">
                      <img
                        src={product.imageUrl}
                        alt={product.imageAlt ?? product.title}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/15 bg-gradient-to-br from-[#231f42] to-[#0d0f18] p-6 aspect-[4/5] flex flex-col justify-between shadow-2xl">
                      <span className="text-[10px] font-mono tracking-widest text-cyan-300 uppercase">
                        {product.coverMark}
                      </span>
                      <div className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight text-white">
                        {product.coverTitleLines.map((line, idx) => (
                          <React.Fragment key={line}>
                            {line}
                            {idx < product.coverTitleLines.length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </div>
                      <div className="h-3 border-y border-white/25" />
                    </div>
                  )}
                </div>

                <div className="md:col-span-7">
                  <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                    {product.category}
                    {product.badge ? ` · ${product.badge}` : ''}
                  </div>
                  <h1 className="mt-2.5 text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                    {product.title}
                  </h1>
                  <p className="mt-3 text-sm md:text-base text-slate-300 leading-relaxed">
                    {product.fullDescription}
                  </p>

                  {product.sourceVerificationNote && (
                    <div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/[0.06] p-4 text-xs text-amber-100 leading-relaxed">
                      <strong className="block font-mono uppercase tracking-wider text-amber-300 mb-1">
                        Penanda Verifikasi Materi Sumber
                      </strong>
                      {product.sourceVerificationNote}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Masalah yang Diselesaikan */}
            <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6 md:p-8">
              <div className="eyebrow">01 · Problem Solved</div>
              <h2 className="mt-3 text-2xl font-bold text-white">
                Masalah yang diselesaikan produk ini
              </h2>
              <ul className="mt-5 grid grid-cols-1 gap-3 text-sm text-slate-300">
                {product.problemsSolved.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                  >
                    <span className="text-violet-300 font-mono mt-0.5">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 4 & 5. Target Pembeli & Manfaat */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6">
                <div className="eyebrow">02 · Target Audience</div>
                <h2 className="mt-3 text-xl font-bold text-white">Cocok untuk siapa?</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {product.targetAudience.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="text-cyan-300 font-bold">›</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6">
                <div className="eyebrow">03 · Key Benefits</div>
                <h2 className="mt-3 text-xl font-bold text-white">Manfaat yang diperoleh</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {product.benefits.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="text-cyan-300 font-bold">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* 6. Daftar Isi / Modul */}
            <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6 md:p-8">
              <div className="eyebrow">04 · Curriculum &amp; Contents</div>
              <h2 className="mt-3 text-2xl font-bold text-white">Daftar Isi &amp; Modul</h2>

              <div className="mt-6 space-y-4">
                {product.modules.map((mod) => (
                  <div
                    key={mod.code}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono text-cyan-300">{mod.code}</span>
                      {mod.sourceStatus === 'needs-source-verification' && (
                        <span className="text-[11px] font-mono text-amber-300">
                          Perlu sinkronisasi / verifikasi dokumen sumber
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-white">{mod.title}</h3>
                    <p className="mt-1.5 text-xs md:text-sm text-slate-400 leading-relaxed">
                      {mod.summary}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                      {mod.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2">
                          <span className="text-violet-300">•</span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Khusus AI Money Blueprint: Peta Skill 2026, Materi Siap Jual, Stack Gratis vs Berbayar, 30 Hari, Simulasi Anggaran */}
            {isBlueprint && (
              <section className="rounded-2xl border border-violet-400/30 bg-[#111322]/90 p-6 md:p-8">
                <div className="eyebrow">Deep Dive · AI Money Blueprint</div>
                <h2 className="mt-3 text-2xl font-bold text-white">
                  Eksplorasi Kerangka Materi Utama
                </h2>
                <p className="mt-2 text-xs md:text-sm text-slate-300 leading-relaxed">
                  {AI_BLUEPRINT_CURRICULUM.verificationNotice}
                </p>
                <div className="mt-3 text-xs font-mono text-slate-400">
                  Sumber Referensi: {AI_BLUEPRINT_CURRICULUM.sourceFolderLabel} —{' '}
                  <a
                    href={AI_BLUEPRINT_CURRICULUM.sourceDriveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-300 underline hover:text-cyan-200"
                  >
                    Buka Tautan Google Drive ↗
                  </a>
                </div>

                {/* Interactive Blueprint Tabs */}
                <div
                  className="mt-6 flex flex-wrap gap-2"
                  role="tablist"
                  aria-label="Bagian materi AI Money Blueprint"
                >
                  {[
                    { id: 'skills', label: 'A. Peta Skill AI 2026' },
                    { id: 'assets', label: 'B. Materi Siap Jual' },
                    { id: 'stack', label: 'C. Stack Gratis vs Berbayar' },
                    { id: 'roadmap', label: 'D. Eksekusi 30 Hari' },
                    { id: 'budget', label: 'E. Simulasi Anggaran' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeBlueprintTab === tab.id}
                      onClick={() => setActiveBlueprintTab(tab.id as BlueprintTab)}
                      className={`filter-btn whitespace-nowrap ${
                        activeBlueprintTab === tab.id ? 'active' : ''
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Panels */}
                <div className="mt-6">
                  {activeBlueprintTab === 'skills' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {AI_BLUEPRINT_CURRICULUM.skillsMap2026.map((skill, idx) => (
                        <div
                          key={skill.name}
                          className="rounded-xl border border-white/10 bg-black/30 p-4"
                        >
                          <div className="text-[11px] font-mono text-cyan-300 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-white">{skill.name}</h3>
                          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                            {skill.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeBlueprintTab === 'assets' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {AI_BLUEPRINT_CURRICULUM.sellableAssets.map((asset) => (
                        <div
                          key={asset.title}
                          className="rounded-xl border border-white/10 bg-black/30 p-4"
                        >
                          <h3 className="text-sm font-bold text-white">{asset.title}</h3>
                          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                            {asset.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeBlueprintTab === 'stack' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5 text-xs text-amber-100">
                        Catatan: Ketentuan kuota gratis, tarif langganan, dan lisensi komersial
                        platform dapat berubah sewaktu-waktu dan wajib diperiksa ulang pada situs
                        resmi masing-masing tool serta dokumen sumber Produk 1.
                      </div>
                      <div className="overflow-x-auto rounded-xl border border-white/10">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-white/[0.04] text-slate-300 font-mono uppercase">
                            <tr>
                              <th className="px-4 py-3">Platform</th>
                              <th className="px-4 py-3">Fungsi</th>
                              <th className="px-4 py-3">Opsi Gratis</th>
                              <th className="px-4 py-3">Opsi Berbayar</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10 text-slate-300">
                            {AI_BLUEPRINT_CURRICULUM.stackComparison.map((row) => (
                              <tr key={row.tool} className="hover:bg-white/[0.02]">
                                <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                                  {row.tool}
                                </td>
                                <td className="px-4 py-3 text-slate-400">{row.category}</td>
                                <td className="px-4 py-3">{row.freeNote}</td>
                                <td className="px-4 py-3 text-slate-400">{row.paidNote}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeBlueprintTab === 'roadmap' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {AI_BLUEPRINT_CURRICULUM.roadmap30Days.map((week) => (
                        <div
                          key={week.week}
                          className="rounded-xl border border-white/10 bg-black/30 p-5"
                        >
                          <div className="text-xs font-mono text-cyan-300">{week.week}</div>
                          <h3 className="mt-1 text-base font-bold text-white">{week.title}</h3>
                          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                            {week.focus}
                          </p>
                          <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                            {week.checklist.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <span className="text-cyan-300">✓</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeBlueprintTab === 'budget' && (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5 text-xs text-amber-100">
                        Seluruh angka biaya langganan di bawah belum mencantumkan nominal berbayar
                        spesifik agar tidak mengarang tarif sebelum verifikasi dokumen sumber Produk
                        1 dan harga resmi tiap vendor.
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {AI_BLUEPRINT_CURRICULUM.budgetSimulations.map((plan) => (
                          <div
                            key={plan.tier}
                            className="rounded-xl border border-white/10 bg-black/30 p-5"
                          >
                            <h3 className="text-base font-bold text-white">{plan.tier}</h3>
                            <div className="mt-1 text-xs font-mono text-cyan-300">
                              {plan.estimate}
                            </div>
                            <p className="mt-2.5 text-xs text-slate-200">
                              <strong>Cocok untuk:</strong> {plan.suitableFor}
                            </p>
                            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                              {plan.notes}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 7. Preview Materi */}
            <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6 md:p-8">
              <div className="eyebrow">05 · {product.previewExcerpt.note}</div>
              <h2 className="mt-3 text-xl font-bold text-white">
                {product.previewExcerpt.heading}
              </h2>
              <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-black/40 p-5 text-sm text-slate-300 leading-relaxed">
                {product.previewExcerpt.body.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>

            {/* 8 & 9. Bonus & Tools yang Diperlukan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6">
                <div className="eyebrow">06 · Bonuses</div>
                <h2 className="mt-3 text-xl font-bold text-white">Bonus yang didapat</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {product.bonuses.map((bonus) => (
                    <li key={bonus} className="flex items-start gap-2.5">
                      <span className="text-violet-300">✦</span>
                      <span>{bonus}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6">
                <div className="eyebrow">07 · Required Tools</div>
                <h2 className="mt-3 text-xl font-bold text-white">Tools yang diperlukan</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {product.requiredTools.map((tool) => (
                    <li key={tool} className="flex items-start gap-2.5">
                      <span className="text-cyan-300">•</span>
                      <span>{tool}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* 10. FAQ Produk */}
            <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6 md:p-8">
              <div className="eyebrow">08 · Product FAQ</div>
              <h2 className="mt-3 text-2xl font-bold text-white">Pertanyaan Seputar Produk</h2>
              <div className="mt-4">
                {product.faqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                      <button
                        type="button"
                        className="faq-q"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      >
                        {item.q}
                        <span>+</span>
                      </button>
                      <div className="faq-a">
                        <p>{item.a}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 11. Review Pembeli Terverifikasi */}
            <section className="rounded-2xl border border-white/10 bg-[#0e1019]/80 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="eyebrow">09 · Verified Buyer Reviews</div>
                  <h2 className="mt-3 text-2xl font-bold text-white">Ulasan Pembeli</h2>
                </div>
                {demoProductReviews.length > 0 && (
                  <button
                    type="button"
                    className="filter-btn"
                    onClick={() => setShowDemoPreviewReviews((prev) => !prev)}
                  >
                    {showDemoPreviewReviews
                      ? 'Sembunyikan Demo Preview'
                      : `Lihat Contoh Demo (${demoProductReviews.length})`}
                  </button>
                )}
              </div>

              {verifiedProductReviews.length === 0 ? (
                <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-5 text-sm text-slate-300">
                  Belum ada review pembeli terverifikasi untuk{' '}
                  <strong className="text-white">{product.title}</strong>. Jadilah pembeli pertama
                  setelah produk resmi dirilis di Lynk.id.
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4">
                  {verifiedProductReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-bold text-white">
                          {rev.reviewerName}{' '}
                          <span className="font-normal text-xs text-slate-400">· {rev.role}</span>
                        </div>
                        <span className="text-[11px] font-mono text-cyan-300">
                          Verified Purchase
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-300">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {showDemoPreviewReviews && demoProductReviews.length > 0 && (
                <div className="mt-5 space-y-3 border-t border-white/10 pt-5">
                  <div className="text-xs font-mono text-amber-300 uppercase tracking-wider">
                    Preview Desain (Bukan Testimoni Asli)
                  </div>
                  {demoProductReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-white/10 bg-black/30 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-white">
                          {rev.reviewerName} · <span className="text-slate-400">{rev.role}</span>
                        </span>
                        <span className="font-mono text-amber-300">DEMO REVIEW</span>
                      </div>
                      <p className="mt-2 text-slate-300 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 12. Right Column: Sticky Purchase & Lynk.id CTA Module */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-violet-400/35 bg-[#121424]/95 p-6 shadow-2xl">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                {product.category}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-white">{product.title}</h2>

              <div className="mt-4 border-y border-white/10 py-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Harga Produk
                </div>
                <div className="mt-1 text-lg font-bold text-white">{checkout.priceLabel}</div>
                <div className="mt-1 text-xs text-slate-400">
                  {verifiedSales > 0
                    ? `${verifiedSales} pembelian terverifikasi`
                    : 'Jadilah pembeli pertama saat rilis'}
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-300">✓</span>
                  <span>Checkout resmi melalui platform Lynk.id</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-300">✓</span>
                  <span>Akses file digital langsung setelah pembayaran terverifikasi</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-300">✓</span>
                  <span>
                    Link Produk:{' '}
                    {checkout.isConfigured ? (
                      <span className="font-mono text-cyan-300 break-all">
                        {checkout.url.replace('https://', '')}
                      </span>
                    ) : (
                      'Placeholder — Menunggu Aktivasi'
                    )}
                  </span>
                </li>
              </ul>

              <div className="mt-6 space-y-3">
                {checkout.isConfigured ? (
                  <a
                    href={checkout.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary w-full justify-center"
                  >
                    Beli di Lynk.id <span className="arrow">↗</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary w-full justify-center"
                    onClick={() => onBuy(product)}
                  >
                    Buy Now via Lynk.id <span className="arrow">↗</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost w-full justify-center"
                  onClick={() => onContactStudio(product.title)}
                >
                  Tanya Produk Ini
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
