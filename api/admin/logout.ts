/**
 * POST /api/admin/logout — hapus cookie sesi admin.
 */

import { SESSION_COOKIE } from '../../src/server/adminAuth.js';
import type { VercelLikeRequest, VercelLikeResponse } from '../_types.js';

export default function handler(_req: VercelLikeRequest, res: VercelLikeResponse): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
  res.status(200).json({ ok: true });
}
