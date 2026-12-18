import React, { useEffect } from 'react';

interface MobileFloatingSheetProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const MobileFloatingSheet: React.FC<MobileFloatingSheetProps> = ({
  open,
  onClose,
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="mobile-sheet-backdrop md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mobile-sheet-panel">
        <div className="mobile-sheet-handle-wrap" aria-hidden="true">
          <span className="mobile-sheet-handle" />
        </div>

        <div className="mobile-sheet-header">
          <div className="min-w-0 pr-3">
            {eyebrow && <div className="eyebrow text-[10px]">{eyebrow}</div>}
            <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-white leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs text-slate-400 leading-relaxed m-0">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup popup"
            className="mobile-sheet-close shrink-0"
          >
            ×
          </button>
        </div>

        <div className="mobile-sheet-body">{children}</div>

        {footer && <div className="mobile-sheet-footer">{footer}</div>}
      </div>
    </div>
  );
};
