import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Clock, Eye } from 'lucide-react';
import { BlogArticle } from '../data/blogTypes';
import { formatRupiah, ManagedProduct } from '../data/productTypes';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

interface BlogArticleViewProps {
  article: BlogArticle;
  relatedProduct?: ManagedProduct;
  relatedArticles: BlogArticle[];
  onBackToBlog: () => void;
  onSelectArticle: (article: BlogArticle) => void;
  onViewProduct: (product: ManagedProduct) => void;
}

/**
 * Safe inline formatter supporting **bold**, *italic*, and `inline code` without dangerouslySetInnerHTML.
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="blog-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Safe Markdown-to-JSX renderer for H2, H3, fenced code blocks, callouts, bullet lists, and paragraphs.
 */
export function renderBlogMarkdown(markdown: string): React.ReactNode[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const nodes: React.ReactNode[] = [];

  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing ```
      nodes.push(
        <pre key={`code-${keyCounter++}`} className="blog-code-block">
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Heading H2
    if (trimmed.startsWith('## ')) {
      nodes.push(
        <h2
          key={`h2-${keyCounter++}`}
          className="mt-8 mb-3 text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug text-balance"
        >
          {trimmed.slice(3)}
        </h2>
      );
      i += 1;
      continue;
    }

    // Heading H3
    if (trimmed.startsWith('### ')) {
      nodes.push(
        <h3
          key={`h3-${keyCounter++}`}
          className="mt-6 mb-2.5 text-lg sm:text-xl font-bold tracking-tight text-white leading-snug"
        >
          {trimmed.slice(4)}
        </h3>
      );
      i += 1;
      continue;
    }

    // Callout quote >
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      nodes.push(
        <div key={`quote-${keyCounter++}`} className="blog-callout my-6">
          <p className="m-0 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
            {renderInlineMarkdown(quoteLines.join(' '))}
          </p>
        </div>
      );
      continue;
    }

    // Unordered bullet list (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ul key={`ul-${keyCounter++}`} className="my-4 space-y-2.5 pl-5 list-disc text-sm sm:text-base text-slate-300 leading-relaxed">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list (1. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ol key={`ol-${keyCounter++}`} className="my-4 space-y-2.5 pl-5 list-decimal text-sm sm:text-base text-slate-300 leading-relaxed">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard paragraph (collect consecutive normal lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    nodes.push(
      <p key={`p-${keyCounter++}`} className="my-4 text-sm sm:text-base text-slate-300 leading-[1.82]">
        {renderInlineMarkdown(paraLines.join(' '))}
      </p>
    );
  }

  return nodes;
}

export const BlogArticleView: React.FC<BlogArticleViewProps> = ({
  article,
  relatedProduct,
  relatedArticles,
  onBackToBlog,
  onSelectArticle,
  onViewProduct,
}) => {
  const dateLabel = new Date(article.publishedAt).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="py-10 md:py-16">
      <div className="wrap max-w-[860px]">
        {/* Top Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToBlog}
            className="btn btn-ghost py-2 px-4 text-xs whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Semua Artikel Blog</span>
          </button>

          <div className="text-xs font-mono text-slate-400 truncate max-w-full">
            <span>blog</span>
            <span className="mx-2">/</span>
            <span className="text-cyan-300">{article.category}</span>
          </div>
        </div>

        {/* Article Header & Clean Editorial Reading Container */}
        <article className="scalev-section">
          <header className="max-w-[68ch]">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400 tabular-nums">
              <span className="text-cyan-300 uppercase tracking-wider">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span>{dateLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {article.readTimeMinutes} menit baca
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {article.views.toLocaleString('id-ID')} dibaca
              </span>
            </div>

            <h1 className="mt-3.5 text-2xl sm:text-3xl md:text-[38px] font-extrabold tracking-tight text-white leading-[1.14] text-balance">
              {article.title}
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              {article.excerpt}
            </p>
          </header>

          {article.coverImage && (
            <div className="mt-7">
              <ThemeAdaptiveMedia
                darkImage={article.coverImage}
                fallbackImage={article.coverImage}
                alt={article.title}
                variant="detail"
                className="aspect-[16/9]"
                fallbackContent={
                  <div className="blog-editorial-cover aspect-[16/9] w-full flex items-center justify-center p-6">
                    <BookOpen className="h-8 w-8 text-cyan-300" />
                  </div>
                }
              />
            </div>
          )}

          {/* Structured SEO Article Body */}
          <div className="mt-8 max-w-[70ch] blog-prose">
            {renderBlogMarkdown(article.contentMarkdown)}
          </div>

          {/* Keywords metadata footer (clean unboxed text) */}
          {article.keywords.length > 0 && (
            <div className="mt-8 pt-5 border-t border-white/10 text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono uppercase tracking-wider text-slate-400">Topik:</span>
              <span>{article.keywords.join(' · ')}</span>
            </div>
          )}
        </article>

        {/* Conversion Product Promo Card at End of Article */}
        {relatedProduct && (
          <section className="mt-8 scalev-hero-card scalev-section">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <ThemeAdaptiveMedia
                  darkImage={relatedProduct.darkImage}
                  lightImage={relatedProduct.lightImage}
                  fallbackImage={relatedProduct.imageUrl}
                  alt={relatedProduct.title}
                  variant="detail"
                  className="aspect-[4/3]"
                  fallbackContent={
                    <div className="blog-editorial-cover aspect-[4/3] w-full p-5 flex flex-col justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                        {relatedProduct.coverMark}
                      </span>
                      <div className="text-lg font-extrabold text-white">
                        {relatedProduct.title}
                      </div>
                    </div>
                  }
                />
              </div>

              <div className="md:col-span-7">
                <div className="text-xs font-mono uppercase tracking-wider text-amber-300">
                  Rekomendasi Produk Terkait
                </div>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug text-balance">
                  {article.ctaBoxTitle || relatedProduct.title}
                </h2>
                <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {article.ctaBoxDescription || relatedProduct.summary}
                </p>

                <div className="mt-4 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                  <span className="text-xs text-slate-400 line-through">
                    {formatRupiah(relatedProduct.priceOriginal)}
                  </span>
                  <span className="text-2xl font-black scalev-promo-price">
                    {formatRupiah(relatedProduct.pricePromo)}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onViewProduct(relatedProduct)}
                    className="scalev-red-cta inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
                  >
                    <span>{article.ctaBoxButtonLabel || 'Lihat Detail & Promo'}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Related Articles for SEO Internal Linking */}
        {relatedArticles.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Artikel Lainnya untuk Anda
              </h2>
              <button
                type="button"
                onClick={onBackToBlog}
                className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer whitespace-nowrap"
              >
                Lihat semua
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedArticles.slice(0, 2).map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectArticle(rel)}
                  className="admin-surface p-5 text-left hover:border-violet-400/50 transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[11px] font-mono text-cyan-300">
                      {rel.category} · {rel.readTimeMinutes} mnt baca
                    </div>
                    <h3 className="mt-1.5 text-sm sm:text-base font-bold text-white leading-snug">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {rel.excerpt}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
                    <span>Baca Artikel</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
