import React, { useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { ManagedProduct } from '../data/productTypes';
import { ScalevPageRenderer } from './ScalevPageRenderer';

interface ProductDetailViewProps {
  product: ManagedProduct;
  whatsappNumber: string;
  onBack: () => void;
  onTrackBuyClick: (productId: string) => void;
  onTrackWhatsappClick: (productId: string) => void;
  onContactStudio: (productName: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  whatsappNumber,
  onBack,
  onTrackBuyClick,
  onTrackWhatsappClick,
  onContactStudio,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div className="py-8 md:py-14">
      <div className="wrap max-w-[1040px]">
        {/* Top Breadcrumb Bar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="btn btn-ghost py-2 px-4 text-xs whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Etalase</span>
          </button>

          <div className="text-xs font-mono text-slate-400 truncate max-w-full">
            <span>Produk Digital</span>
            <span className="mx-2">/</span>
            <span className="text-cyan-300">{product.category}</span>
          </div>
        </div>

        {/* Standardized Dynamic Scalev / Blog Page Renderer */}
        <ScalevPageRenderer
          product={product}
          whatsappNumber={whatsappNumber}
          onTrackBuyClick={onTrackBuyClick}
          onTrackWhatsappClick={onTrackWhatsappClick}
        />

        {/* Dynamic Product FAQ Accordion (when product has FAQs) */}
        {product.faqs && product.faqs.length > 0 && (
          <section className="mt-8 scalev-section">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
              Pertanyaan Umum
            </div>
            <h2 className="mt-2 text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Masih Ada Pertanyaan Sebelum Checkout?
            </h2>

            <div className="mt-5 divide-y divide-white/10">
              {product.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={`${product.id}-faq-${idx}`} className="py-4 first:pt-2 last:pb-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left text-sm md:text-[15px] font-semibold text-white cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-xs md:text-sm text-slate-300 leading-relaxed pr-6">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Punya pertanyaan spesifik mengenai materi atau pembayaran?
              </span>
              <button
                type="button"
                onClick={() => onContactStudio(product.title)}
                className="btn btn-ghost py-2 px-4 text-xs whitespace-nowrap"
              >
                Kirim Pesan ke Studio NymouseX
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
