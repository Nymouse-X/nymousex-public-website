import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { BLOG_CATEGORIES, BlogArticle, BlogCategory } from '../data/blogTypes';
import {
  handleCardPointerLeave,
  handleCardPointerMove,
} from '../utils/interactiveMotion';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

interface BlogListViewProps {
  articles: BlogArticle[];
  onReadArticle: (article: BlogArticle) => void;
  onBackHome: () => void;
}

type CategoryFilter = 'All' | BlogCategory;

export const BlogListView: React.FC<BlogListViewProps> = ({
  articles,
  onReadArticle,
  onBackHome,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [sortBy, setSortBy] = useState<'terbaru' | 'populer'>('terbaru');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = publishedArticles.filter((article) => {
      const matchCat =
        selectedCategory === 'All' || article.category === selectedCategory;
      const matchQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.keywords.some((k) => k.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });

    return list.sort((a, b) =>
      sortBy === 'populer'
        ? (b.views || 0) - (a.views || 0)
        : new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }, [publishedArticles, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="py-10 md:py-16">
      <div className="wrap">
        {/* Top Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="btn btn-ghost py-2 px-4 text-xs whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="text-xs font-mono text-slate-400">
            <span>nymousex.my.id</span>
            <span className="mx-2">/</span>
            <span className="text-cyan-300">blog</span>
          </div>
        </div>

        {/* Blog Directory Header */}
        <div className="max-w-3xl">
          <div className="eyebrow">NymouseX Editorial &amp; Archive</div>
          <h1 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
            Artikel, Panduan AI &amp; Arsip Tutorial Teknis.
          </h1>
          <p className="mt-3.5 text-sm md:text-base text-slate-300 leading-relaxed">
            Kumpulan tulisan praktis seputar membangun produk digital, optimasi iklan, alur kerja
            AI, hingga arsip tutorial Linux/Ubuntu dari NymouseX.
          </p>
        </div>

        {/* Category Filter + Search + Sort Controls */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`filter-btn whitespace-nowrap ${
                selectedCategory === 'All' ? 'active' : ''
              }`}
            >
              Semua ({publishedArticles.length})
            </button>
            {BLOG_CATEGORIES.map((category) => {
              const count = publishedArticles.filter((a) => a.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`filter-btn whitespace-nowrap ${
                    selectedCategory === category ? 'active' : ''
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder="Cari artikel, kata kunci SEO, atau tutorial Linux..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.03] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Urutkan:</span>
              <button
                type="button"
                onClick={() => setSortBy('terbaru')}
                className={`filter-btn py-1.5 px-3 text-xs whitespace-nowrap ${
                  sortBy === 'terbaru' ? 'active' : ''
                }`}
              >
                Terbaru
              </button>
              <button
                type="button"
                onClick={() => setSortBy('populer')}
                className={`filter-btn py-1.5 px-3 text-xs whitespace-nowrap ${
                  sortBy === 'populer' ? 'active' : ''
                }`}
              >
                Terpopuler
              </button>
            </div>
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="mt-10 scalev-section text-center space-y-3">
            <div className="text-base font-bold text-white">
              Tidak ada artikel yang cocok dengan pencarian ini.
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="btn btn-ghost text-xs"
            >
              Reset Filter Blog
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArticles.map((article) => {
              const dateLabel = new Date(article.publishedAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <article
                  key={article.id}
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

                    <h2 className="mt-2.5 text-base sm:text-lg font-bold text-white leading-snug text-balance">
                      {article.title}
                    </h2>

                    <p className="mt-2 text-xs sm:text-[13px] text-slate-400 leading-relaxed flex-1 line-clamp-3">
                      {article.excerpt}
                    </p>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {article.views.toLocaleString('id-ID')} dibaca
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                        <span>Baca Artikel</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
