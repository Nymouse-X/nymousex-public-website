/**
 * GET /api/admin/session — cek apakah cookie sesi admin masih valid.
 */

import {
  extractSessionToken,
  verifyAdminSessionToken,
} from '../../src/server/adminAuth.js';
import type { VercelLikeRequest, VercelLikeResponse } from '../_types.js';

export default function handler(req: VercelLikeRequest, res: VercelLikeResponse): void {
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
}
