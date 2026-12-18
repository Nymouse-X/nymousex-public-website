# NymouseX — Public Website

Website publik NymouseX: etalase jasa digital, produk digital, blog SEO, dan
NymouseX Admin Portal (kelola produk, blog, pesan, dan backup JSON).

Berjalan di Node.js + Express (menyajikan hasil build Vite) dan di-deploy ke Render.

- Production: https://nymousex.my.id
- Blog: https://nymousex.my.id/blog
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
| `VITE_BLOG_GENERATOR_API` | Opsional. URL endpoint generator artikel (harus publik, tanpa secret) |
| `VITE_LANDING_GENERATOR_API` | Opsional. URL endpoint generator landing page |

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

## Routing

| Path | Tampilan |
|---|---|
| `/` | Halaman utama (etalase + section Artikel & Insight Terbaru) |
| `/blog` | Daftar semua artikel + filter kategori |
| `/blog/<slug>` | Halaman detail artikel SEO-friendly |

Routing memakai History API; `server.ts` sudah menyediakan fallthrough ke `index.html`
untuk semua path di atas.

**NymouseX Admin Portal** tidak punya URL publik. Portal dibuka dari tombol tema di
navbar: **double-click** (dua klik dalam 360 ms) atau **tahan klik** 650 ms pada tombol
tema. Setelah masuk, sesi login tersimpan di `localStorage` browser.

## Blog & Admin Portal

- Sumber data blog: `src/data/blogStore.ts` (seed artikel awal + arsip Linux/Ubuntu),
  disimpan di `localStorage` browser dengan key `nymousex-blog-articles-v1`.
- AI Blog Generator & Landing Page Generator berjalan **client-side** tanpa API key.
  Bila `VITE_BLOG_GENERATOR_API` / `VITE_LANDING_GENERATOR_API` diisi, generator
  memanggil endpoint tersebut dan memakai respons server sebagai fallback utama.
- Produk, artikel, statistik klik, pesan masuk, dan pengaturan admin disimpan di
  `localStorage` browser. **Backup JSON** di tab *Backup JSON & Pengaturan* sudah
  menyertakan `articles`, sehingga arsip blog ikut aman saat export/import.
- **Catatan keamanan:** login Admin Portal saat ini diverifikasi di sisi browser
  (kredensial berada di bundle klien). Ini cocok untuk penggunaan personal, tetapi
  **bukan** kontrol akses yang aman untuk publik — credential tersebut dapat dibaca
  siapa pun dari bundle/JS repository. Untuk produksi yang butuh proteksi kuat,
  ganti dengan autentikasi sisi server.

## Catatan reviews

Halaman ulasan hanya menampilkan review **terverifikasi**. Data demo tidak disertakan;
`REVIEWS_DATA` di `src/data/reviewsData.ts` sengaja dikosongkan sampai tersedia sumber
resmi. Ulasan yang dikirim lewat form hanya disimpan di `localStorage` browser
pengguna dan **tidak** dihitung sebagai ulasan terverifikasi.

## Struktur penting

- `server.ts` — Express, static `dist/`, endpoint `/api/contact`
- `vite.config.ts` — build config; plugin `copy-unbundled-src-assets` menyalin
  `src/assets` ke `dist/src/assets` supaya URL `/src/assets/images/...` tetap resolve
- `src/App.tsx` — routing halaman, state admin, tema dual (Bulan/Malam & Matahari/Siang)
- `src/components/AdminDashboard.tsx` — tab admin (Auto-Generate, Produk, Blog, Pesan, Backup)
- `src/components/AdminBlogManager.tsx` — AI Blog Generator, editor, dan impor arsip
- `src/components/BlogHomeSection.tsx` / `BlogListView.tsx` / `BlogArticleView.tsx` — sisi publik blog
- `src/data/checkoutConfig.ts` — URL checkout Lynk.id
- `src/data/reviewsData.ts` — data ulasan terverifikasi (kosong)
