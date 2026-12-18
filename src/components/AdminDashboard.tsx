import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCheck,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Inbox,
  LayoutGrid,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  MousePointerClick,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { BlogArticle } from '../data/blogTypes';
import {
  buildSeedManagedProducts,
  duplicateManagedProduct,
  validateBackupPayload,
} from '../data/productStore';
import {
  AdminBackupPayload,
  AdminSettings,
  CATEGORY_OPTIONS,
  ClickStatsMap,
  ContactMessage,
  formatRupiah,
  ManagedProduct,
  PageTemplateType,
  ProductStatus,
} from '../data/productTypes';
import { generateLandingPageContent } from '../services/generateLandingPageContent';
import { AdminBlogManager } from './AdminBlogManager';
import { AdminPageBuilder } from './AdminPageBuilder';
import { ThemeAdaptiveMedia } from './ThemeAdaptiveMedia';

interface AdminDashboardProps {
  username: string;
  theme: 'dark' | 'light';
  products: ManagedProduct[];
  articles: BlogArticle[];
  clickStats: ClickStatsMap;
  settings: AdminSettings;
  messages: ContactMessage[];
  onToggleTheme: (origin?: { x: number; y: number }) => void;
  onUpdateProducts: (products: ManagedProduct[]) => void;
  onUpdateArticles: (articles: BlogArticle[]) => void;
  onUpdateClickStats: (stats: ClickStatsMap) => void;
  onUpdateSettings: (settings: AdminSettings) => void;
  onUpdateMessages: (messages: ContactMessage[]) => void;
  onBackToSite: () => void;
  onPreviewProduct: (product: ManagedProduct) => void;
  onPreviewArticle: (article: BlogArticle) => void;
  onLogout: () => void;
}

type AdminTab = 'generate' | 'products' | 'blog' | 'messages' | 'backup';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  username,
  theme,
  products,
  articles,
  clickStats,
  settings,
  messages,
  onToggleTheme,
  onUpdateProducts,
  onUpdateArticles,
  onUpdateClickStats,
  onUpdateSettings,
  onUpdateMessages,
  onBackToSite,
  onPreviewProduct,
  onPreviewArticle,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('generate');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Auto-Generate Form State
  const [lynkUrl, setLynkUrl] = useState('');
  const [genTitle, setGenTitle] = useState('');
  const [genDesc, setGenDesc] = useState('');
  const [genPricePromo, setGenPricePromo] = useState('99000');
  const [genPriceOriginal, setGenPriceOriginal] = useState('299000');
  const [genCategory, setGenCategory] = useState<ManagedProduct['category']>('AI Blueprint');
  const [genImageUrl, setGenImageUrl] = useState('');
  const [genTemplate, setGenTemplate] = useState<PageTemplateType>('scalev');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Catalog Management Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Inbox Messages Filter State
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [messageSearch, setMessageSearch] = useState('');
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState<string | null>(null);

  // Settings & Backup State
  const [waInput, setWaInput] = useState(settings.whatsappNumber);
  const [storeUrlInput, setStoreUrlInput] = useState(settings.storeLynkUrl);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmResetCatalog, setConfirmResetCatalog] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const editingProduct = useMemo(
    () => products.find((p) => p.id === editingProductId) ?? null,
    [products, editingProductId]
  );

  const kpi = useMemo(() => {
    const publishedCount = products.filter((p) => p.status === 'published').length;
    let totalBuy = 0;
    let totalWa = 0;
    Object.values(clickStats).forEach((s) => {
      totalBuy += s.buyClicks || 0;
      totalWa += s.whatsappClicks || 0;
    });
    return {
      totalProducts: products.length,
      publishedCount,
      totalBuy,
      totalWa,
    };
  }, [products, clickStats]);

  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => m.status === 'unread').length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = messageSearch.trim().toLowerCase();
    return messages.filter((m) => {
      const matchStatus = messageFilter === 'all' || m.status === messageFilter;
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.contact.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [messages, messageFilter, messageSearch]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.checkoutUrl.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [products, searchQuery, statusFilter]);

  const handleGenerateLandingPage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isGenerating) return;

    if (!lynkUrl.trim()) {
      setGenError('Masukkan link produk Lynk.id terlebih dahulu.');
      return;
    }
    if (genTitle.trim().length < 3) {
      setGenError('Masukkan judul produk minimal 3 karakter.');
      return;
    }
    if (genDesc.trim().length < 10) {
      setGenError('Masukkan deskripsi singkat produk (minimal 10 karakter) agar hasil maksimal.');
      return;
    }

    setGenError(null);
    setIsGenerating(true);

    try {
      const result = await generateLandingPageContent({
        lynkUrl: lynkUrl.trim(),
        title: genTitle.trim(),
        shortDescription: genDesc.trim(),
        pricePromo: Number(genPricePromo) || 99000,
        priceOriginal: Number(genPriceOriginal) || 299000,
        category: genCategory,
        imageUrl: genImageUrl.trim() || undefined,
        template: genTemplate,
      });

      const updatedList = [result.product, ...products];
      onUpdateProducts(updatedList);

      // Reset form inputs cleanly
      setLynkUrl('');
      setGenTitle('');
      setGenDesc('');
      setGenImageUrl('');

      // Immediately route to Page Builder so user can review/edit blocks right away
      setEditingProductId(result.product.id);
      showToast('Halaman format Scalev berhasil dibuat! Silakan review atau edit bloknya.');
    } catch {
      setGenError('Terjadi kendala saat menyusun halaman. Silakan coba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEditedProduct = (updated: ManagedProduct) => {
    onUpdateProducts(products.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleToggleProductStatus = (id: string) => {
    onUpdateProducts(
      products.map((p) =>
        p.id === id
          ? {
              ...p,
              status: p.status === 'published' ? 'draft' : 'published',
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
  };

  const handleDuplicate = (source: ManagedProduct) => {
    const copy = duplicateManagedProduct(source);
    onUpdateProducts([copy, ...products]);
    showToast(`Produk "${source.title}" berhasil diduplikat sebagai Draft.`);
  };

  const handleDelete = (id: string) => {
    onUpdateProducts(products.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    showToast('Produk dihapus dari daftar lokal.');
  };

  const handleExportBackup = () => {
    const payload: AdminBackupPayload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      products,
      clickStats,
      settings,
      messages,
      articles,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `nymousex-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(
      `File backup JSON berhasil diunduh (${products.length} produk & ${articles.length} artikel blog).`
    );
  };

  const handleImportBackup = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validated = validateBackupPayload(parsed);
        if (!validated) {
          showToast('Format file backup JSON tidak valid.');
          return;
        }
        onUpdateProducts(validated.products);
        onUpdateClickStats(validated.clickStats);
        onUpdateSettings(validated.settings);
        if (Array.isArray(validated.messages)) {
          onUpdateMessages(validated.messages);
        }
        if (Array.isArray(validated.articles)) {
          onUpdateArticles(validated.articles);
        }
        setWaInput(validated.settings.whatsappNumber);
        setStoreUrlInput(validated.settings.storeLynkUrl);
        const blogCountNote = Array.isArray(validated.articles)
          ? ` & ${validated.articles.length} artikel blog`
          : '';
        showToast(
          `Backup berhasil di-restore (${validated.products.length} produk${blogCountNote}).`
        );
      } catch {
        showToast('Gagal membaca file JSON. Pastikan file backup tidak rusak.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="admin-portal-enter min-h-screen pb-14">
      {/* Top SaaS Admin Bar */}
      <header className="admin-topbar sticky top-0 z-50">
        <div className="wrap max-w-[1320px] h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="brand-mark shrink-0">N</span>
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-slate-400 truncate">
                NymouseX Admin / {editingProduct ? 'Page Builder' : 'Dashboard'}
              </div>
              <div className="text-sm font-bold text-white truncate">
                Halo, {username}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onToggleTheme({
                  x: rect.left + rect.width / 2,
                  y: rect.top + rect.height / 2,
                });
              }}
              className={`theme-toggle-btn ${theme === 'light' ? 'is-day' : 'is-night'}`}
              aria-label={theme === 'dark' ? 'Aktifkan Tema Siang' : 'Aktifkan Tema Malam'}
              title={theme === 'dark' ? 'Tema Siang' : 'Tema Malam'}
            >
              {theme === 'light' ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="btn btn-ghost py-2 px-3.5 text-xs whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Lihat Website</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="btn btn-ghost py-2 px-3.5 text-xs text-rose-300 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="wrap max-w-[1320px] pt-6 space-y-6">
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="admin-surface px-4 py-3 text-xs sm:text-sm text-cyan-300 border-cyan-400/40 flex items-center justify-between gap-3"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* If editing a specific product, render the full Scalev Split Page Builder */}
        {editingProduct ? (
          <AdminPageBuilder
            product={editingProduct}
            whatsappNumber={settings.whatsappNumber}
            onSaveProduct={handleSaveEditedProduct}
            onBack={() => setEditingProductId(null)}
            onPreviewInStorefront={onPreviewProduct}
          />
        ) : (
          <>
            {/* 4-Column Compact KPI Strip (Tabular Numerals) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="admin-surface p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Total Produk
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {kpi.totalProducts}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                  {kpi.publishedCount} tayang · {kpi.totalProducts - kpi.publishedCount} draft
                </div>
              </div>

              <div className="admin-surface p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Produk Published
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-cyan-300 tabular-nums">
                  {kpi.publishedCount}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  Aktif di etalase publik
                </div>
              </div>

              <div className="admin-surface p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Klik Tombol Beli
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {kpi.totalBuy}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  Menuju checkout Lynk.id
                </div>
              </div>

              <div className="admin-surface p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Klik WhatsApp
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {kpi.totalWa}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  Tanya langsung ke admin
                </div>
              </div>
            </div>

            {/* Clean Segmented Tab Switcher */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('generate')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'generate'
                    ? 'bg-violet-400/20 text-white border border-violet-400/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Auto-Generate Lynk.id</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'products'
                    ? 'bg-violet-400/20 text-white border border-violet-400/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span>Kelola Produk &amp; Analitik ({products.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('blog')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'blog'
                    ? 'bg-violet-400/20 text-white border border-violet-400/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Kelola Blog (SEO &amp; AI) ({articles.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'messages'
                    ? 'bg-violet-400/20 text-white border border-violet-400/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Inbox className="h-4 w-4" aria-hidden="true" />
                <span>
                  Pesan Masuk ({messages.length}
                  {unreadMessagesCount > 0 ? ` · ${unreadMessagesCount} baru` : ''})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('backup')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'backup'
                    ? 'bg-violet-400/20 text-white border border-violet-400/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                <span>Backup JSON &amp; Pengaturan</span>
              </button>
            </div>

            {/* TAB 1: AUTO-GENERATE LANDING PAGE (FORMAT SCALEV) */}
            {activeTab === 'generate' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 admin-surface p-6">
                  <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                    Tambah Produk Cepat · Bebas Error Scraping
                  </div>
                  <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                    Auto-Generate Landing Page (Format Scalev)
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Masukkan link produk Lynk.id, judul, dan deskripsi singkat. Sistem otomatis
                    merakit seluruh kerangka halaman jualan (Hero, Pain Points, Solusi, Bonus Nilai
                    Coret, Testimoni, &amp; Box Harga) lalu langsung membuka Page Builder.
                  </p>

                  <form onSubmit={handleGenerateLandingPage} className="mt-6 space-y-4" noValidate>
                    <div className="field m-0">
                      <label htmlFor="gen-lynk-url">1. Link Produk (Lynk.id) *</label>
                      <input
                        id="gen-lynk-url"
                        type="url"
                        placeholder="https://lynk.id/nymousex/kode-produk"
                        value={lynkUrl}
                        onChange={(e) => setLynkUrl(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field m-0">
                      <label htmlFor="gen-title">2. Judul Produk *</label>
                      <input
                        id="gen-title"
                        type="text"
                        placeholder="Contoh: Prompt Kit Konten Reels Viral 30 Hari"
                        value={genTitle}
                        onChange={(e) => setGenTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field m-0">
                      <label htmlFor="gen-desc">3. Deskripsi Singkat Produk *</label>
                      <textarea
                        id="gen-desc"
                        rows={3}
                        placeholder="Jelaskan singkat apa isi produknya, untuk siapa, dan hasil utama yang didapat pembeli..."
                        value={genDesc}
                        onChange={(e) => setGenDesc(e.target.value)}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="field m-0">
                        <label htmlFor="gen-price-promo">Harga Promo (Rp · Opsional)</label>
                        <input
                          id="gen-price-promo"
                          type="number"
                          placeholder="99000"
                          value={genPricePromo}
                          onChange={(e) => setGenPricePromo(e.target.value)}
                        />
                      </div>
                      <div className="field m-0">
                        <label htmlFor="gen-price-orig">Harga Coret / Normal (Rp · Opsional)</label>
                        <input
                          id="gen-price-orig"
                          type="number"
                          placeholder="299000"
                          value={genPriceOriginal}
                          onChange={(e) => setGenPriceOriginal(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="field m-0">
                        <label htmlFor="gen-category">Kategori Produk</label>
                        <select
                          id="gen-category"
                          value={genCategory}
                          onChange={(e) =>
                            setGenCategory(e.target.value as ManagedProduct['category'])
                          }
                        >
                          {CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field m-0">
                        <label htmlFor="gen-template">Format Template Awal</label>
                        <select
                          id="gen-template"
                          value={genTemplate}
                          onChange={(e) => setGenTemplate(e.target.value as PageTemplateType)}
                        >
                          <option value="scalev">Landing Page Jualan (Scalev)</option>
                          <option value="blog">Artikel / Blog Ringkas</option>
                        </select>
                      </div>
                    </div>

                    <div className="field m-0">
                      <label htmlFor="gen-img-url">URL Gambar Mockup (Opsional)</label>
                      <input
                        id="gen-img-url"
                        type="text"
                        placeholder="https://... (bisa juga diunggah di Page Builder setelah generate)"
                        value={genImageUrl}
                        onChange={(e) => setGenImageUrl(e.target.value)}
                      />
                    </div>

                    {genError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
                      >
                        {genError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="btn btn-primary w-full justify-center py-3.5 text-sm"
                    >
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isGenerating
                          ? 'Menyusun Struktur Halaman...'
                          : 'Generate Halaman (Format Scalev)'}
                      </span>
                    </button>
                  </form>
                </div>

                {/* Right Helpful Guide & Quick Edit Recent Products */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="admin-surface p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white">
                      Struktur Otomatis yang Akan Dibuat
                    </h3>
                    <ol className="space-y-2 text-xs text-slate-300 m-0 pl-4 leading-relaxed">
                      <li>Hero Section lengkap dengan Headline, Mockup, dan 4 Pain Points.</li>
                      <li>Daftar Masalah &amp; Emosi yang relevan dengan topik produk Anda.</li>
                      <li>Tombol CTA Merah Kontras (“AKU MAU SOLUSINYA”) scroll ke harga.</li>
                      <li>Daftar Solusi &amp; Benefit dengan ikon centang hijau.</li>
                      <li>2–3 Kartu Bonus Eksklusif lengkap dengan estimasi nilai coret.</li>
                      <li>Template Testimoni / Bukti Sosial &amp; ringkasan total nilai.</li>
                      <li>Box Harga Promo akhir yang otomatis terhubung ke link Lynk.id &amp; WhatsApp.</li>
                    </ol>
                  </div>

                  <div className="admin-surface p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">Edit Cepat Produk Aktif</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('products')}
                        className="text-xs text-cyan-300 hover:underline cursor-pointer"
                      >
                        Lihat semua
                      </button>
                    </div>
                    <div className="space-y-2">
                      {products.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-2.5"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              {formatRupiah(item.pricePromo)} · {item.status}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEditingProductId(item.id)}
                            className="btn btn-ghost py-1.5 px-3 text-xs shrink-0 whitespace-nowrap"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MANAGE PRODUCTS & CLICK ANALYTICS */}
            {activeTab === 'products' && (
              <div className="space-y-4">
                <div className="admin-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      placeholder="Cari judul produk, kategori, atau link Lynk.id..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-white/[0.03] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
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

                {filteredProducts.length === 0 ? (
                  <div className="admin-surface p-10 text-center space-y-3">
                    <div className="text-sm font-bold text-white">
                      Belum ada produk yang cocok dengan filter ini.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('all');
                      }}
                      className="btn btn-ghost text-xs"
                    >
                      Reset Filter
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredProducts.map((item) => {
                      const stat = clickStats[item.id] ?? {
                        buyClicks: 0,
                        whatsappClicks: 0,
                        detailViews: 0,
                      };
                      return (
                        <div
                          key={item.id}
                          className="admin-surface p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            <div className="w-20 aspect-[4/3] shrink-0 rounded-lg overflow-hidden">
                              <ThemeAdaptiveMedia
                                darkImage={item.darkImage}
                                lightImage={item.lightImage}
                                fallbackImage={item.imageUrl}
                                alt={item.title}
                                variant="card"
                                className="h-full w-full"
                                fallbackContent={
                                  <div className="h-full w-full bg-white/[0.04] flex items-center justify-center text-[10px] font-mono text-slate-400">
                                    NX
                                  </div>
                                }
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                                <span className="text-cyan-300 font-mono">{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums font-semibold text-white">
                                  {formatRupiah(item.pricePromo)}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {item.pageTemplate === 'scalev' ? 'Scalev' : 'Blog'} ({item.blocks.length} blok)
                                </span>
                              </div>
                              <h3 className="mt-1 text-sm sm:text-base font-bold text-white leading-snug">
                                {item.title}
                              </h3>
                              <a
                                href={item.checkoutUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-300 truncate max-w-full"
                              >
                                <span className="truncate">{item.checkoutUrl}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                              </a>
                            </div>
                          </div>

                          {/* Click Analytics & Actions */}
                          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/10">
                            <div className="flex items-center gap-4 text-xs tabular-nums">
                              <div className="flex items-center gap-1.5 text-slate-300" title="Klik tombol Beli / Lynk.id">
                                <MousePointerClick className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                                <span>{stat.buyClicks} Beli</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-300" title="Klik tombol WhatsApp">
                                <MessageCircle className="h-3.5 w-3.5 scalev-check-icon" aria-hidden="true" />
                                <span>{stat.whatsappClicks} WA</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-400" title="Kunjungan halaman detail">
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{stat.detailViews}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleProductStatus(item.id)}
                                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                                  item.status === 'published'
                                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300 admin-status-published'
                                    : 'border-amber-400/40 bg-amber-500/10 text-amber-300 admin-status-draft'
                                }`}
                              >
                                {item.status === 'published' ? 'Published' : 'Draft'}
                              </button>

                              <button
                                type="button"
                                onClick={() => setEditingProductId(item.id)}
                                className="btn btn-primary py-1.5 px-3 text-xs whitespace-nowrap"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Edit Halaman</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDuplicate(item)}
                                title="Duplikat produk"
                                className="btn btn-ghost py-1.5 px-2.5 text-xs whitespace-nowrap"
                              >
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>

                              <button
                                type="button"
                                onClick={() => onPreviewProduct(item)}
                                title="Lihat halaman live"
                                className="btn btn-ghost py-1.5 px-2.5 text-xs whitespace-nowrap"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>

                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
                                >
                                  Yakin Hapus?
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  title="Hapus produk"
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
            )}

            {/* TAB 2.5: KELOLA BLOG (SEO & AI GENERATOR) */}
            {activeTab === 'blog' && (
              <AdminBlogManager
                articles={articles}
                products={products}
                onUpdateArticles={onUpdateArticles}
                onPreviewArticle={onPreviewArticle}
                onToast={showToast}
              />
            )}

            {/* TAB 3: PESAN MASUK (KIRIMAN BRIEF / TANYA DARI PENGUNJUNG) */}
            {activeTab === 'messages' && (
              <div className="space-y-4">
                <div className="admin-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      placeholder="Cari nama pengirim, kontak, atau isi pesan..."
                      value={messageSearch}
                      onChange={(e) => setMessageSearch(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-white/[0.03] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['all', 'unread', 'read'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setMessageFilter(st)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          messageFilter === st
                            ? 'bg-violet-400/20 text-white border border-violet-400/45'
                            : 'text-slate-400 hover:text-white border border-white/10'
                        }`}
                      >
                        {st === 'all'
                          ? `Semua (${messages.length})`
                          : st === 'unread'
                            ? `Belum Dibaca (${unreadMessagesCount})`
                            : 'Sudah Dibaca'}
                      </button>
                    ))}

                    {unreadMessagesCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateMessages(
                            messages.map((m) => ({ ...m, status: 'read' }))
                          );
                          showToast('Semua pesan ditandai sudah dibaca.');
                        }}
                        className="btn btn-ghost py-1.5 px-3 text-xs whitespace-nowrap"
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tandai Semua Dibaca</span>
                      </button>
                    )}
                  </div>
                </div>

                {filteredMessages.length === 0 ? (
                  <div className="admin-surface p-10 text-center space-y-2">
                    <Inbox className="h-8 w-8 mx-auto text-slate-400" aria-hidden="true" />
                    <div className="text-sm font-bold text-white">
                      {messages.length === 0
                        ? 'Belum ada pesan atau brief masuk'
                        : 'Tidak ada pesan yang cocok dengan filter ini'}
                    </div>
                    <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                      Setiap kiriman dari tombol “Kirim Brief / Tanya” di footer maupun halaman
                      detail produk akan otomatis tersimpan di sini agar mudah Anda baca dan balas.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredMessages.map((msg) => {
                      const isEmailContact = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                        msg.contact.trim()
                      );
                      const phoneDigits = msg.contact.replace(/[^0-9]/g, '');
                      const waPhone = phoneDigits.startsWith('0')
                        ? `62${phoneDigits.slice(1)}`
                        : phoneDigits;
                      const formattedTime = new Date(msg.createdAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      });

                      return (
                        <div
                          key={msg.id}
                          className={`admin-surface p-4 sm:p-5 space-y-3 ${
                            msg.status === 'unread' ? 'border-cyan-400/45' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm sm:text-base font-bold text-white">
                                  {msg.name}
                                </span>
                                <span className="text-xs font-mono text-cyan-300">
                                  {msg.contact}
                                </span>
                                {msg.status === 'unread' && (
                                  <span className="text-[11px] font-semibold text-amber-300">
                                    · Baru
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[11px] font-mono text-slate-400 tabular-nums">
                                {formattedTime}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {isEmailContact ? (
                                <a
                                  href={`mailto:${msg.contact.trim()}?subject=${encodeURIComponent(
                                    'Balasan dari NymouseX Studio'
                                  )}`}
                                  className="btn btn-primary py-1.5 px-3 text-xs whitespace-nowrap"
                                >
                                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Balas Email</span>
                                </a>
                              ) : phoneDigits.length >= 8 ? (
                                <a
                                  href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                                    `Halo ${msg.name}, terima kasih sudah menghubungi NymouseX!`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="scalev-wa-cta inline-flex items-center gap-1.5 rounded-lg py-1.5 px-3 text-xs font-bold whitespace-nowrap"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Balas WhatsApp</span>
                                </a>
                              ) : null}

                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateMessages(
                                    messages.map((m) =>
                                      m.id === msg.id
                                        ? {
                                            ...m,
                                            status: m.status === 'unread' ? 'read' : 'unread',
                                          }
                                        : m
                                    )
                                  )
                                }
                                className="btn btn-ghost py-1.5 px-3 text-xs whitespace-nowrap"
                              >
                                {msg.status === 'unread' ? 'Tandai Dibaca' : 'Belum Dibaca'}
                              </button>

                              {confirmDeleteMsgId === msg.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateMessages(
                                      messages.filter((m) => m.id !== msg.id)
                                    );
                                    setConfirmDeleteMsgId(null);
                                    showToast('Pesan dihapus dari kotak masuk.');
                                  }}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
                                >
                                  Yakin Hapus?
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMsgId(msg.id)}
                                  aria-label="Hapus pesan"
                                  className="btn btn-ghost py-1.5 px-2.5 text-xs text-rose-300 whitespace-nowrap"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line m-0 pt-2 border-t border-white/10">
                            {msg.message}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: SETTINGS & JSON BACKUP */}
            {activeTab === 'backup' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Studio WhatsApp & Store Settings */}
                <div className="admin-surface p-6 space-y-4">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                      Konfigurasi Checkout &amp; Kontak
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-white">
                      Pengaturan WhatsApp &amp; Toko Lynk.id
                    </h3>
                  </div>

                  <div className="field m-0">
                    <label htmlFor="set-wa">Nomor WhatsApp Admin (Format 628...)</label>
                    <input
                      id="set-wa"
                      type="text"
                      placeholder="6285156000000"
                      value={waInput}
                      onChange={(e) => setWaInput(e.target.value)}
                    />
                  </div>

                  <div className="field m-0">
                    <label htmlFor="set-store">URL Toko Utama Lynk.id</label>
                    <input
                      id="set-store"
                      type="url"
                      placeholder="https://lynk.id/nymousex"
                      value={storeUrlInput}
                      onChange={(e) => setStoreUrlInput(e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        whatsappNumber: waInput.trim() || settings.whatsappNumber,
                        storeLynkUrl: storeUrlInput.trim() || settings.storeLynkUrl,
                      });
                      showToast('Pengaturan WhatsApp & Toko berhasil disimpan.');
                    }}
                    className="btn btn-primary py-2.5 px-5 text-xs"
                  >
                    Simpan Pengaturan
                  </button>
                </div>

                {/* Export / Import JSON Backup */}
                <div className="admin-surface p-6 space-y-4">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-amber-300">
                      Penyimpanan Lokal (Tanpa Database)
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-white">
                      Export &amp; Import Backup JSON
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                      Semua produk, susunan blok Scalev, artikel blog SEO, pesan masuk, dan
                      statistik klik tersimpan di browser ini. Ekspor ke file JSON secara berkala
                      agar bisa dipulihkan kapan saja atau dipindahkan ke perangkat lain.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="btn btn-primary py-2.5 px-4 text-xs whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Export JSON Backup</span>
                    </button>

                    <label className="btn btn-ghost py-2.5 px-4 text-xs whitespace-nowrap cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Import JSON Backup</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={(e) => handleImportBackup(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateClickStats({});
                        showToast('Statistik klik berhasil direset ke 0.');
                      }}
                      className="btn btn-ghost py-2 px-3.5 text-xs whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Counter Klik</span>
                    </button>

                    {confirmResetCatalog ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateProducts(buildSeedManagedProducts());
                          setConfirmResetCatalog(false);
                          showToast('Katalog dikembalikan ke data bawaan NymouseX.');
                        }}
                        className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                      >
                        Konfirmasi Reset Katalog
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmResetCatalog(true)}
                        className="btn btn-ghost py-2 px-3.5 text-xs text-rose-300 whitespace-nowrap"
                      >
                        Reset ke Data Bawaan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
