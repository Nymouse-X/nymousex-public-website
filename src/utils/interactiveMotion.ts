import React, { useEffect } from 'react';

const rafMap = new WeakMap<HTMLElement, number>();

export function canUseFinePointer(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Updates radial cursor spotlight (--mx, --my) and optional subtle 3D tilt (--rx, --ry)
 * throttled to requestAnimationFrame for 60fps performance. Automatically skipped on touch devices.
 */
export function handleCardPointerMove(
  e: React.PointerEvent<HTMLElement>,
  options?: { maxTilt?: number; disableTilt?: boolean }
) {
  if (e.pointerType === 'touch' || !canUseFinePointer()) return;

  const card = e.currentTarget;
  const clientX = e.clientX;
  const clientY = e.clientY;
  const maxTilt = options?.maxTilt ?? 3.2;
  const disableTilt = options?.disableTilt ?? false;

  const prevRaf = rafMap.get(card);
  if (prevRaf) {
    window.cancelAnimationFrame(prevRaf);
  }

  const rafId = window.requestAnimationFrame(() => {
    const rect = card.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (clientX - rect.left) / rect.width;
    const py = (clientY - rect.top) / rect.height;

    card.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);

    if (!disableTilt) {
      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);
      card.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
      card.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
      card.dataset.tilting = 'true';
    }
  });

  rafMap.set(card, rafId);
}

export function handleCardPointerLeave(e: React.PointerEvent<HTMLElement>) {
  const card = e.currentTarget;
  const prevRaf = rafMap.get(card);
  if (prevRaf) {
    window.cancelAnimationFrame(prevRaf);
    rafMap.delete(card);
  }
  card.style.setProperty('--rx', '0deg');
  card.style.setProperty('--ry', '0deg');
  delete card.dataset.tilting;
}

/**
 * Subtle magnetic button pull on desktop fine pointers.
 */
export function handleMagneticPointerMove(
  e: React.PointerEvent<HTMLElement>,
  strength = 4.5
) {
  if (e.pointerType === 'touch' || !canUseFinePointer()) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  el.style.setProperty('--mag-x', `${(dx * strength).toFixed(2)}px`);
  el.style.setProperty('--mag-y', `${(dy * strength).toFixed(2)}px`);
}

export function handleMagneticPointerLeave(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--mag-x', '0px');
  el.style.setProperty('--mag-y', '0px');
}

/**
 * Scroll-reveal observer for all `[data-reveal]` elements with automatic stagger support.
 * Re-scans cleanly whenever dependencies (e.g., view or filter state) change.
 */
export function useScrollReveal(deps: ReadonlyArray<unknown> = []) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (elements.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    elements.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        observer.observe(el);
      }
    });

    // Ensure elements already visible in viewport reveal immediately
    const fallbackTimer = window.setTimeout(() => {
      const vh = window.innerHeight || 900;
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.98 && rect.bottom > 0) {
          el.classList.add('is-revealed');
        }
      });
    }, 120);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
