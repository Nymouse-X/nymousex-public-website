import React from 'react';
import { NAV_LINKS } from '../data/marketplaceData';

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
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  const triggerThemeToggleFromEl = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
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
      <div className="wrap nav">
        <a
          className="brand whitespace-nowrap shrink-0"
          href="#home"
          onClick={(e) => handleLinkClick(e, '#home')}
        >
          <span
            className={`brand-mark cursor-pointer transition-transform hover:scale-105 active:scale-95 ${
              isThemeWaving ? 'is-waving' : ''
            }`}
            role="button"
            tabIndex={0}
            aria-label={theme === 'dark' ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
            aria-pressed={theme === 'light'}
            title={theme === 'dark' ? 'Klik untuk tema terang' : 'Klik untuk tema gelap'}
            onClick={handleBrandMarkClick}
            onKeyDown={handleBrandMarkKeyDown}
          >
            N
          </span>
          <span className="flex flex-col leading-none">
            <span className="inline-flex items-baseline tracking-[-0.02em]">
              <span className="brand-wordmark font-bold">Nymouse</span>
              <span className="ml-[3px] text-[1.06em] font-extrabold bg-gradient-to-tr from-[#9b8cff] via-[#c4b8ff] to-[#69e3d1] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(105,227,209,0.4)]">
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

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            className="btn btn-primary nav-cta whitespace-nowrap shrink-0"
            onClick={onViewProductsClick}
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
