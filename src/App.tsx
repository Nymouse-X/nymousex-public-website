/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BlueprintSpotlightSection } from './components/BlueprintSpotlightSection';
import { LynkCheckoutModal } from './components/LynkCheckoutModal';
import { MarketplaceSection } from './components/MarketplaceSection';
import { Navbar } from './components/Navbar';
import { OrbitalStage } from './components/OrbitalStage';
import { ProductDetailView } from './components/ProductDetailView';
import { ReviewsSection } from './components/ReviewsSection';
import { getCheckoutConfig, LYNK_STORE_URL, ProductCheckoutConfig } from './data/checkoutConfig';
import { DIGITAL_PRODUCTS, DigitalProduct } from './data/marketplaceData';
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

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('nymousex-theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedProduct, setSelectedProduct] = useState<DigitalProduct | null>(null);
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

  useScrollReveal([selectedProduct?.id ?? 'home']);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('nymousex-theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current) {
        window.clearTimeout(waveTimerRef.current);
      }
    };
  }, []);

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
        });
    } else {
      document.documentElement.classList.add('theme-smooth-fallback');
      document.documentElement.dataset.theme = nextTheme;
      setTheme(nextTheme);
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-smooth-fallback');
      }, THEME_TRANSITION_MS);
    }
  };

  // Active Navigation Section Observer
  useEffect(() => {
    if (selectedProduct) {
      setActiveSection('products');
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
  }, [selectedProduct]);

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
    if (selectedProduct) {
      setSelectedProduct(null);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleViewProduct = (product: DigitalProduct) => {
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyProduct = (product: DigitalProduct) => {
    const config = getCheckoutConfig(product.id);
    setCheckoutModalConfig(config);
  };

  const handleBriefSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmittingBrief) return;

    const trimmedContact = briefForm.contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const isPhone = /^[0-9+\-\s()]{8,20}$/.test(trimmedContact);

    if (!isEmail && !isPhone) {
      setBriefError('Masukkan alamat email yang valid atau nomor WhatsApp (minimal 8 digit).');
      return;
    }
    if (briefForm.message.trim().length < 10) {
      setBriefError('Ceritakan singkat kebutuhanmu (minimal 10 karakter).');
      return;
    }

    setBriefError(null);
    setIsSubmittingBrief(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: briefForm.name.trim(),
          contact: trimmedContact,
          message: briefForm.message.trim(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setBriefError(
          data.error || 'Gagal mengirim pesan saat ini. Silakan coba beberapa saat lagi.'
        );
        return;
      }

      setFormSubmitted(true);
    } catch {
      setBriefError('Koneksi ke server terputus. Silakan coba beberapa saat lagi.');
    } finally {
      setIsSubmittingBrief(false);
    }
  };

  const blueprintProduct =
    DIGITAL_PRODUCTS.find((p) => p.id === 'ai-money-blueprint') ?? DIGITAL_PRODUCTS[0];

  return (
    <>
      <div className="ambient-bg" aria-hidden="true" />
      <div className="ambient-stars" aria-hidden="true" />
      <div className="noise-grid" aria-hidden="true" />

      <Navbar
        activeSection={activeSection}
        menuOpen={menuOpen}
        theme={theme}
        isThemeWaving={Boolean(waveEffect)}
        onToggleTheme={handleToggleTheme}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onNavigate={navigateToSection}
        onViewProductsClick={() => navigateToSection('#products')}
      />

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

      {selectedProduct ? (
        <main>
          <ProductDetailView
            product={selectedProduct}
            onBack={() => {
              setSelectedProduct(null);
              window.setTimeout(() => {
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }, 50);
            }}
            onBuy={handleBuyProduct}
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
          <BlueprintSpotlightSection
            product={blueprintProduct}
            onViewFullDetail={handleViewProduct}
            onSpotlightMove={handleSpotlightMove}
          />

          {/* 3. Etalase Semua Produk Digital (termasuk AI Money Blueprint + link ke Lynk.id) */}
          <MarketplaceSection
            onViewProduct={handleViewProduct}
            onBuyProduct={handleBuyProduct}
            onSpotlightMove={handleSpotlightMove}
          />

          {/* 4. Ulasan & Testimonial Interaktif Pembeli */}
          <ReviewsSection
            onSelectProduct={handleViewProduct}
            onSpotlightMove={handleSpotlightMove}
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
            </div>
            <div className="footer-col">
              <strong>Produk &amp; Toko</strong>
              <a href={LYNK_STORE_URL} target="_blank" rel="noopener noreferrer">
                Toko Resmi Lynk.id ↗
              </a>
              <button
                type="button"
                className="block text-left text-[12px] text-[#c2c5d0] mt-[14px] hover:text-[#69e3d1] cursor-pointer"
                onClick={() => handleViewProduct(blueprintProduct)}
              >
                Detail AI Money Blueprint
              </button>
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
                  <label htmlFor="quickContact">Email / WhatsApp</label>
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

      {/* Lynk.id Checkout Notice Modal (hanya muncul jika link spesifik belum aktif) */}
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
  );
}
