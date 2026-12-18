/**
 * POST /api/admin/login — autentikasi Admin di server (Vercel Function).
 *
 * Kredensial dibaca HANYA dari environment variable:
 *   ADMIN_USERNAME, ADMIN_PASSWORD
 * Tidak ada kredensial di source code maupun bundle frontend.
 */

import {
  authenticateAdmin,
  SESSION_COOKIE,
  SESSION_TTL_MS,
} from '../../src/server/adminAuth.js';
import type { VercelLikeRequest, VercelLikeResponse } from '../_types.js';

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(req: VercelLikeRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const ip = (raw ?? '').split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
  return ip || 'unknown';
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > MAX_ATTEMPTS;
}

export default function handler(req: VercelLikeRequest, res: VercelLikeResponse): void {
  if ((req.method ?? 'GET').toUpperCase() !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
    return;
  }

  if (isRateLimited(clientKey(req))) {
    res.status(429).json({
      ok: false,
      code: 'TOO_MANY_ATTEMPTS',
      error: 'Terlalu banyak percobaan login. Coba lagi dalam beberapa menit.',
    });
    return;
  }

  const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
  const username = typeof body.username === 'string' ? body.username : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username.trim() || !password) {
    res.status(400).json({
      ok: false,
      code: 'MISSING_CREDENTIALS',
      error: 'Username dan password wajib diisi.',
    });
    return;
  }

  const result = authenticateAdmin(username, password);
  if (!result.ok) {
    res.status(result.status).json({ ok: false, code: result.code, error: result.error });
    return;
  }

  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto;
  const secure = (proto ?? '').split(',')[0]?.trim() === 'https';

  const cookieParts = [
    `${SESSION_COOKIE}=${encodeURIComponent(result.token ?? '')}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (secure) cookieParts.push('Secure');
  res.setHeader('Set-Cookie', cookieParts.join('; '));

  res.status(200).json({ ok: true, username: result.username, expiresAt: result.expiresAt });
}
