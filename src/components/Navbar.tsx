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
  onToggleTheme: (origin: { x: number; y: number }) => void;
  onToggleMenu: () => void;
  onNavigate: (href: string) => void;
  onViewProductsClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  menuOpen,
  theme,
  isThemeWaving = false,
  onToggleTheme,
  onToggleMenu,
  onNavigate,
  onViewProductsClick,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [iconSpinKey, setIconSpinKey] = useState(0);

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
            aria-label={theme === 'dark' ? 'Ubah ke tema siang (Matahari)' : 'Ubah ke tema malam (Bulan)'}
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

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            className={`theme-toggle-btn ${theme === 'light' ? 'is-day' : 'is-night'}`}
            aria-label={
              theme === 'dark'
                ? 'Aktifkan Tema Siang (Matahari)'
                : 'Aktifkan Tema Malam (Bulan)'
            }
            aria-pressed={theme === 'light'}
            title={theme === 'dark' ? 'Tema Siang (Matahari)' : 'Tema Malam (Bulan)'}
            onClick={(e) => triggerThemeToggleFromEl(e.currentTarget)}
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
