import React, { useEffect, useMemo, useState } from 'react';
import {
  ArchiveRestore,
  ArrowLeft,
  BookOpen,
  Code,
  Edit3,
  ExternalLink,
  Eye,
  FilePlus2,
  Heading2,
  Heading3,
  Image as ImageIcon,
  List,
  Newspaper,
  Quote,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { buildArchiveLinuxArticles } from '../data/blogStore';
import {
  BLOG_ARTICLE_TEMPLATES,
  BLOG_TEMPLATE_CATEGORIES,
  getBlogTemplateById,
} from '../data/blogTemplates';
import {
  BLOG_CATEGORIES,
  BLOG_TEMPLATE_LABELS,
  BlogArticle,
  BlogCategory,
  BlogStatus,
  BlogTemplateType,
  estimateReadTimeMinutes,
  slugifyBlogTitle,
} from '../data/blogTypes';
import { createBlockId, formatRupiah, ManagedProduct } from '../data/productTypes';
import { buildArticleKeywords, shortProductName } from '../services/blogArticleComposer';
import { generateBlogArticleContent } from '../services/generateBlogArticleContent';
import { renderBlogMarkdown } from './BlogArticleView';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

/** Saran berita dari server (filter relevansi ketat sudah diterapkan di server). */
interface NewsSuggestion {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  summary: string;
  matchedProductId: string;
  matchedProductTitle: string;
  score: number;
  suggestedKeyword: string;
}

interface AdminBlogManagerProps {
  articles: BlogArticle[];
  products: ManagedProduct[];
  onUpdateArticles: (next: BlogArticle[]) => void;
  onPreviewArticle: (article: BlogArticle) => void;
  onToast: (message: string) => void;
}

function compressImageFile(file: File, maxWidth = 1100): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Gagal memuat gambar'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export const AdminBlogManager: React.FC<AdminBlogManagerProps> = ({
  articles,
  products,
  onUpdateArticles,
  onPreviewArticle,
  onToast,
}) => {
  // Section A: AI Blog Generator State
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id ?? ''
  );
  const [templateType, setTemplateType] = useState<BlogTemplateType>('tutorial');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tutorial');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Section A2: Saran Topik dari Berita Terbaru
  const [newsSuggestions, setNewsSuggestions] = useState<NewsSuggestion[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsLoadedAt, setNewsLoadedAt] = useState<string | null>(null);

  // Section B: Simple Blog Editor State
  const [editingArticle, setEditingArticle] = useState<BlogArticle | null>(null);
  const [keywordsText, setKeywordsText] = useState('');
  const [editorPreviewMode, setEditorPreviewMode] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  // Section C: List & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | BlogCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | BlogStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeProductId = useMemo(() => {
    if (products.some((p) => p.id === selectedProductId)) {
      return selectedProductId;
    }
    return products[0]?.id ?? '';
  }, [products, selectedProductId]);

  const activeProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) ?? null,
    [products, activeProductId]
  );

  const activeTemplate = useMemo(
    () => getBlogTemplateById(selectedTemplateId) ?? BLOG_ARTICLE_TEMPLATES[0],
    [selectedTemplateId]
  );

  /**
   * Auto keyword: bila kolom "Kata Kunci SEO Utama" dikosongkan, sistem
   * membuat 1 kata kunci utama + 3–5 long-tail dari template & produk.
   */
  const autoKeywords = useMemo(() => {
    if (!activeProduct || !activeTemplate) return [] as string[];
    return buildArticleKeywords(
      activeProduct,
      activeTemplate,
      primaryKeyword.trim() || undefined
    );
  }, [activeProduct, activeTemplate, primaryKeyword]);

  const loadNewsSuggestions = async () => {
    setIsLoadingNews(true);
    setNewsError(null);
    try {
      const response = await fetch('/api/news/suggestions', {
        headers: { Accept: 'application/json' },
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        suggestions?: NewsSuggestion[];
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        setNewsError(payload.error || 'Gagal memuat saran berita.');
        setNewsSuggestions([]);
        return;
      }
      setNewsSuggestions(Array.isArray(payload.suggestions) ? payload.suggestions : []);
      setNewsLoadedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setNewsError('Tidak dapat menghubungi server untuk mengambil saran berita.');
      setNewsSuggestions([]);
    } finally {
      setIsLoadingNews(false);
    }
  };

  useEffect(() => {
    void loadNewsSuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const blogStats = useMemo(() => {
    const published = articles.filter((a) => a.status === 'published').length;
    const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);
    const archiveCount = articles.filter((a) => a.category === 'Arsip & Linux').length;
    return {
      total: articles.length,
      published,
      draft: articles.length - published,
      totalViews,
      archiveCount,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCat = categoryFilter === 'All' || a.category === categoryFilter;
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.keywords.some((k) => k.toLowerCase().includes(q));
      return matchCat && matchStatus && matchQuery;
    });
  }, [articles, categoryFilter, statusFilter, searchQuery]);

  const openEditorForArticle = (article: BlogArticle) => {
    setEditingArticle({ ...article });
    setKeywordsText(article.keywords.join(', '));
    setEditorPreviewMode(false);
  };

  const handleGenerateFromProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isGenerating) return;
    const product = products.find((p) => p.id === activeProductId);
    if (!product) {
      onToast('Pilih produk terlebih dahulu untuk membuat artikel SEO.');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateBlogArticleContent({
        product,
        templateId: selectedTemplateId,
        templateType,
        primaryKeyword: primaryKeyword.trim() || undefined,
      });

      const nextArticles = [result.article, ...articles];
      onUpdateArticles(nextArticles);
      setPrimaryKeyword('');
      openEditorForArticle(result.article);
      onToast(
        `Artikel SEO "${result.article.title}" berhasil dibuat dari ${product.title}.`
      );
    } catch {
      onToast('Gagal membuat artikel otomatis. Silakan coba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  /** Buat artikel dari satu saran berita terbaru. */
  const handleGenerateFromNews = async (suggestion: NewsSuggestion) => {
    if (isGenerating) return;
    const product =
      products.find((p) => p.id === suggestion.matchedProductId) ?? activeProduct;
    if (!product) {
      onToast('Produk terkait tidak ditemukan. Pilih produk terlebih dahulu.');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateBlogArticleContent({
        product,
        templateId: selectedTemplateId,
        templateType,
        primaryKeyword: suggestion.suggestedKeyword || undefined,
        newsSeed: {
          title: suggestion.title,
          source: suggestion.source,
          url: suggestion.url,
          summary: suggestion.summary,
          suggestedKeyword: suggestion.suggestedKeyword,
        },
      });

      onUpdateArticles([result.article, ...articles]);
      openEditorForArticle(result.article);
      onToast(
        `Artikel dari berita "${suggestion.title.slice(0, 48)}…" berhasil dibuat dari ${product.title}.`
      );
    } catch {
      onToast('Gagal membuat artikel dari berita ini. Silakan coba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateManualArticle = () => {
    const now = new Date().toISOString();
    const defaultProduct = products[0];
    const draft: BlogArticle = {
      id: createBlockId('blog'),
      title: 'Judul Artikel SEO Baru',
      slug: `judul-artikel-seo-baru-${Date.now().toString(36).slice(-3)}`,
      excerpt: 'Tulis ringkasan singkat artikel yang menarik klik di hasil pencarian.',
      metaTitle: 'Judul Artikel SEO Baru | NymouseX',
      metaDescription:
        'Ringkasan meta description 120-160 karakter agar tampil optimal di Google Search.',
      keywords: ['nymousex', 'produk digital'],
      category: 'AI & Bisnis Digital',
      status: 'draft',
      templateType: 'tutorial',
      coverImage: '',
      contentMarkdown: `## Pendahuluan\n\nTulis pembukaan artikel yang langsung menjawab kebutuhan pembaca Anda di sini.\n\n## Langkah Utama\n\n- Poin pertama yang praktis dan mudah diikuti.\n- Poin kedua yang memperjelas manfaatnya.\n\n### Tips Tambahan\n\n> Tambahkan catatan penting atau rekomendasi produk terkait agar pembaca mudah melangkah ke tahap berikutnya.`,
      ctaBoxTitle: defaultProduct
        ? `Ingin Praktik Lebih Cepat dengan ${defaultProduct.title.split(/[–—]/)[0].trim()}?`
        : 'Jelajahi Produk Digital NymouseX',
      ctaBoxDescription:
        defaultProduct?.summary ||
        'Akses panduan dan template siap pakai untuk mempercepat eksekusi digital Anda.',
      ctaBoxButtonLabel: 'Lihat Detail Produk',
      relatedProductId: defaultProduct?.id,
      views: 0,
      readTimeMinutes: 2,
      publishedAt: now,
      updatedAt: now,
      isFeatured: false,
    };

    openEditorForArticle(draft);
  };

  const handleSaveEditor = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingArticle) return;

    const cleanTitle = editingArticle.title.trim();
    if (cleanTitle.length < 3) {
      onToast('Judul artikel minimal 3 karakter.');
      return;
    }

    const parsedKeywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    const normalizedSlug = slugifyBlogTitle(editingArticle.slug || cleanTitle);
    const duplicateSlug = articles.some(
      (a) => a.slug === normalizedSlug && a.id !== editingArticle.id
    );
    const finalSlug = duplicateSlug
      ? `${normalizedSlug}-${Date.now().toString(36).slice(-3)}`
      : normalizedSlug;

    const savedArticle: BlogArticle = {
      ...editingArticle,
      title: cleanTitle,
      slug: finalSlug,
      metaTitle: editingArticle.metaTitle.trim() || `${cleanTitle} | NymouseX`,
      metaDescription:
        editingArticle.metaDescription.trim() ||
        editingArticle.excerpt.trim().slice(0, 158),
      keywords: parsedKeywords,
      readTimeMinutes: estimateReadTimeMinutes(editingArticle.contentMarkdown),
      updatedAt: new Date().toISOString(),
    };

    const exists = articles.some((a) => a.id === savedArticle.id);
    const nextList = exists
      ? articles.map((a) => (a.id === savedArticle.id ? savedArticle : a))
      : [savedArticle, ...articles];

    onUpdateArticles(nextList);
    setEditingArticle(savedArticle);
    setKeywordsText(savedArticle.keywords.join(', '));
    onToast(`Artikel "${savedArticle.title}" berhasil disimpan (${savedArticle.status}).`);
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file || !editingArticle) return;
    setIsUploadingCover(true);
    try {
      const dataUrl = await compressImageFile(file);
      setEditingArticle({ ...editingArticle, coverImage: dataUrl });
      onToast('Thumbnail artikel berhasil diunggah.');
    } catch {
      onToast('Gagal memproses gambar thumbnail.');
    } finally {
      setIsUploadingCover(false);
    }
  };

  const insertMarkdownSnippet = (snippet: string) => {
    if (!editingArticle) return;
    const prefix = editingArticle.contentMarkdown.endsWith('\n') ? '\n' : '\n\n';
    setEditingArticle({
      ...editingArticle,
      contentMarkdown: `${editingArticle.contentMarkdown}${prefix}${snippet}`,
    });
  };

  const handleToggleStatus = (id: string) => {
    onUpdateArticles(
      articles.map((a) =>
        a.id === id
          ? {
              ...a,
              status: a.status === 'published' ? 'draft' : 'published',
              updatedAt: new Date().toISOString(),
            }
          : a
      )
    );
  };

  const handleDeleteArticle = (id: string) => {
    onUpdateArticles(articles.filter((a) => a.id !== id));
    setConfirmDeleteId(null);
    if (editingArticle?.id === id) {
      setEditingArticle(null);
    }
    onToast('Artikel dihapus dari daftar blog.');
  };

  const handleImportArchiveLinux = () => {
    const archiveArticles = buildArchiveLinuxArticles();
    const existingIds = new Set(articles.map((a) => a.id));
    const existingSlugs = new Set(articles.map((a) => a.slug));
    const missing = archiveArticles.filter(
      (item) => !existingIds.has(item.id) && !existingSlugs.has(item.slug)
    );

    if (missing.length === 0) {
      onToast('Seluruh 5 artikel arsip WordPress Linux sudah tersedia di katalog blog.');
      return;
    }

    onUpdateArticles([...articles, ...missing]);
    onToast(`${missing.length} artikel arsip WordPress Linux berhasil dimigrasi ke kategori "Arsip & Linux".`);
  };

  // SECTION B: FULL SIMPLE BLOG EDITOR VIEW
  if (editingArticle) {
    const metaDescLength = editingArticle.metaDescription.length;
    const linkedProduct = products.find((p) => p.id === editingArticle.relatedProductId);

    return (
      <form onSubmit={handleSaveEditor} className="space-y-5" noValidate>
        {/* Editor Sticky Action Header */}
        <div className="admin-surface p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setEditingArticle(null)}
              className="btn btn-ghost py-2 px-3 text-xs whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Daftar Blog</span>
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-cyan-300">
                Simple Blog Editor · SEO Ready
              </div>
              <div className="text-sm font-bold text-white truncate">
                {editingArticle.title || 'Artikel Tanpa Judul'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditorPreviewMode((prev) => !prev)}
              className="btn btn-ghost py-2 px-3.5 text-xs whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{editorPreviewMode ? 'Kembali ke Editor' : 'Preview Konten'}</span>
            </button>

            <button
              type="button"
              onClick={() => onPreviewArticle(editingArticle)}
              className="btn btn-ghost py-2 px-3.5 text-xs whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buka Halaman Live</span>
            </button>

            <button
              type="submit"
              className="btn btn-primary py-2 px-4 text-xs whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simpan Artikel</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Main Left Column: Title, Slug, Content Editor / Live Preview */}
          <div className="lg:col-span-8 space-y-5">
            <div className="admin-surface p-5 space-y-4">
              <div className="field m-0">
                <label htmlFor="blog-edit-title">Judul Artikel (H1 &amp; SEO) *</label>
                <input
                  id="blog-edit-title"
                  type="text"
                  value={editingArticle.title}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, title: e.target.value })
                  }
                  placeholder="Masukkan judul artikel yang menarik dan mengandung kata kunci..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
                <div className="sm:col-span-2 field m-0">
                  <label htmlFor="blog-edit-slug">Slug URL (/blog/...)</label>
                  <input
                    id="blog-edit-slug"
                    type="text"
                    value={editingArticle.slug}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, slug: e.target.value })
                    }
                    placeholder="cara-membuat-produk-digital"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingArticle({
                      ...editingArticle,
                      slug: slugifyBlogTitle(editingArticle.title),
                    })
                  }
                  className="btn btn-ghost py-2.5 px-3 text-xs justify-center whitespace-nowrap"
                >
                  Auto Slug dari Judul
                </button>
              </div>

              <div className="field m-0">
                <label htmlFor="blog-edit-excerpt">Ringkasan Singkat (Excerpt)</label>
                <textarea
                  id="blog-edit-excerpt"
                  rows={2}
                  value={editingArticle.excerpt}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, excerpt: e.target.value })
                  }
                  placeholder="Ringkasan 1-2 kalimat yang tampil di kartu blog beranda dan halaman /blog..."
                />
              </div>
            </div>

            {/* Content Editor or Preview */}
            <div className="admin-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">
                    Isi Artikel (Markdown Terstruktur: H2, H3, List, Kode, Callout)
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    Estimasi waktu baca:{' '}
                    {estimateReadTimeMinutes(editingArticle.contentMarkdown)} menit
                  </div>
                </div>

                {!editorPreviewMode && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('## Subjudul Bagian Baru\n\nParagraf penjelasan...')}
                      className="btn btn-ghost py-1 px-2 text-[11px]"
                      title="Sisipkan Heading H2"
                    >
                      <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>H2</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('### Poin Detail\n\nPenjelasan singkat...')}
                      className="btn btn-ghost py-1 px-2 text-[11px]"
                      title="Sisipkan Heading H3"
                    >
                      <Heading3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>H3</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('- Poin pertama\n- Poin kedua\n- Poin ketiga')}
                      className="btn btn-ghost py-1 px-2 text-[11px]"
                      title="Sisipkan Bullet List"
                    >
                      <List className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>List</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('> Catatan penting atau tips untuk pembaca.')}
                      className="btn btn-ghost py-1 px-2 text-[11px]"
                      title="Sisipkan Kutipan Callout"
                    >
                      <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Callout</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdownSnippet('```bash\nsudo apt update\n```')}
                      className="btn btn-ghost py-1 px-2 text-[11px]"
                      title="Sisipkan Blok Kode"
                    >
                      <Code className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kode</span>
                    </button>
                  </div>
                )}
              </div>

              {editorPreviewMode ? (
                <div className="rounded-xl border border-white/10 bg-black/20 p-5 blog-prose">
                  {renderBlogMarkdown(editingArticle.contentMarkdown)}
                </div>
              ) : (
                <div className="field m-0">
                  <textarea
                    id="blog-edit-content"
                    rows={16}
                    value={editingArticle.contentMarkdown}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        contentMarkdown: e.target.value,
                      })
                    }
                    className="font-mono text-xs leading-relaxed"
                    placeholder="Tulis isi artikel dengan format ## Heading H2, ### Heading H3, - Bullet list..."
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Publishing, Thumbnail, SEO Metadata & Product CTA Box */}
          <div className="lg:col-span-4 space-y-5">
            {/* Publication Settings */}
            <div className="admin-surface p-5 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Pengaturan Publikasi
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field m-0">
                  <label htmlFor="blog-edit-status">Status</label>
                  <select
                    id="blog-edit-status"
                    value={editingArticle.status}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        status: e.target.value as BlogStatus,
                      })
                    }
                  >
                    <option value="published">Published (Tayang)</option>
                    <option value="draft">Draft (Sembunyi)</option>
                  </select>
                </div>

                <div className="field m-0">
                  <label htmlFor="blog-edit-category">Kategori</label>
                  <select
                    id="blog-edit-category"
                    value={editingArticle.category}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        category: e.target.value as BlogCategory,
                      })
                    }
                  >
                    {BLOG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field m-0">
                <label htmlFor="blog-edit-cover">URL Gambar Thumbnail</label>
                <input
                  id="blog-edit-cover"
                  type="text"
                  value={editingArticle.coverImage || ''}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, coverImage: e.target.value })
                  }
                  placeholder="https://... atau unggah file di bawah"
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="btn btn-ghost py-2 px-3 text-xs cursor-pointer flex-1 justify-center">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isUploadingCover ? 'Memproses...' : 'Unggah Cover'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleCoverUpload(e.target.files?.[0])}
                  />
                </label>
                {editingArticle.coverImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingArticle({ ...editingArticle, coverImage: '' })
                    }
                    className="btn btn-ghost py-2 px-3 text-xs text-rose-300"
                  >
                    Hapus
                  </button>
                )}
              </div>

              {editingArticle.coverImage && (
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/10">
                  <ThemeAdaptiveMedia
                    darkImage={editingArticle.coverImage}
                    fallbackImage={editingArticle.coverImage}
                    alt={editingArticle.title}
                    variant="card"
                    className="h-full w-full"
                    fallbackContent={
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    }
                  />
                </div>
              )}
            </div>

            {/* SEO Meta Box */}
            <div className="admin-surface p-5 space-y-3.5">
              <div className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Optimasi SEO Dasar
              </div>

              <div className="field m-0">
                <label htmlFor="blog-edit-meta-title">Meta Title (Browser Tab)</label>
                <input
                  id="blog-edit-meta-title"
                  type="text"
                  value={editingArticle.metaTitle}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, metaTitle: e.target.value })
                  }
                  placeholder="Judul SEO | NymouseX"
                />
              </div>

              <div className="field m-0">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="blog-edit-meta-desc">Meta Description</label>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      metaDescLength > 160 ? 'text-rose-300' : 'text-slate-400'
                    }`}
                  >
                    {metaDescLength}/160
                  </span>
                </div>
                <textarea
                  id="blog-edit-meta-desc"
                  rows={3}
                  value={editingArticle.metaDescription}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      metaDescription: e.target.value,
                    })
                  }
                  placeholder="Deskripsi ringkas untuk snippet Google..."
                />
              </div>

              <div className="field m-0">
                <label htmlFor="blog-edit-keywords">
                  Kata Kunci SEO (pisahkan dengan koma)
                </label>
                <input
                  id="blog-edit-keywords"
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="ai money blueprint, produk digital, tutorial"
                />
              </div>
            </div>

            {/* Related Product & Conversion CTA Card */}
            <div className="admin-surface p-5 space-y-3.5">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Kotak CTA Produk Terkait (Konversi)
              </div>

              <div className="field m-0">
                <label htmlFor="blog-edit-product">Hubungkan ke Produk</label>
                <select
                  id="blog-edit-product"
                  value={editingArticle.relatedProductId || ''}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      relatedProductId: e.target.value || undefined,
                    })
                  }
                >
                  <option value="">— Tanpa Kartu Produk —</option>
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.title} ({formatRupiah(prod.pricePromo)})
                    </option>
                  ))}
                </select>
              </div>

              {linkedProduct && (
                <>
                  <div className="field m-0">
                    <label htmlFor="blog-edit-cta-title">Judul Box CTA</label>
                    <input
                      id="blog-edit-cta-title"
                      type="text"
                      value={editingArticle.ctaBoxTitle || ''}
                      onChange={(e) =>
                        setEditingArticle({
                          ...editingArticle,
                          ctaBoxTitle: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="field m-0">
                    <label htmlFor="blog-edit-cta-desc">Deskripsi Box CTA</label>
                    <textarea
                      id="blog-edit-cta-desc"
                      rows={2}
                      value={editingArticle.ctaBoxDescription || ''}
                      onChange={(e) =>
                        setEditingArticle({
                          ...editingArticle,
                          ctaBoxDescription: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="field m-0">
                    <label htmlFor="blog-edit-cta-btn">Teks Tombol CTA</label>
                    <input
                      id="blog-edit-cta-btn"
                      type="text"
                      value={editingArticle.ctaBoxButtonLabel || ''}
                      onChange={(e) =>
                        setEditingArticle({
                          ...editingArticle,
                          ctaBoxButtonLabel: e.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </form>
    );
  }

  // MAIN TAB VIEW: SECTION A (AI GENERATOR) + SECTION C (ARCHIVE MIGRATION & ARTICLE LIST)
  return (
    <div className="space-y-6">
      {/* SECTION A: AI BLOG GENERATOR (PILIH PRODUK -> AUTO GENERATE) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 admin-surface p-6">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
            AI Blog Generator · Otomatis Terhubung Produk
          </div>
          <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Generate Artikel SEO dari Produk Anda
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
            Pilih produk dari etalase NymouseX dan gaya artikel yang diinginkan. Sistem otomatis
            merakit judul SEO, slug URL, meta description, konten terstruktur (H2/H3/list), serta
            kotak CTA promo produk terkait di akhir artikel.
          </p>

          <form onSubmit={handleGenerateFromProduct} className="mt-5 space-y-4">
            <div className="field m-0">
              <label htmlFor="ai-blog-product">1. Pilih Produk Terkait *</label>
              <select
                id="ai-blog-product"
                value={activeProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                {products.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.title} ({formatRupiah(prod.pricePromo)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="field m-0">
                <label htmlFor="ai-blog-template">
                  2. Pilih Template Artikel * ({BLOG_ARTICLE_TEMPLATES.length} variasi)
                </label>
                <select
                  id="ai-blog-template"
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                >
                  {BLOG_TEMPLATE_CATEGORIES.map((category) => (
                    <optgroup key={category} label={category}>
                      {BLOG_ARTICLE_TEMPLATES.filter((t) => t.category === category).map(
                        (template) => (
                          <option key={template.id} value={template.id}>
                            {template.label}
                          </option>
                        )
                      )}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="field m-0">
                <label htmlFor="ai-blog-keyword">3. Kata Kunci SEO Utama (Opsional)</label>
                <input
                  id="ai-blog-keyword"
                  type="text"
                  value={primaryKeyword}
                  onChange={(e) => setPrimaryKeyword(e.target.value)}
                  placeholder="Kosongkan → kata kunci dibuat otomatis oleh sistem"
                />
              </div>
            </div>

            {/* Preview template & keyword otomatis */}
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-3.5">
              <div className="flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                    Sudut-template · {activeTemplate?.category ?? '-'}
                  </div>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    {activeTemplate?.angle ??
                      'Pilih template untuk melihat sudut pandang artikel.'}
                  </p>

                  <div className="mt-3">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      {primaryKeyword.trim()
                        ? 'Kata kunci yang dipakai'
                        : 'Kata kunci auto (1 utama + 3–5 long-tail)'}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {autoKeywords.map((keyword, index) => (
                        <span
                          key={keyword}
                          className={`rounded-full border px-2.5 py-1 text-[11px] ${
                            index === 0
                              ? 'border-cyan-300/40 bg-cyan-400/10 text-cyan-200'
                              : 'border-white/10 bg-white/[0.04] text-slate-300'
                          }`}
                        >
                          {keyword}
                        </span>
                      ))}
                      {autoKeywords.length === 0 && (
                        <span className="text-[11px] text-slate-500">
                          Pilih produk untuk melihat pratinjau keyword.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isGenerating || products.length === 0}
                className="btn btn-primary py-3 px-5 text-xs sm:text-sm whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isGenerating
                    ? 'Merakit Artikel SEO...'
                    : 'Generate Artikel SEO dari Produk Ini'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCreateManualArticle}
                className="btn btn-ghost py-3 px-4 text-xs sm:text-sm whitespace-nowrap"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Tulis Manual</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Compact Blog Overview + WordPress Archive Migration Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="admin-surface p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Ringkasan Performa Blog
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 tabular-nums">
              <div>
                <div className="text-2xl font-extrabold text-white">{blogStats.total}</div>
                <div className="text-[11px] text-slate-400">Total Artikel</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-cyan-300">
                  {blogStats.published}
                </div>
                <div className="text-[11px] text-slate-400">Published</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-white">
                  {blogStats.totalViews.toLocaleString('id-ID')}
                </div>
                <div className="text-[11px] text-slate-400">Total Dibaca</div>
              </div>
            </div>
          </div>

          <div className="admin-surface p-5 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-amber-300">
              Import / Migrasi Arsip WordPress Lama
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Arsip Tutorial Linux &amp; Ubuntu ({blogStats.archiveCount}/5)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pertahankan trafik organik lama Anda dengan 5 artikel migrasi WordPress (Kazam layar
              hitam, Getting Over It Linux, Spotify Snap, Wireshark Ubuntu, &amp; 4 Cara Fix Error
              Update Ubuntu) di kategori <strong>Arsip &amp; Linux</strong>.
            </p>
            <button
              type="button"
              onClick={handleImportArchiveLinux}
              className="btn btn-ghost py-2 px-4 text-xs w-full justify-center whitespace-nowrap"
            >
              <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import / Pulihkan 5 Arsip Blog Lama</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION A2: SARAN TOPIK DARI BERITA TERBARU */}
      <div className="admin-surface p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
              Saran Topik dari Berita Terbaru
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-white">
              Terbitkan artikel yang sedang ramai dibicarakan
            </h3>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed max-w-2xl">
              Diambil dari RSS Google News (legal, tanpa API key) lalu difilter ketat di
              server: berita hanya ditampilkan bila benar-benar relevan dengan salah
              satu produk NymouseX. Berita tidak relevan otomatis dilewati.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadNewsSuggestions()}
            disabled={isLoadingNews}
            className="btn btn-ghost py-2 px-4 text-xs justify-center whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoadingNews ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isLoadingNews ? 'Memuat…' : 'Muat Ulang'} </span>
          </button>
        </div>

        {newsError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
          >
            {newsError}
          </div>
        )}

        {!newsError && newsSuggestions.length === 0 && !isLoadingNews && (
          <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-6 text-center">
            <div className="text-xs text-slate-400">
              Belum ada berita yang lolos filter relevansi ketat saat ini. Sistem tidak
              memaksa memasukkan berita yang tidak relevan — coba muat ulang nanti.
            </div>
          </div>
        )}

        {newsSuggestions.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {newsSuggestions.map((suggestion) => {
              const suggestionProduct = products.find(
                (p) => p.id === suggestion.matchedProductId
              );
              return (
                <article
                  key={suggestion.id}
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-cyan-300/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-cyan-200">
                          Relevansi {suggestion.score}
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-400">
                          {suggestion.source}
                        </span>
                      </div>
                      <h4 className="mt-2 text-sm font-bold text-white leading-snug">
                        {suggestion.title}
                      </h4>
                    </div>
                  </div>

                  {suggestion.summary && (
                    <p className="text-[11px] leading-relaxed text-slate-400 line-clamp-3">
                      {suggestion.summary}
                    </p>
                  )}

                  <div className="text-[11px] text-slate-400">
                    <span className="text-slate-500">Produk terkait: </span>
                    <span className="text-slate-200">
                      {suggestionProduct?.title ?? suggestion.matchedProductTitle}
                    </span>
                    <span className="text-slate-500"> · Keyword: </span>
                    <span className="text-amber-200/90">{suggestion.suggestedKeyword}</span>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleGenerateFromNews(suggestion)}
                      disabled={isGenerating}
                      className="btn btn-primary py-2 px-3.5 text-[11px] justify-center whitespace-nowrap disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Buat Artikel dari Berita Ini</span>
                    </button>
                    <a
                      href={suggestion.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost py-2 px-3 text-[11px] justify-center whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lihat Sumber</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {newsLoadedAt && (
          <div className="text-[11px] text-slate-500">
            Terakhir diperbarui pukul {newsLoadedAt} WIB · {newsSuggestions.length} berita
            lolos filter relevansi.
          </div>
        )}
      </div>

      {/* SECTION C: ARTICLE CATALOG & QUICK MANAGEMENT */}
      <div className="space-y-4">
        <div className="admin-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Cari judul artikel, slug URL, atau kata kunci SEO..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-white/[0.03] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter kategori blog"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | BlogCategory)}
              className="admin-compact-select text-xs"
            >
              <option value="All">Semua Kategori</option>
              {BLOG_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-violet-400/20 text-white border border-violet-400/45'
                    : 'text-slate-400 hover:text-white border border-white/10'
                }`}
              >
                {st === 'all' ? 'Semua' : st === 'published' ? 'Published' : 'Draft'}
              </button>
            ))}
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="admin-surface p-10 text-center space-y-3">
            <div className="text-sm font-bold text-white">
              Tidak ada artikel yang cocok dengan filter ini.
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
                setStatusFilter('all');
              }}
              className="btn btn-ghost text-xs"
            >
              Reset Filter Artikel
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredArticles.map((article) => {
              const linkedProd = products.find((p) => p.id === article.relatedProductId);
              return (
                <div
                  key={article.id}
                  className="admin-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-20 aspect-[16/10] shrink-0 rounded-lg overflow-hidden">
                      <ThemeAdaptiveMedia
                        darkImage={article.coverImage}
                        fallbackImage={article.coverImage}
                        alt={article.title}
                        variant="card"
                        className="h-full w-full"
                        fallbackContent={
                          <div className="blog-editorial-cover h-full w-full flex items-center justify-center text-[10px] font-mono text-cyan-300">
                            BLOG
                          </div>
                        }
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span className="text-cyan-300 font-mono">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.readTimeMinutes} mnt baca</span>
                        {linkedProd && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[200px]">
                              CTA: {linkedProd.title.split(/[–—]/)[0].trim()}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 text-sm sm:text-base font-bold text-white leading-snug">
                        {article.title}
                      </h3>
                      <div className="mt-1 text-[11px] font-mono text-slate-400 truncate">
                        /blog/{article.slug}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 tabular-nums">
                      <Eye className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>{article.views.toLocaleString('id-ID')}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(article.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                          article.status === 'published'
                            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300 admin-status-published'
                            : 'border-amber-400/40 bg-amber-500/10 text-amber-300 admin-status-draft'
                        }`}
                      >
                        {article.status === 'published' ? 'Published' : 'Draft'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditorForArticle(article)}
                        className="btn btn-primary py-1.5 px-3 text-xs whitespace-nowrap"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPreviewArticle(article)}
                        title="Lihat artikel live"
                        className="btn btn-ghost py-1.5 px-2.5 text-xs whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {confirmDeleteId === article.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(article.id)}
                          className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
                        >
                          Yakin Hapus?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(article.id)}
                          title="Hapus artikel"
                          className="btn btn-ghost py-1.5 px-2.5 text-xs text-rose-300 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
