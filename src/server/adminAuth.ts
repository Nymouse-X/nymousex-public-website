/**
 * Autentikasi Admin berbasis server (Node/Express).
 *
 * Kredensial TIDAK PERNAH ada di kode frontend maupun di repo.
 * Sumber tunggalnya adalah environment variable:
 *   - ADMIN_USERNAME
 *   - ADMIN_PASSWORD
 *
 * Modul ini dipakai oleh `server.ts` (runtime Render / Vercel) maupun oleh
 * route API. Frontend hanya memanggil POST /api/admin/login dan menerima
 * token sesi opaque.
 */

import crypto from 'node:crypto';

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 jam
const SESSION_COOKIE = 'nymousex_admin_session';

export interface AdminCredentialConfig {
  username: string;
  password: string;
}

export interface AdminSessionPayload {
  username: string;
  issuedAt: number;
  expiresAt: number;
}

export interface AdminAuthResult {
  ok: boolean;
  status: number;
  error?: string;
  code?: string;
  token?: string;
  username?: string;
  expiresAt?: number;
}

/**
 * Ambil kredensial dari environment.
 * Mengembalikan null bila env belum dikonfigurasi (deploy misconfiguration).
 */
export function getAdminCredentialConfig(): AdminCredentialConfig | null {
  const username = (process.env.ADMIN_USERNAME ?? '').trim();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!username || !password) return null;
  return { username, password };
}

export function isAdminAuthConfigured(): boolean {
  return getAdminCredentialConfig() !== null;
}

/** Perbandingan string constant-time agar tidak bocor lewat timing attack. */
function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Tetap lakukan perbandingan agar waktu eksekusi relatif konsisten.
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Kunci penanda tangan token. Turunan dari ADMIN_PASSWORD sehingga tidak
 * perlu environment variable tambahan, tapi token otomatis tidak valid lagi
 * bila password admin berubah.
 */
function getSigningSecret(): string {
  const password = process.env.ADMIN_PASSWORD ?? '';
  const extra = process.env.ADMIN_SESSION_SECRET ?? '';
  return crypto.createHash('sha256').update(`${password}::${extra}`).digest('hex');
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
}

export function createAdminSessionToken(username: string): { token: string; expiresAt: number } {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_TTL_MS;
  const body = Buffer.from(
    JSON.stringify({ username, issuedAt, expiresAt } satisfies AdminSessionPayload),
    'utf8'
  ).toString('base64url');
  return { token: `${body}.${sign(body)}`, expiresAt };
}

export function verifyAdminSessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  if (!safeEqual(signature, sign(body))) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as AdminSessionPayload;
    if (!payload || typeof payload.expiresAt !== 'number') return null;
    if (payload.expiresAt < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Verifikasi username + password dari environment.
 * Mengembalikan token sesi bila benar.
 */
export function authenticateAdmin(username: string, password: string): AdminAuthResult {
  const config = getAdminCredentialConfig();
  if (!config) {
    return {
      ok: false,
      status: 503,
      code: 'ADMIN_AUTH_NOT_CONFIGURED',
      error:
        'Admin Portal belum dikonfigurasi di server. Set ADMIN_USERNAME dan ADMIN_PASSWORD di environment variables deployment.',
    };
  }

  const userOk = safeEqual(username.trim(), config.username);
  const passOk = safeEqual(password, config.password);
  if (!userOk || !passOk) {
    return {
      ok: false,
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: 'Username atau password tidak sesuai.',
    };
  }

  const { token, expiresAt } = createAdminSessionToken(config.username);
  return { ok: true, status: 200, token, username: config.username, expiresAt };
}

/** Ambil token sesi dari header Authorization atau cookie. */
export function extractSessionToken(req: {
  headers: Record<string, string | string[] | undefined>;
}): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader === 'string') {
    const match = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
    if (match) {
      return decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
    }
  }
  return null;
}

export { SESSION_COOKIE, SESSION_TTL_MS };
