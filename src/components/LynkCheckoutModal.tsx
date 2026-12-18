import React from 'react';
import { ProductCheckoutConfig } from '../data/checkoutConfig';

interface LynkCheckoutModalProps {
  config: ProductCheckoutConfig | null;
  onClose: () => void;
  onGoToContact: (productName: string) => void;
}

export const LynkCheckoutModal: React.FC<LynkCheckoutModalProps> = ({
  config,
  onClose,
  onGoToContact,
}) => {
  if (!config) return null;

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkoutModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <button
          type="button"
          className="modal-close"
          aria-label="Tutup jendela checkout"
          onClick={onClose}
        >
          ×
        </button>

        <div className="eyebrow">Lynk.id Checkout Status</div>
        <h3 id="checkoutModalTitle">{config.productName}</h3>

        <p>
          Pembelian produk digital NymouseX diarahkan melalui halaman resmi{' '}
          <strong className="text-white">Lynk.id</strong>. Saat ini tautan checkout untuk produk
          ini masih menggunakan placeholder dan menunggu konfigurasi URL live serta verifikasi
          harga final.
        </p>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3.5 text-xs">
          <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">
            Status Konfigurasi
          </div>
          <div className="mt-1.5 text-slate-300">
            Harga: <span className="text-white font-medium">{config.priceLabel}</span>
          </div>
          <div className="mt-1 text-slate-400 break-all font-mono text-[11px]">
            Target URL: {config.url}
          </div>
        </div>

        <ul className="modal-list">
          <li>Tidak ada transaksi otomatis yang dijalankan sebelum URL Lynk.id aktif</li>
          <li>Kamu bisa mendaftarkan minat atau menanyakan jadwal rilis lewat form kontak</li>
        </ul>

        <div className="modal-actions">
          <span className="modal-note">CHECKOUT VIA LYNK.ID (PRE-LAUNCH)</span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onGoToContact(config.productName)}
          >
            Daftar Minat / Tanya Rilis ↗
          </button>
        </div>
      </div>
    </div>
  );
};
