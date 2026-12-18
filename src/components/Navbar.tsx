import React, { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { NAV_LINKS } from '../data/marketplaceData';
import {
  handleMagneticPointerLeave,
  handleMagneticPointerMove,
} from '../utils/interactiveMotion';

interface NavbarProps {
  activeSection: string;
  menuOpen: boolean;
  theme: 'dark' | 'light';
  isThemeWaving?: boolean;
  isAdminLoggedIn?: boolean;
  onToggleTheme: (origin: { x: number; y: number }) => void;
  onOpenAdminPortal: () => void;
  onToggleMenu: () => void;
  onNavigate: (href: string) => void;
  onViewProductsClick: () => void;
}

/** Triple-click window (ms) untuk membuka Admin Portal lewat logo. */
const SECRET_TRIPLE_CLICK_WINDOW_MS = 1500;
/** Hold duration (ms) pada logo untuk membuka Admin Portal. */
const SECRET_HOLD_MS = 2000;
/** Berapa kali klik logo yang dihitung sebagai "rahasia". */
const SECRET_CLICK_COUNT = 3;

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  menuOpen,
  theme,
  isThemeWaving = false,
  isAdminLoggedIn = false,
  onToggleTheme,
  onOpenAdminPortal,
  onToggleMenu,
  onNavigate,
  onViewProductsClick,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [iconSpinKey, setIconSpinKey] = useState(0);

  // Secret trigger state — HANYA pada logo NymouseX.
  const logoClickTimesRef = useRef<number[]>([]);
  const logoHoldTimerRef = useRef<number | null>(null);
  const logoHoldTriggeredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop;
      const scrollable = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / scrollable));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (logoHoldTimerRef.current) window.clearTimeout(logoHoldTimerRef.current);
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  const triggerThemeToggleFromEl = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setIconSpinKey((prev) => prev + 1);
    onToggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  /**
   * Tombol tema (Matahari/Bulan) — MURNI untuk ganti tema.
   * Tidak ada lagi popover "Buka Dashboard Admin" di bawahnya.
   */
  const handleThemeBtnClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerThemeToggleFromEl(e.currentTarget);
  };

  /** Logo NymouseX — trigger rahasia: klik 3x dalam 1,5 detik atau tahan 2 detik. */
  const openAdminPortal = () => {
    logoClickTimesRef.current = [];
    if (logoHoldTimerRef.current) {
      window.clearTimeout(logoHoldTimerRef.current);
      logoHoldTimerRef.current = null;
    }
    logoHoldTriggeredRef.current = false;
    onOpenAdminPortal();
  };

  const handleBrandMarkClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const now = Date.now();
    const times = logoClickTimesRef.current.filter(
      (t) => now - t <= SECRET_TRIPLE_CLICK_WINDOW_MS
    );
    times.push(now);
    logoClickTimesRef.current = times;

    if (times.length >= SECRET_CLICK_COUNT) {
      openAdminPortal();
      return;
    }

    // Klik tunggal pada logo tetap berganti tema (perilaku lama).
    triggerThemeToggleFromEl(e.currentTarget);
  };

  const handleBrandMarkPointerDown = () => {
    logoHoldTriggeredRef.current = false;
    if (logoHoldTimerRef.current) window.clearTimeout(logoHoldTimerRef.current);
    logoHoldTimerRef.current = window.setTimeout(() => {
      logoHoldTriggeredRef.current = true;
      openAdminPortal();
    }, SECRET_HOLD_MS);
  };

  const clearLogoHoldTimer = () => {
    if (logoHoldTimerRef.current) {
      window.clearTimeout(logoHoldTimerRef.current);
      logoHoldTimerRef.current = null;
    }
  };

  const handleBrandMarkKeyDown = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      triggerThemeToggleFromEl(e.currentTarget);
    }
  };

  return (
    <header className="site-header">
      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-bar" ref={progressBarRef} />
      </div>

      <div className="wrap nav">
        <a
          className="brand whitespace-nowrap shrink-0"
          href="#home"
          onClick={(e) => handleLinkClick(e, '#home')}
        >
          <span
            className={`brand-mark cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95 ${
              isThemeWaving ? 'is-waving' : ''
            }`}
            role="button"
            tabIndex={0}
            aria-label={
              theme === 'dark' ? 'Ubah ke tema siang (Matahari)' : 'Ubah ke tema malam (Bulan)'
            }
            aria-pressed={theme === 'light'}
            title={
              isAdminLoggedIn
                ? 'NymouseX — sesi admin aktif'
                : theme === 'dark'
                  ? 'Tema Siang (Matahari)'
                  : 'Tema Malam (Bulan)'
            }
            onClick={handleBrandMarkClick}
            onPointerDown={handleBrandMarkPointerDown}
            onPointerUp={clearLogoHoldTimer}
            onPointerLeave={clearLogoHoldTimer}
            onPointerCancel={clearLogoHoldTimer}
            onKeyDown={handleBrandMarkKeyDown}
          >
            N
          </span>
          <span className="flex flex-col leading-none">
            <span className="inline-flex items-baseline tracking-[-0.02em]">
              <span className="brand-wordmark font-bold">Nymouse</span>
              <span className="brand-x-accent ml-[3px] text-[1.06em] font-extrabold">
                X
              </span>
            </span>
            <small>JASA & DIGITAL PRODUK</small>
          </span>
        </a>

        <nav
          className={`navlinks ${menuOpen ? 'open' : ''}`}
          id="navlinks"
          aria-label="Navigasi utama"
        >
          {NAV_LINKS.map((link) => {
            const sectionId = link.href.replace('#', '');
            return (
              <a
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 ${
                  activeSection === sectionId ? 'active' : ''
                }`}
                onClick={(e) => handleLinkClick(e, link.href)}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="relative flex items-center gap-2.5 shrink-0">
          {/* Tombol tema MURNI — tidak ada popover admin di bawahnya. */}
          <button
            type="button"
            className={`theme-toggle-btn ${theme === 'light' ? 'is-day' : 'is-night'}`}
            aria-label={theme === 'dark' ? 'Aktifkan Tema Siang (Matahari)' : 'Aktifkan Tema Malam (Bulan)'}
            aria-pressed={theme === 'light'}
            title="Klik untuk ganti tema"
            onClick={handleThemeBtnClick}
          >
            <span
              key={iconSpinKey}
              className={`theme-toggle-icon ${iconSpinKey > 0 ? 'is-spinning' : ''}`}
            >
              {theme === 'light' ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
              )}
            </span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-magnetic nav-cta whitespace-nowrap shrink-0"
            onClick={onViewProductsClick}
            onPointerMove={(e) => handleMagneticPointerMove(e, 4)}
            onPointerLeave={handleMagneticPointerLeave}
          >
            Lihat Produk <span className="arrow">↗</span>
          </button>

          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            aria-expanded={menuOpen}
            onClick={onToggleMenu}
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
};
