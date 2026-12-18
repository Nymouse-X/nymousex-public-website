import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import {
  authenticateAdmin,
  extractSessionToken,
  isAdminAuthConfigured,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  verifyAdminSessionToken,
} from './src/server/adminAuth.js';
import { getSiteMapEntries, getRobotsTxt, renderSitemapXml } from './src/server/seoRoutes.js';
import { findCanonicalArticle, loadCanonicalArticles, loadCanonicalManifest } from './src/server/blogContent.js';
import { renderArticleHtml, renderSiteHtml } from './src/server/articleRenderer.js';
import { getSiteUrl } from './src/server/siteConfig.js';
import { getNewsProductRefs } from './src/server/siteConfig.js';
import { fetchNewsSuggestions } from './src/server/newsService.js';

interface ContactPayload {
  name?: unknown;
  contact?: unknown;
  message?: unknown;
}

interface AdminLoginPayload {
  username?: unknown;
  password?: unknown;
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\0]+/g, ' ').trim();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value: string): boolean {
  return /^[0-9+\-\s()]{8,20}$/.test(value);
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const current = rateBuckets.get(clientKey);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  current.count += 1;
  return true;
}

async function sendContactInquiry(params: {
  name: string;
  contact: string;
  message: string;
}): Promise<{ ok: true } | { ok: false; status: number; code: string; error: string }> {
  const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL?.trim() ?? '';
  if (!receiverEmail || !isValidEmail(receiverEmail)) {
    return {
      ok: false,
      status: 503,
      code: 'EMAIL_NOT_CONFIGURED',
      error: 'Pengiriman pesan email belum diaktifkan oleh pemilik situs.',
    };
  }

  const safeName = stripHeaderControls(params.name) || 'Pengunjung Website';
  const safeContact = stripHeaderControls(params.contact);
  const subject = `[NymouseX] Pertanyaan / Brief Baru dari ${safeName}`;
  const submittedAt = new Date().toISOString();
  const textBody = [
    'Pesan baru dari form Tanya / Kirim Brief di website NymouseX:',
    '',
    `Nama    : ${safeName}`,
    `Kontak  : ${safeContact}`,
    `Waktu   : ${submittedAt}`,
    '',
    'Pesan:',
    params.message,
  ].join('\n');

  const smtpUser = process.env.SMTP_USER?.trim() ?? '';
  const smtpPass = process.env.SMTP_PASS?.trim() ?? '';
  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT || '465');
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"NymouseX Contact" <${smtpUser}>`,
      to: receiverEmail,
      replyTo: isValidEmail(safeContact) ? safeContact : undefined,
      subject,
      text: textBody,
    });
    return { ok: true };
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim() ?? '';
  if (resendApiKey) {
    const resendFrom =
      process.env.RESEND_FROM_EMAIL?.trim() || 'NymouseX Contact <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [receiverEmail],
        reply_to: isValidEmail(safeContact) ? safeContact : undefined,
        subject,
        text: textBody,
      }),
    });

    if (!res.ok) {
      throw new Error(`Resend HTTP ${res.status}`);
    }
    return { ok: true };
  }

  return {
    ok: false,
    status: 503,
    code: 'EMAIL_NOT_CONFIGURED',
    error: 'Pengiriman pesan email belum diaktifkan oleh pemilik situs.',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Terlalu banyak permintaan dalam beberapa menit terakhir. Coba lagi sebentar.',
      });
      return;
    }

    const body = (req.body ?? {}) as ContactPayload;
    const rawName = typeof body.name === 'string' ? body.name.trim() : '';
    const rawContact = typeof body.contact === 'string' ? body.contact.trim() : '';
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (rawName.length > 100) {
      res.status(400).json({ ok: false, error: 'Nama maksimal 100 karakter.' });
      return;
    }
    if ((!isValidEmail(rawContact) && !isValidPhone(rawContact)) || rawContact.length > 120) {
      res.status(400).json({
        ok: false,
        error: 'Masukkan alamat email yang valid atau nomor HP (minimal 8 digit).',
      });
      return;
    }
    if (rawMessage.length < 10 || rawMessage.length > 2000) {
      res.status(400).json({
        ok: false,
        error: 'Pesan harus berisi antara 10 hingga 2000 karakter.',
      });
      return;
    }

    try {
      const result = await sendContactInquiry({
        name: rawName,
        contact: rawContact,
        message: rawMessage,
      });

      if (result.ok === false) {
        res.status(result.status).json({
          ok: false,
          code: result.code,
          error: result.error,
        });
        return;
      }

      res.status(200).json({ ok: true });
    } catch (err) {
      console.error('[contact] Email delivery failed:', err instanceof Error ? err.message : 'error');
      res.status(502).json({
        ok: false,
        error: 'Gagal mengirim pesan saat ini. Silakan coba beberapa saat lagi.',
      });
    }
  });

  // ------------------------------------------------------------------
  // Admin authentication — kredensial dibaca dari environment variable
  // (ADMIN_USERNAME / ADMIN_PASSWORD). Tidak pernah ada di source code
  // maupun di bundle frontend.
  // ------------------------------------------------------------------
  app.get('/api/admin/config', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true, configured: isAdminAuthConfigured() });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`admin-login:${clientIp}`)) {
      res.status(429).json({
        ok: false,
        code: 'TOO_MANY_ATTEMPTS',
        error: 'Terlalu banyak percobaan login. Coba lagi dalam beberapa menit.',
      });
      return;
    }

    const body = (req.body ?? {}) as AdminLoginPayload;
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
      res.status(result.status).json({
        ok: false,
        code: result.code,
        error: result.error,
      });
      return;
    }

    const secure =
      req.secure ||
      String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim() === 'https';
    const cookieParts = [
      `${SESSION_COOKIE}=${encodeURIComponent(result.token ?? '')}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    ];
    if (secure) cookieParts.push('Secure');
    res.setHeader('Set-Cookie', cookieParts.join('; '));

    res.status(200).json({
      ok: true,
      username: result.username,
      expiresAt: result.expiresAt,
    });
  });

  app.post('/api/admin/logout', (_req: Request, res: Response) => {
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
    );
    res.status(200).json({ ok: true });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const payload = verifyAdminSessionToken(extractSessionToken(req));
    if (!payload) {
      res.status(401).json({ ok: false, loggedIn: false });
      return;
    }
    res.status(200).json({
      ok: true,
      loggedIn: true,
      username: payload.username,
      expiresAt: payload.expiresAt,
    });
  });

  // ------------------------------------------------------------------
  // Konten blog kanonik (file-based) — sumber untuk SPA + sitemap.
  // ------------------------------------------------------------------
  app.get('/api/blog-index.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
    res.status(200).json({
      ok: true,
      siteUrl: getSiteUrl(),
      articles: loadCanonicalManifest(),
    });
  });

  // Alias canonical (dipakai SPA di hosting statis / Vercel).
  app.get('/data/blog-index.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
    res.status(200).json({
      ok: true,
      siteUrl: getSiteUrl(),
      articles: loadCanonicalManifest(),
    });
  });

  app.get('/api/blog/:slug', (req: Request, res: Response) => {
    const rawSlug = String(req.params.slug ?? '').replace(/\.json$/i, '');
    const article = findCanonicalArticle(rawSlug);
    if (!article) {
      res.status(404).json({ ok: false, error: 'Artikel tidak ditemukan.' });
      return;
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
    res.status(200).json({ ok: true, article });
  });

  app.get('/data/blog/:slug', (req: Request, res: Response) => {
    const rawSlug = String(req.params.slug ?? '').replace(/\.json$/i, '');
    const article = findCanonicalArticle(rawSlug);
    if (!article) {
      res.status(404).json({ ok: false, error: 'Artikel tidak ditemukan.' });
      return;
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
    res.status(200).json({ ok: true, article });
  });

  // ------------------------------------------------------------------
  // SEO technical: sitemap.xml + robots.txt dinamis.
  // ------------------------------------------------------------------
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    res.status(200).send(renderSitemapXml());
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    res.status(200).send(getRobotsTxt());
  });

  // ------------------------------------------------------------------
  // Saran Topik dari Berita Terbaru (RSS + filter relevansi ketat).
  // ------------------------------------------------------------------
  app.get('/api/news/suggestions', async (_req: Request, res: Response) => {
    try {
      const suggestions = await fetchNewsSuggestions(getNewsProductRefs(), {
        limit: 12,
        perFeedLimit: 15,
        timeoutMs: 8000,
      });
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=900, s-maxage=1800');
      res.status(200).json({ ok: true, count: suggestions.length, suggestions });
    } catch (err) {
      console.error(
        '[news] Gagal mengambil saran berita:',
        err instanceof Error ? err.message : 'error'
      );
      res.status(502).json({
        ok: false,
        error: 'Gagal mengambil saran berita dari sumber RSS saat ini.',
        suggestions: [],
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');

    // Artikel blog di-render di server: /blog/<slug> → HTML lengkap
    // dengan <title>, meta description, Open Graph, canonical & JSON-LD.
    app.get('/blog/:slug', (req: Request, res: Response, next: () => void) => {
      const slug = String(req.params.slug ?? '').replace(/\.html$/i, '');
      const article = findCanonicalArticle(slug);
      if (!article || !fs.existsSync(indexHtml)) {
        next();
        return;
      }
      try {
        const baseHtml = fs.readFileSync(indexHtml, 'utf8');
        const html = renderArticleHtml(baseHtml, article, getSiteUrl());
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=3600');
        res.status(200).send(html);
      } catch (err) {
        console.error(
          '[blog] Gagal render artikel:',
          err instanceof Error ? err.message : 'error'
        );
        next();
      }
    });

    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        try {
          const baseHtml = fs.readFileSync(indexHtml, 'utf8');
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.status(200).send(renderSiteHtml(baseHtml, getSiteUrl()));
        } catch {
          res.sendFile(indexHtml);
        }
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NymouseX server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
