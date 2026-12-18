/**
 * GET /api/admin/config — status konfigurasi auth Admin (Vercel Function).
 *
 * Tidak membocorkan kredensial; hanya melaporkan apakah environment variable
 * ADMIN_USERNAME / ADMIN_PASSWORD sudah diisi.
 */

import { isAdminAuthConfigured } from '../../src/server/adminAuth.js';
import type { VercelLikeRequest, VercelLikeResponse } from '../_types.js';

export default function handler(req: VercelLikeRequest, res: VercelLikeResponse): void {
  if ((req.method ?? 'GET').toUpperCase() !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
    return;
  }
  res.status(200).json({ ok: true, configured: isAdminAuthConfigured() });
}
