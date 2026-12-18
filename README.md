# NymouseX — Public Website

Website publik NymouseX: etalase jasa digital & produk digital.
Berjalan di Node.js + Express (menyajikan hasil build Vite) dan di-deploy ke Render.

- Production: https://nymousex.my.id
- Render service: `nymousex-public-website`

## Requirements

- Node.js `22.12.0`–`<23` (lihat `.node-version`)
- npm `>=10`

## Menjalankan secara lokal

```bash
npm install
npm run dev        # mode pengembangan (Vite + Express)
```

Build & jalankan versi produksi:

```bash
npm run build
npm start          # menyajikan folder dist/ + API /api/contact
```

Server memakai `PORT` dari environment (default `3000`) dan bind ke `0.0.0.0`.

## Deploy ke Render

| Setting | Nilai |
|---|---|
| Runtime | Node |
| Node version | `22` (mengikuti `.node-version`) |
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Health check path | `/` |

### Environment variables

Set di dashboard Render (**Environment**), jangan pernah di source code:

| Nama | Keterangan |
|---|---|
| `CONTACT_RECEIVER_EMAIL` | Email tujuan penerima form kontak (wajib) |
| `SMTP_HOST` | Host SMTP, mis. `smtp.gmail.com` |
| `SMTP_PORT` | Port SMTP, mis. `465` |
| `SMTP_USER` | Username SMTP |
| `SMTP_PASS` | Password SMTP |
| `RESEND_API_KEY` | API key Resend (alternatif SMTP) |
| `RESEND_FROM_EMAIL` | Email/domain pengirim yang sudah diverifikasi di Resend |

`SMTP_*` dan `RESEND_*` memakai salah satu saja. Jika `CONTACT_RECEIVER_EMAIL` belum diisi,
endpoint `/api/contact` merespons `503 EMAIL_NOT_CONFIGURED`.

## API

### `POST /api/contact`

Body JSON: `{ "name": string, "contact": string, "message": string }`
(`contact` boleh berupa email atau nomor WhatsApp).

Respons:

- `400` — validasi gagal (nama/kontak/message tidak valid)
- `429` — rate limit (maks. 5 permintaan per 10 menit per IP)
- `503` — email belum dikonfigurasi (`EMAIL_NOT_CONFIGURED`)
- `502` — pengiriman email gagal
- `200` — `{ "ok": true }`

## Catatan reviews

Halaman ulasan hanya menampilkan review **terverifikasi**. Data demo tidak disertakan;
`REVIEWS_DATA` di `src/data/reviewsData.ts` sengaja dikosongkan sampai tersedia sumber
resmi. Ulasan yang dikirim lewat form hanya disimpan di `localStorage` browser
pengguna dan **tidak** dihitung sebagai ulasan terverifikasi.

## Struktur penting

- `server.ts` — Express, static `dist/`, endpoint `/api/contact`
- `vite.config.ts` — build config; plugin `copy-unbundled-src-assets` menyalin
  `src/assets` ke `dist/src/assets` supaya URL `/src/assets/images/...` tetap resolve
- `src/data/checkoutConfig.ts` — URL checkout Lynk.id
- `src/data/reviewsData.ts` — data ulasan terverifikasi (kosong)
