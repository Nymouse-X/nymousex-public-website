import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { BlogArticle } from '../data/blogTypes';
import {
  handleCardPointerLeave,
  handleCardPointerMove,
  handleMagneticPointerLeave,
  handleMagneticPointerMove,
} from '../utils/interactiveMotion';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

type HomeBlogFilter = 'terbaru' | 'populer' | 'relevan';

interface BlogHomeSectionProps {
  articles: BlogArticle[];
  onReadArticle: (article: BlogArticle) => void;
  onOpenBlogDirectory: () => void;
}

export const BlogHomeSection: React.FC<BlogHomeSectionProps> = ({
  articles,
  onReadArticle,
  onOpenBlogDirectory,
}) => {
  const [filter, setFilter] = useState<HomeBlogFilter>('terbaru');

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles]
  );

  const visibleArticles = useMemo(() => {
    const copy = [...publishedArticles];
    if (filter === 'terbaru') {
      copy.sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } else if (filter === 'populer') {
      copy.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else {
      // Relevan: prioritaskan artikel yang terhubung ke produk digital & featured AI/Ads
      copy.sort((a, b) => {
        const scoreA =
          (a.isFeatured ? 50 : 0) +
          (a.relatedProductId === 'ai-money-blueprint' ? 30 : a.relatedProductId ? 15 : 0) +
          (a.category !== 'Arsip & Linux' ? 20 : 0) +
          Math.min(20, (a.views || 0) / 20);
        const scoreB =
          (b.isFeatured ? 50 : 0) +
          (b.relatedProductId === 'ai-money-blueprint' ? 30 : b.relatedProductId ? 15 : 0) +
          (b.category !== 'Arsip & Linux' ? 20 : 0) +
          Math.min(20, (b.views || 0) / 20);
        return scoreB - scoreA;
      });
    }
    return copy.slice(0, 3);
  }, [publishedArticles, filter]);

  if (publishedArticles.length === 0) return null;

  return (
    <section className="section" id="blog">
      <div className="wrap">
        <div className="section-head" data-reveal="">
          <div>
            <div className="eyebrow">Blog &amp; Edukasi · NymouseX</div>
            <h2>Artikel &amp; Insight Terbaru.</h2>
          </div>
          <p>
            Panduan praktis produk digital, strategi AI, baca data iklan, serta arsip tutorial
            teknis Linux dari perjalanan NymouseX.
          </p>
        </div>

        {/* Compact Filter Bar: Terbaru / Populer / Relevan + All Blog CTA */}
        <div
          data-reveal=""
          style={{ '--reveal-delay': '60ms' } as React.CSSProperties}
          className="mb-7 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter artikel">
            {(
              [
                { id: 'terbaru', label: 'Terbaru' },
                { id: 'populer', label: 'Populer' },
                { id: 'relevan', label: 'Relevan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`filter-btn whitespace-nowrap ${filter === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenBlogDirectory}
            onPointerMove={(e) => handleMagneticPointerMove(e, 3.5)}
            onPointerLeave={handleMagneticPointerLeave}
            className="btn btn-ghost btn-magnetic py-2 px-4 text-xs whitespace-nowrap"
          >
            <span>Lihat Semua Artikel ({publishedArticles.length})</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Max 3 Curated Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {visibleArticles.map((article, idx) => {
            const dateLabel = new Date(article.publishedAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <article
                key={article.id}
                data-reveal=""
                style={{ '--reveal-delay': `${idx * 80}ms` } as React.CSSProperties}
                onPointerMove={(e) => handleCardPointerMove(e, { maxTilt: 3 })}
                onPointerLeave={handleCardPointerLeave}
                onClick={() => onReadArticle(article)}
                className="product spotlight-card tilt-card cursor-pointer group flex flex-col"
              >
                <ThemeAdaptiveMedia
                  darkImage={article.coverImage}
                  fallbackImage={article.coverImage}
                  alt={article.title}
                  variant="card"
                  hoverZoom
                  withBottomScrim
                  className="aspect-[16/10]"
                  fallbackContent={
                    <div className="blog-editorial-cover h-full w-full flex flex-col justify-between p-5">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                        {article.category}
                      </span>
                      <div className="text-base font-extrabold text-white leading-snug line-clamp-3">
                        {article.title}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{article.readTimeMinutes} menit baca</span>
                      </span>
                    </div>
                  }
                />

                <div className="product-body flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-400 tabular-nums">
                    <span className="text-cyan-300">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTimeMinutes} mnt</span>
                  </div>

                  <h3 className="mt-2.5 text-base sm:text-lg font-bold text-white leading-snug text-balance">
                    {article.title}
                  </h3>

                  <p className="mt-2 text-xs sm:text-[13px] text-slate-400 leading-relaxed flex-1 line-clamp-3">
                    {article.excerpt}
                  </p>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {article.views.toLocaleString('id-ID')} dibaca
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                      <span>Baca</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
