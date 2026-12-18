/**
 * GET /api/news/suggestions — saran topik dari berita terbaru.
 *
 * RSS legal (Google News RSS) + filter relevansi KETAT terhadap daftar
 * produk NymouseX. Berita yang tidak relevan dibuang di server.
 */

import { fetchNewsSuggestions } from '../../src/server/newsService.js';
import { getNewsProductRefs } from '../../src/server/siteConfig.js';
import type { VercelLikeRequest, VercelLikeResponse } from '../_types.js';

export default async function handler(
  _req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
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
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(502).json({
      ok: false,
      error: 'Gagal mengambil saran berita dari sumber RSS saat ini.',
      suggestions: [],
    });
  }
}
