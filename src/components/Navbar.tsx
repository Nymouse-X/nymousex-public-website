import React, { useEffect, useRef, useState } from 'react';
import { Lock, Moon, Sun } from 'lucide-react';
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
  const [showAdminHint, setShowAdminHint] = useState(false);

  const hintShowTimerRef = useRef<number | null>(null);
  const hintHideTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);
  const lastClickTsRef = useRef(0);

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
      if (hintShowTimerRef.current) window.clearTimeout(hintShowTimerRef.current);
      if (hintHideTimerRef.current) window.clearTimeout(hintHideTimerRef.current);
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    };
  }, []);

  const scheduleAdminPortalHint = () => {
    if (hintShowTimerRef.current) window.clearTimeout(hintShowTimerRef.current);
    if (hintHideTimerRef.current) window.clearTimeout(hintHideTimerRef.current);
    setShowAdminHint(false);

    // Reveal subtle "Admin Portal" option right after the cinematic theme transition completes
    hintShowTimerRef.current = window.setTimeout(() => {
      setShowAdminHint(true);
      hintHideTimerRef.current = window.setTimeout(() => {
        setShowAdminHint(false);
      }, 5500);
    }, 760);
  };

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
    scheduleAdminPortalHint();
  };

  const handleThemeBtnPointerDown = () => {
    holdTriggeredRef.current = false;
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      setShowAdminHint(false);
      onOpenAdminPortal();
    }, 650);
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleThemeBtnClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    clearHoldTimer();
    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }

    const now = Date.now();
    // Double-click within 360ms opens Admin Portal with cinematic transition
    if (now - lastClickTsRef.current < 360) {
      lastClickTsRef.current = 0;
      setShowAdminHint(false);
      onOpenAdminPortal();
      return;
    }

    lastClickTsRef.current = now;
    triggerThemeToggleFromEl(e.currentTarget);
  };

  const handleBrandMarkClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.stopPropagation();
    triggerThemeToggleFromEl(e.currentTarget);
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
            title={theme === 'dark' ? 'Tema Siang (Matahari)' : 'Tema Malam (Bulan)'}
            onClick={handleBrandMarkClick}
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
            <small>JASA &amp; DIGITAL PRODUK</small>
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
          <div className="relative">
            <button
              type="button"
              className={`theme-toggle-btn ${theme === 'light' ? 'is-day' : 'is-night'}`}
              aria-label={
                theme === 'dark'
                  ? 'Aktifkan Tema Siang (Klik 2x atau tahan untuk Admin Portal)'
                  : 'Aktifkan Tema Malam (Klik 2x atau tahan untuk Admin Portal)'
              }
              aria-pressed={theme === 'light'}
              title="Klik 1x: Ganti Tema · Klik 2x / Tahan: Admin Portal"
              onPointerDown={handleThemeBtnPointerDown}
              onPointerUp={clearHoldTimer}
              onPointerLeave={clearHoldTimer}
              onPointerCancel={clearHoldTimer}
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

            {showAdminHint && (
              <div className="admin-portal-popover" role="region" aria-label="Akses Admin Portal">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminHint(false);
                    onOpenAdminPortal();
                  }}
                  className="admin-portal-popover-btn whitespace-nowrap"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{isAdminLoggedIn ? 'Buka Dashboard Admin' : 'Admin Portal'}</span>
                </button>
              </div>
            )}
          </div>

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
