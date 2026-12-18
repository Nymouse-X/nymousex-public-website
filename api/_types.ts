/**
 * Tipe minimal untuk Node-style handler Vercel.
 * Sengaja tanpa dependensi `@vercel/node` agar repo tetap ringan.
 */
export interface VercelLikeRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

export interface VercelLikeResponse {
  status(code: number): VercelLikeResponse;
  json(payload: unknown): void;
  setHeader(name: string, value: string | string[]): void;
  end(data?: string): void;
}
