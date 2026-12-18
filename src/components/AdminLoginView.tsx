import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';

interface AdminLoginViewProps {
  theme: 'dark' | 'light';
  onToggleTheme: (origin?: { x: number; y: number }) => void;
  onLoginSuccess: (username: string) => void;
  onBackToSite: () => void;
}

/**
 * Login admin tervalidasi di SERVER (`POST /api/admin/login`).
 * Kredensial hanya dibaca dari environment variable server
 * (ADMIN_USERNAME / ADMIN_PASSWORD) — tidak pernah ada di bundle frontend.
 */
export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  theme,
  onToggleTheme,
  onLoginSuccess,
  onBackToSite,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      let payload: { ok?: boolean; username?: string; error?: string } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }

      if (!response.ok || !payload.ok) {
        setError(
          payload.error ||
            'Gagal masuk. Periksa username & password, lalu coba lagi.'
        );
        setSubmitting(false);
        return;
      }

      onLoginSuccess(payload.username || trimmedUser);
    } catch {
      setError(
        'Tidak dapat menghubungi server. Pastikan koneksi internet aktif lalu coba lagi.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-portal-enter min-h-screen flex flex-col justify-between py-8 px-4">
      {/* Top minimal utility bar */}
      <div className="wrap max-w-[1040px] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="btn btn-ghost py-2 px-4 text-xs whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Website</span>
        </button>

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
        >
          {theme === 'light' ? (
            <Sun className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Moon className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Centered Clean Login Card */}
      <div className="my-10 flex items-center justify-center">
        <div className="admin-login-card w-full max-w-[430px] p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="brand-mark shrink-0">N</span>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                NymouseX Admin Portal
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mt-0.5">
                Masuk ke Dashboard
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed">
            Kelola katalog produk digital, buat landing page format Scalev otomatis dari link
            Lynk.id, dan pantau klik pembelian secara lokal.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div className="field m-0">
              <label htmlFor="admin-username">Username</label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                placeholder="Masukkan username admin"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                required
              />
            </div>

            <div className="field m-0">
              <label htmlFor="admin-password">Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan password admin"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  style={{ paddingRight: '44px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full justify-center py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {submitting ? 'Memverifikasi…' : 'Masuk ke Admin Dashboard'}
              </span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <span>
              Login divalidasi di server melalui environment variable terproteksi. Sesi
              berakhir otomatis setelah 8 jam.
            </span>
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] font-mono text-slate-400">
        NYMOUSEX STUDIO · ADMIN PORTAL
      </div>
    </div>
  );
};
