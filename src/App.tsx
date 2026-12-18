/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BlogArticleView } from './components/BlogArticleView';
import { BlogHomeSection } from './components/BlogHomeSection';
import { BlogListView } from './components/BlogListView';
import { BlueprintSpotlightSection } from './components/BlueprintSpotlightSection';
import { LynkCheckoutModal } from './components/LynkCheckoutModal';
import { MarketplaceSection } from './components/MarketplaceSection';
import { Navbar } from './components/Navbar';
import { OrbitalStage } from './components/OrbitalStage';
import { ProductDetailView } from './components/ProductDetailView';
import { ReviewsSection } from './components/ReviewsSection';
import { loadBlogArticles, saveBlogArticles } from './data/blogStore';
import {
  CanonicalBlogArticle,
  CanonicalBlogManifestItem,
  canonicalToBlogArticle,
} from './data/blogCanonical';
import { BlogArticle } from './data/blogTypes';
import { getCheckoutConfig, ProductCheckoutConfig } from './data/checkoutConfig';
import { DigitalProduct } from './data/marketplaceData';
import {
  loadAdminSettings,
  loadClickStats,
  loadContactMessages,
  loadManagedProducts,
  saveAdminSettings,
  saveClickStats,
  saveContactMessages,
  saveManagedProducts,
  STORAGE_KEYS,
} from './data/productStore';
import {
  AdminSettings,
  ClickStatsMap,
  ContactMessage,
  createBlockId,
  ManagedProduct,
} from './data/productTypes';
import {
  handleCardPointerMove,
  handleMagneticPointerLeave,
  handleMagneticPointerMove,
  useScrollReveal,
} from './utils/interactiveMotion';

function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  handleCardPointerMove(e, { disableTilt: true });
}

const THEME_TRANSITION_MS = 780;

// Admin Portal hanya dipakai pemilik situs, jadi dimuat terpisah agar bundle
// untuk pengunjung publik tetap ringan. Tampilan & perilakunya 100% sama.
const AdminDashboard = React.lazy(() =>
  import('./components/AdminDashboard').then((module) => ({ default: module.AdminDashboard }))
);
const AdminLoginView = React.lazy(() =>
  import('./components/AdminLoginView').then((module) => ({ default: module.AdminLoginView }))
);

function AdminPortalFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07070d] px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="brand-mark">N</span>
        <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
          NyamouseX Admin Portal
        </div>
        <div className="text-[11px] font-mono text-slate-400">Memuat dashboard…</div>
      </div>
    </div>
  );
}

interface AdminAuthState {
  loggedIn: boolean;
  username: string;
}

/**
 * Status login admin ditentukan oleh SESI SERVER (cookie HttpOnly),
 * bukan oleh localStorage. Token sesi hanya hidup di cookie server
 * sehingga kredensial tidak pernah tersimpan di browser.
 */
const EMPTY_ADMIN_AUTH: AdminAuthState = { loggedIn: false, username: '' };

async function fetchAdminSession(): Promise<AdminAuthState> {
  try {
    const response = await fetch('/api/admin/session', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return EMPTY_ADMIN_AUTH;
    const payload = (await response.json()) as {
      ok?: boolean;
      loggedIn?: boolean;
      username?: string;
    };
    if (payload.ok && payload.loggedIn && typeof payload.username === 'string') {
      return { loggedIn: true, username: payload.username };
    }
    return EMPTY_ADMIN_AUTH;
  } catch {
    return EMPTY_ADMIN_AUTH;
  }
}

async function revokeAdminSession(): Promise<void> {
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
  } catch {
    // Abaikan — status lokal tetap di-reset.
  }
}

type BlogRoute =
  | { mode: 'none' }
  | { mode: 'list' }
  | { mode: 'article'; slug: string };

function parseBlogRouteFromPath(pathname: string): BlogRoute {
  const clean = pathname.replace(/\/+$/, '');
  if (clean === '/blog') {
    return { mode: 'list' };
  }
  if (clean.startsWith('/blog/')) {
    const slug = decodeURIComponent(clean.slice('/blog/'.length)).trim();
    if (slug) return { mode: 'article', slug };
    return { mode: 'list' };
  }
  return { mode: 'none' };
}

/** Query param `?produk=<id>` — membuat halaman detail produk bisa di-index. */
function readProductIdFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = new URLSearchParams(window.location.search).get('produk');
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

function pushBrowserPath(path: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== path) {
      window.history.pushState({}, '', path);
    }
  } catch {
    // Ignore history API restrictions inside sandboxed iframes
  }
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('nymousex-theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });
  const [activeSection, setActiveSection] = useState<string>('home');

  // Dynamic Managed Products, Blog Articles, Click Analytics, Contact Inbox & Admin Settings (localStorage persisted)
  const [products, setProducts] = useState<ManagedProduct[]>(() => loadManagedProducts());
  const [articles, setArticles] = useState<BlogArticle[]>(() => loadBlogArticles());
  // Artikel kanonik dari server (file markdown di content/blog/) — sumber
  // kebenaran untuk URL /blog/<slug>, sitemap.xml, dan SSR.
  const [canonicalManifest, setCanonicalManifest] = useState<CanonicalBlogManifestItem[]>([]);
  const [canonicalFull, setCanonicalFull] = useState<Record<string, CanonicalBlogArticle>>({});
  const [clickStats, setClickStats] = useState<ClickStatsMap>(() => loadClickStats());
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => loadAdminSettings());
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    loadContactMessages()
  );

  // Navigation Mode: Storefront vs Blog vs Admin Portal (Login / Dashboard)
  const [adminMode, setAdminMode] = useState(false);
  const [adminAuth, setAdminAuth] = useState<AdminAuthState>(EMPTY_ADMIN_AUTH);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() =>
    readProductIdFromLocation()
  );
  const [blogRoute, setBlogRoute] = useState<BlogRoute>(() =>
    typeof window !== 'undefined'
      ? parseBlogRouteFromPath(window.location.pathname)
      : { mode: 'none' }
  );

  const defaultSeoRef = useRef<{ title: string; description: string }>({
    title:
      typeof document !== 'undefined'
        ? document.title
        : 'NymouseX — Digital Studio & Produk Digital',
    description:
      typeof document !== 'undefined'
        ? document.querySelector('meta[name="description"]')?.getAttribute('content') || ''
        : '',
  });

  const [checkoutModalConfig, setCheckoutModalConfig] = useState<ProductCheckoutConfig | null>(
    null
  );
  const [contactOpen, setContactOpen] = useState(false);
  const [briefForm, setBriefForm] = useState({
    name: '',
    contact: '',
    message: '',
  });
  const [briefError, setBriefError] = useState<string | null>(null);
  const [isSubmittingBrief, setIsSubmittingBrief] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [waveEffect, setWaveEffect] = useState<{
    id: number;
    x: number;
    y: number;
    radius: number;
    toTheme: 'dark' | 'light';
  } | null>(null);
  const waveTimerRef = useRef<number | null>(null);

  const selectedProduct = useMemo(
    () => (selectedProductId ? products.find((p) => p.id === selectedProductId) ?? null : null),
    [products, selectedProductId]
  );

  /**
   * Gabungan artikel:
   *  - artikel kanonik (file markdown, dari server) = sumber kebenaran,
   *  - artikel localStorage = override admin (draft & hasil generate lokal).
   * LocalStorage menang bila slug sama, agar hasil edit admin tidak hilang.
   */
  const mergedArticles = useMemo<BlogArticle[]>(() => {
    const map = new Map<string, BlogArticle>();

    for (const item of canonicalManifest) {
      const full = canonicalFull[item.slug];
      map.set(
        item.slug,
        canonicalToBlogArticle({
          ...item,
          contentMarkdown: full?.contentMarkdown ?? '',
        })
      );
    }

    for (const local of articles) {
      if (local.status === 'draft') continue;
      map.set(local.slug, local);
    }

    return Array.from(map.values()).sort((a, b) => {
      const aTime = Date.parse(a.publishedAt) || 0;
      const bTime = Date.parse(b.publishedAt) || 0;
      return bTime - aTime;
    });
  }, [canonicalManifest, canonicalFull, articles]);

  const activeBlogArticle = useMemo(() => {
    if (blogRoute.mode !== 'article') return null;
    return mergedArticles.find((a) => a.slug === blogRoute.slug) ?? null;
  }, [mergedArticles, blogRoute]);

  useScrollReveal([selectedProduct?.id ?? 'home', blogRoute.mode, adminMode]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('nymousex-theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    saveManagedProducts(products);
  }, [products]);

  useEffect(() => {
    saveBlogArticles(articles);
  }, [articles]);

  useEffect(() => {
    saveClickStats(clickStats);
  }, [clickStats]);

  useEffect(() => {
    saveAdminSettings(adminSettings);
  }, [adminSettings]);

  useEffect(() => {
    saveContactMessages(contactMessages);
  }, [contactMessages]);

  // Browser Back/Forward sync for /blog and /blog/:slug
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseBlogRouteFromPath(window.location.pathname);
      setBlogRoute(parsed);
      setSelectedProductId(readProductIdFromLocation());
      if (parsed.mode !== 'none') {
        setSelectedProductId(null);
        setAdminMode(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic SEO document.title and <meta name="description"> sync
  useEffect(() => {
    const metaDescEl = document.querySelector('meta[name="description"]');
    if (!adminMode && !selectedProduct && activeBlogArticle) {
      document.title = activeBlogArticle.metaTitle || `${activeBlogArticle.title} | NymouseX`;
      if (metaDescEl) {
        metaDescEl.setAttribute(
          'content',
          activeBlogArticle.metaDescription || activeBlogArticle.excerpt
        );
      }
      return;
    }

    if (!adminMode && !selectedProduct && blogRoute.mode === 'list') {
      document.title = 'Blog & Tutorial AI, Produk Digital & Linux | NymouseX';
      if (metaDescEl) {
        metaDescEl.setAttribute(
          'content',
          'Kumpulan artikel panduan membangun produk digital dengan AI, baca data Meta Ads, serta arsip tutorial Linux & Ubuntu di NymouseX.'
        );
      }
      return;
    }

    document.title = defaultSeoRef.current.title;
    if (metaDescEl && defaultSeoRef.current.description) {
      metaDescEl.setAttribute('content', defaultSeoRef.current.description);
    }
  }, [adminMode, selectedProduct, activeBlogArticle, blogRoute.mode]);

  useEffect(() => {
    let cancelled = false;
    // Restore sesi admin dari cookie HttpOnly milik server.
    fetchAdminSession().then((session) => {
      if (!cancelled) setAdminAuth(session);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      if (adminAuth.loggedIn) {
        window.localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(adminAuth));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      }
    } catch {
      // Ignore storage failures
    }
  }, [adminAuth]);

  useEffect(() => {
    let cancelled = false;
    // Muat manifest artikel kanonik (berbasis file di server).
    fetch('/data/blog-index.json', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as {
          ok?: boolean;
          articles?: CanonicalBlogManifestItem[];
        };
      })
      .then((payload) => {
        if (cancelled || !payload || !Array.isArray(payload.articles)) return;
        setCanonicalManifest(payload.articles);
      })
      .catch(() => {
        // Offline / server belum siap — SPA tetap memakai artikel local.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Muat isi lengkap artikel kanonik yang sedang dibuka (lazy-load).
  useEffect(() => {
    if (blogRoute.mode !== 'article') return;
    const slug = blogRoute.slug;
    if (canonicalFull[slug]) return;
    if (articles.some((a) => a.slug === slug)) return;

    let cancelled = false;
    fetch(`/data/blog/${encodeURIComponent(slug)}.json`, {
      headers: { Accept: 'application/json' },
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as { ok?: boolean; article?: CanonicalBlogArticle };
      })
      .then((payload) => {
        if (cancelled || !payload?.article) return;
        setCanonicalFull((prev) => ({ ...prev, [slug]: payload.article as CanonicalBlogArticle }));
      })
      .catch(() => {
        // Abaikan — artikel tetap tampil dari metadata ringkas.
      });

    return () => {
      cancelled = true;
    };
  }, [blogRoute, canonicalFull, articles]);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current) {
        window.clearTimeout(waveTimerRef.current);
      }
    };
  }, []);

  const incrementClickMetric = (
    productId: string,
    metric: 'buyClicks' | 'detailViews'
  ) => {
    setClickStats((prev) => {
      const current = prev[productId] ?? {
        buyClicks: 0,
        detailViews: 0,
      };
      return {
        ...prev,
        [productId]: {
          ...current,
          [metric]: current[metric] + 1,
          lastClickedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleToggleTheme = (origin?: { x: number; y: number }) => {
    const nextTheme: 'dark' | 'light' = theme === 'dark' ? 'light' : 'dark';
    const x = origin?.x ?? 42;
    const y = origin?.y ?? 38;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      setWaveEffect({
        id: Date.now(),
        x,
        y,
        radius: endRadius,
        toTheme: nextTheme,
      });
      if (waveTimerRef.current) {
        window.clearTimeout(waveTimerRef.current);
      }
      waveTimerRef.current = window.setTimeout(() => {
        setWaveEffect(null);
      }, THEME_TRANSITION_MS + 90);
    }

    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    // Saat tema berganti, layer backdrop-filter sementara dimatikan supaya GPU
    // tidak menghitung ulang blur pada tiap frame. Efek 3D di hero tetap 60fps.
    document.documentElement.classList.add('theme-transitioning');

    if (!prefersReducedMotion && typeof doc.startViewTransition === 'function') {
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          document.documentElement.dataset.theme = nextTheme;
          setTheme(nextTheme);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: THEME_TRANSITION_MS,
              easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Safe fallback if transition skips
        })
        .finally(() => {
          window.setTimeout(() => {
            document.documentElement.classList.remove('theme-transitioning');
          }, 120);
        });
    } else {
      document.documentElement.classList.add('theme-smooth-fallback');
      document.documentElement.dataset.theme = nextTheme;
      setTheme(nextTheme);
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-smooth-fallback');
        document.documentElement.classList.remove('theme-transitioning');
      }, THEME_TRANSITION_MS);
    }
  };

  // Active Navigation Section Observer
  useEffect(() => {
    if (adminMode) return;
    if (selectedProduct) {
      setActiveSection('products');
      return;
    }
    if (blogRoute.mode !== 'none') {
      setActiveSection('blog');
      return;
    }
    const sectionEls = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-28% 0px -60% 0px' }
    );

    sectionEls.forEach((s) => activeObserver.observe(s));
    return () => activeObserver.disconnect();
  }, [selectedProduct, blogRoute.mode, adminMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContactOpen(false);
        setCheckoutModalConfig(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateToSection = (href: string) => {
    setMenuOpen(false);
    const id = href.replace('#', '');
    if (selectedProductId || blogRoute.mode !== 'none') {
      setSelectedProductId(null);
      setBlogRoute({ mode: 'none' });
      pushBrowserPath('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenBlogDirectory = () => {
    setMenuOpen(false);
    setAdminMode(false);
    setSelectedProductId(null);
    setBlogRoute({ mode: 'list' });
    pushBrowserPath('/blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBlogArticle = (article: BlogArticle) => {
    setMenuOpen(false);
    setAdminMode(false);
    setSelectedProductId(null);
    setArticles((prev) =>
      prev.map((item) =>
        item.id === article.id ? { ...item, views: (item.views || 0) + 1 } : item
      )
    );
    setCanonicalFull((prev) => {
      const existing = prev[article.slug];
      if (!existing) return prev;
      return {
        ...prev,
        [article.slug]: { ...existing, views: (existing.views || 0) + 1 },
      };
    });
    setBlogRoute({ mode: 'article', slug: article.slug });
    pushBrowserPath(`/blog/${article.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewProduct = (product: DigitalProduct | ManagedProduct) => {
    setAdminMode(false);
    setBlogRoute({ mode: 'none' });
    // URL kanonik detail produk → bisa di-index & di-share.
    pushBrowserPath(`/?produk=${encodeURIComponent(product.id)}`);
    setSelectedProductId(product.id);
    incrementClickMetric(product.id, 'detailViews');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyProduct = (product: ManagedProduct) => {
    incrementClickMetric(product.id, 'buyClicks');
    const config = getCheckoutConfig(product.id);
    setCheckoutModalConfig({
      ...config,
      url: product.checkoutUrl || config.url,
    });
  };

  const handleOpenAdminPortal = () => {
    setMenuOpen(false);
    setAdminMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBriefSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmittingBrief) return;

    const trimmedName = briefForm.name.trim();
    const trimmedContact = briefForm.contact.trim();
    const trimmedMessage = briefForm.message.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const isPhone = /^[0-9+\-\s()]{8,20}$/.test(trimmedContact);

    if (trimmedName.length < 2) {
      setBriefError('Masukkan nama kamu (minimal 2 karakter).');
      return;
    }
    if (!isEmail && !isPhone) {
      setBriefError('Masukkan alamat email yang valid atau nomor HP (minimal 8 digit).');
      return;
    }
    if (trimmedMessage.length < 5) {
      setBriefError('Ceritakan singkat kebutuhanmu (minimal 5 karakter).');
      return;
    }

    setBriefError(null);
    setIsSubmittingBrief(true);

    const newMessage: ContactMessage = {
      id: createBlockId('msg'),
      name: trimmedName,
      contact: trimmedContact,
      message: trimmedMessage,
      createdAt: new Date().toISOString(),
      status: 'unread',
    };

    setContactMessages((prev) => [newMessage, ...prev]);
    setIsSubmittingBrief(false);
    setFormSubmitted(true);
  };

  const blueprintProduct =
    products.find((p) => p.id === 'ai-money-blueprint') ?? products[0];

  return (
    <>
      <div className="ambient-bg" aria-hidden="true" />
      <div className="ambient-stars" aria-hidden="true" />
      <div className="noise-grid" aria-hidden="true" />

      {waveEffect && (
        <div
          key={waveEffect.id}
          className={`theme-wave-ring ${waveEffect.toTheme === 'light' ? 'to-light' : 'to-dark'}`}
          aria-hidden="true"
          style={
            {
              left: `${waveEffect.x}px`,
              top: `${waveEffect.y}px`,
              '--wave-size': `${waveEffect.radius * 2}px`,
            } as React.CSSProperties
          }
        />
      )}

      {adminMode ? (
        <Suspense fallback={<AdminPortalFallback />}>
          {adminAuth.loggedIn ? (
            <AdminDashboard
            username={adminAuth.username}
            theme={theme}
            products={products}
            articles={mergedArticles}
            clickStats={clickStats}
            settings={adminSettings}
            messages={contactMessages}
            onToggleTheme={handleToggleTheme}
            onUpdateProducts={setProducts}
            onUpdateArticles={setArticles}
            onUpdateClickStats={setClickStats}
            onUpdateSettings={setAdminSettings}
            onUpdateMessages={setContactMessages}
            onBackToSite={() => {
              setAdminMode(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPreviewProduct={(prod) => {
              setAdminMode(false);
              setBlogRoute({ mode: 'none' });
              pushBrowserPath('/');
              setSelectedProductId(prod.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPreviewArticle={handleOpenBlogArticle}
            onLogout={() => {
              void revokeAdminSession();
              setAdminAuth(EMPTY_ADMIN_AUTH);
            }}
            />
          ) : (
            <AdminLoginView
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onLoginSuccess={(username) => setAdminAuth({ loggedIn: true, username })}
              onBackToSite={() => setAdminMode(false)}
            />
          )}
        </Suspense>
      ) : (
        <>
          <Navbar
            activeSection={activeSection}
            menuOpen={menuOpen}
            theme={theme}
            isThemeWaving={Boolean(waveEffect)}
            isAdminLoggedIn={adminAuth.loggedIn}
            onToggleTheme={handleToggleTheme}
            onOpenAdminPortal={handleOpenAdminPortal}
            onToggleMenu={() => setMenuOpen((prev) => !prev)}
            onNavigate={navigateToSection}
            onViewProductsClick={() => navigateToSection('#products')}
          />

          {selectedProduct ? (
            <main>
              <ProductDetailView
                product={selectedProduct}
                onBack={() => {
                  setSelectedProductId(null);
                  pushBrowserPath('/');
                  window.setTimeout(() => {
                    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                  }, 50);
                }}
                onTrackBuyClick={(id) => incrementClickMetric(id, 'buyClicks')}
                onContactStudio={(productName) => {
                  setBriefForm((prev) => ({
                    ...prev,
                    message: `Halo NymouseX, saya ingin menanyakan detail produk "${productName}".`,
                  }));
                  setFormSubmitted(false);
                  setContactOpen(true);
                }}
              />
            </main>
          ) : blogRoute.mode === 'article' && activeBlogArticle ? (
            <main>
              <BlogArticleView
                article={activeBlogArticle}
                relatedProduct={products.find(
                  (p) => p.id === activeBlogArticle.relatedProductId
                )}
                relatedArticles={mergedArticles
                  .filter(
                    (a) => a.status === 'published' && a.id !== activeBlogArticle.id
                  )
                  .sort((a, b) => {
                    const sameCatA = a.category === activeBlogArticle.category ? 1 : 0;
                    const sameCatB = b.category === activeBlogArticle.category ? 1 : 0;
                    if (sameCatB !== sameCatA) return sameCatB - sameCatA;
                    return (b.views || 0) - (a.views || 0);
                  })
                  .slice(0, 2)}
                onBackToBlog={handleOpenBlogDirectory}
                onSelectArticle={handleOpenBlogArticle}
                onViewProduct={handleViewProduct}
              />
            </main>
          ) : blogRoute.mode === 'list' || blogRoute.mode === 'article' ? (
            <main>
              <BlogListView
                articles={mergedArticles}
                onReadArticle={handleOpenBlogArticle}
                onBackHome={() => {
                  setBlogRoute({ mode: 'none' });
                  pushBrowserPath('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </main>
          ) : (
            <main>
              {/* 1. Hero Section */}
              <section className="hero min-h-[calc(100vh-76px)]" id="home">
                <div className="wrap hero-grid">
                  <div className="hero-content">
                    <div className="eyebrow hero-stagger-1" style={{ display: 'inline-flex' }}>
                      Digital Studio &amp; Marketplace · nymousex.my.id
                    </div>
                    <h1 className="hero-stagger-2">
                      Bangun eksistensi digitalmu.
                      <br />
                      <span className="gradient-text">Ciptakan karya berikutnya.</span>
                    </h1>
                    <p className="hero-copy hero-stagger-3">
                      NymouseX membangun website profesional untuk bisnis, restoran, UMKM, dan brand
                      lokal—sekaligus menghadirkan produk digital unggulan seperti AI Money Blueprint,
                      prompt kit, dan template siap pakai.
                    </p>
                    <div className="hero-actions hero-stagger-4">
                      <button
                        type="button"
                        className="btn btn-primary btn-magnetic"
                        onClick={() => navigateToSection('#products')}
                        onPointerMove={(e) => handleMagneticPointerMove(e, 5)}
                        onPointerLeave={handleMagneticPointerLeave}
                      >
                        Lihat Produk <span className="arrow">↗</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-magnetic"
                        onClick={() => navigateToSection('#blueprint')}
                        onPointerMove={(e) => handleMagneticPointerMove(e, 3.5)}
                        onPointerLeave={handleMagneticPointerLeave}
                      >
                        Tentang AI Money Blueprint <span className="arrow">↓</span>
                      </button>
                    </div>
                    <div className="hero-foot hero-stagger-4">
                      <span>Custom Web Development</span>
                      <span aria-hidden="true">·</span>
                      <span>Digital Products via Lynk.id</span>
                    </div>
                  </div>

                  <OrbitalStage />
                </div>
              </section>

              {/* 2. Section Khusus: AI Money Blueprint (Produk Utama) */}
              {blueprintProduct && (
                <BlueprintSpotlightSection
                  product={blueprintProduct}
                  onViewFullDetail={handleViewProduct}
                  onTrackBuyClick={(id) => incrementClickMetric(id, 'buyClicks')}
                  onSpotlightMove={handleSpotlightMove}
                />
              )}

              {/* 3. Etalase Semua Produk Digital (dinamis dari ManagedProduct state) */}
              <MarketplaceSection
                products={products}
                storeLynkUrl={adminSettings.storeLynkUrl}
                onViewProduct={handleViewProduct}
                onBuyProduct={handleBuyProduct}
                onTrackBuyClick={(id) => incrementClickMetric(id, 'buyClicks')}
                onSpotlightMove={handleSpotlightMove}
              />

              {/* 4. Ulasan & Testimonial Interaktif Pembeli */}
              <ReviewsSection
                onSelectProduct={handleViewProduct}
                onSpotlightMove={handleSpotlightMove}
              />

              {/* 5. Artikel & Insight Terbaru (Max 3 Pilihan) */}
              <BlogHomeSection
                articles={mergedArticles}
                onReadArticle={handleOpenBlogArticle}
                onOpenBlogDirectory={handleOpenBlogDirectory}
              />
            </main>
          )}

          <footer className="site-footer">
            <div className="wrap">
              <div className="footer-grid">
                <div className="footer-brand">
                  <a
                    className="brand"
                    href="#home"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('#home');
                    }}
                  >
                    <span className="brand-mark">N</span>
                    <span className="flex flex-col leading-none">
                      <span className="inline-flex items-baseline tracking-[-0.02em]">
                        <span className="brand-wordmark font-bold">Nymouse</span>
                        <span className="brand-x-accent ml-[3px] text-[1.06em] font-extrabold">
                          X
                        </span>
                      </span>
                      <small>JASA &amp; DIGITAL PRODUK</small>
                    </span>
                  </a>
                  <p>
                    Digital studio untuk jasa pembuatan website dan etalase produk digital resmi di{' '}
                    nymousex.my.id.
                  </p>
                </div>
                <div className="footer-col">
                  <strong>Navigasi</strong>
                  <a
                    href="#home"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('#home');
                    }}
                  >
                    Home
                  </a>
                  <a
                    href="#blueprint"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('#blueprint');
                    }}
                  >
                    AI Money Blueprint
                  </a>
                  <a
                    href="#products"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('#products');
                    }}
                  >
                    Etalase Produk
                  </a>
                  <a
                    href="#reviews"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToSection('#reviews');
                    }}
                  >
                    Ulasan Pembeli
                  </a>
                  <a
                    href="/blog"
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenBlogDirectory();
                    }}
                  >
                    Blog &amp; Artikel
                  </a>
                </div>
                <div className="footer-col">
                  <strong>Produk &amp; Toko</strong>
                  <a
                    href={adminSettings.storeLynkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Toko Resmi Lynk.id ↗
                  </a>
                  {blueprintProduct && (
                    <button
                      type="button"
                      className="block text-left text-[12px] text-[#c2c5d0] mt-[14px] hover:text-[#69e3d1] cursor-pointer"
                      onClick={() => handleViewProduct(blueprintProduct)}
                    >
                      Detail AI Money Blueprint
                    </button>
                  )}
                </div>
                <div className="footer-col">
                  <strong>Kontak Studio</strong>
                  <button
                    type="button"
                    className="block text-left text-[12px] text-[#c2c5d0] mt-[14px] hover:text-[#69e3d1] cursor-pointer"
                    onClick={() => setContactOpen(true)}
                  >
                    Kirim Brief / Tanya ↗
                  </button>
                </div>
              </div>
              <div className="copyright">
                <span>© 2026 NYMOUSEX (NYMOUSEX.MY.ID). ALL RIGHTS RESERVED.</span>
                <span>JASA &amp; DIGITAL PRODUK.</span>
              </div>
            </div>
          </footer>

          {/* Quick Contact Modal */}
          {contactOpen && (
            <div
              className="modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="quickContactTitle"
              onClick={(e) => {
                if (e.target === e.currentTarget) setContactOpen(false);
              }}
            >
              <div className="modal-box">
                <button
                  type="button"
                  className="modal-close"
                  aria-label="Tutup"
                  onClick={() => setContactOpen(false)}
                >
                  ×
                </button>

                <div className="eyebrow">Contact · NymouseX</div>
                <h3 id="quickContactTitle">Mari wujudkan karya yang berdampak.</h3>

                {!formSubmitted ? (
                  <form className="mt-4 space-y-3" onSubmit={handleBriefSubmit} noValidate>
                    <div className="field">
                      <label htmlFor="quickName">Nama</label>
                      <input
                        id="quickName"
                        type="text"
                        placeholder="Nama kamu"
                        required
                        value={briefForm.name}
                        onChange={(e) =>
                          setBriefForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="quickContact">Email / Nomor HP</label>
                      <input
                        id="quickContact"
                        type="text"
                        placeholder="email@domain.com / 08..."
                        required
                        value={briefForm.contact}
                        onChange={(e) =>
                          setBriefForm((prev) => ({ ...prev, contact: e.target.value }))
                        }
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="quickMessage">Pesan Singkat</label>
                      <textarea
                        id="quickMessage"
                        placeholder="Ceritakan singkat kebutuhan website atau produk digital yang kamu cari..."
                        required
                        value={briefForm.message}
                        onChange={(e) =>
                          setBriefForm((prev) => ({ ...prev, message: e.target.value }))
                        }
                      />
                    </div>

                    {briefError && (
                      <p className="text-xs text-rose-300" role="alert">
                        {briefError}
                      </p>
                    )}

                    <div className="modal-actions">
                      <span className="modal-note">
                        Pesan diteruskan langsung secara privat ke admin.
                      </span>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmittingBrief}
                      >
                        {isSubmittingBrief ? 'Mengirim...' : 'Kirim Brief ↗'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="form-success py-6" role="status" aria-live="polite">
                    <div className="success-icon">✓</div>
                    <h3 style={{ margin: '0 0 8px' }}>Pesan terkirim!</h3>
                    <p className="muted" style={{ fontSize: '13px', lineHeight: 1.7 }}>
                      Terima kasih {briefForm.name || 'sudah menghubungi NymouseX'}. Pertanyaan atau
                      brief kamu sudah diteruskan ke tim kami dan akan dibalas melalui kontak yang
                      kamu cantumkan.
                    </p>
                    <button
                      type="button"
                      className="btn btn-ghost mt-5"
                      onClick={() => {
                        setFormSubmitted(false);
                        setBriefForm({ name: '', contact: '', message: '' });
                      }}
                    >
                      Kirim Brief Lain
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Lynk.id Checkout Notice Modal */}
          <LynkCheckoutModal
            config={checkoutModalConfig}
            onClose={() => setCheckoutModalConfig(null)}
            onGoToContact={(productName) => {
              setCheckoutModalConfig(null);
              setBriefForm((prev) => ({
                ...prev,
                message: `Halo NymouseX, saya ingin bertanya tentang produk "${productName}".`,
              }));
              setContactOpen(true);
            }}
          />
        </>
      )}
    </>
  );
}
