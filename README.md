# NymouseX — Public Website

Website publik NymouseX: etalase jasa digital, produk digital, blog SEO, dan
NymouseX Admin Portal (kelola produk, blog, pesan, dan backup JSON).

Berjalan di Node.js + Express (menyajikan hasil build Vite). Target deploy:
Render (Express, SSR) dan Vercel (static + serverless functions).

- Production: https://nymousex.my.id
- Blog: https://nymousex.my.id/blog
- Sitemap: https://nymousex.my.id/sitemap.xml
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
npm run build      # vite build + prerender artikel/sitemap/robots ke dist/
npm start          # menyajikan folder dist/ + API (contact, admin, blog, news)
```

Server memakai `PORT` dari environment (default `3000`) dan bind ke `0.0.0.0`.

### Script penting

| Script | Fungsi |
|---|---|
| `npm run build` | Build Vite + prerender artikel kanonik, `sitemap.xml`, `robots.txt` |
| `npm run build:web` | Build Vite saja (tanpa prerender) |
| `npm run prerender` | Prerender artikel/sitemap/robots saja |
| `npm run blog:generate` | Generate artikel harian (1 artikel/produk/hari) |
| `npm run blog:export-seed` | Export artikel seed ke `content/blog/*.md` |

## Deploy ke Render

| Setting | Nilai |
|---|---|
| Runtime | Node |
| Node version | `22` (mengikuti `.node-version`) |
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Health check path | `/` |

## Deploy ke Vercel

`vercel.json` sudah disiapkan: `buildCommand: npm run build`,
`outputDirectory: dist`, dan functions Node 22 untuk `api/admin/*` & `api/news/*`.

```bash
npx vercel@latest login
npx vercel@latest link
npx vercel@latest env add ADMIN_USERNAME production
npx vercel@latest env add ADMIN_PASSWORD production
npx vercel@latest env add ADMIN_SESSION_SECRET production
npx vercel@latest env add SITE_URL production
npx vercel@latest --prod
```

Secret **tidak pernah** ditulis di source code atau repository — isi langsung dari
dashboard/CLI Vercel.

### Environment variables

Set di dashboard Render / Vercel (**Environment**), jangan pernah di source code:

| Nama | Keterangan |
|---|---|
| `ADMIN_USERNAME` | Username Admin Portal (server-side) |
| `ADMIN_PASSWORD` | Password Admin Portal (server-side) |
| `ADMIN_SESSION_SECRET` | Kunci penanda tangan token sesi (wajib, acak & panjang) |
| `SITE_URL` | URL canonical situs, mis. `https://nymousex.my.id` |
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
(`contact` boleh berupa email atau nomor HP).

Respons:

- `400` — validasi gagal (nama/kontak/message tidak valid)
- `429` — rate limit (maks. 5 permintaan per 10 menit per IP)
- `503` — email belum dikonfigurasi (`EMAIL_NOT_CONFIGURED`)
- `502` — pengiriman email gagal
- `200` — `{ "ok": true }`

### `POST /api/admin/login` · `POST /api/admin/logout` · `GET /api/admin/session`

Autentikasi Admin **server-side**. Kredensial dibaca dari environment variable
(`ADMIN_USERNAME`, `ADMIN_PASSWORD`), tidak pernah ada di bundle frontend.
Login memverifikasi kredensial lalu membuat cookie `nymousex_admin_session`
(HttpOnly, SameSite=Lax, Secure di HTTPS, TTL 8 jam) berisi token HMAC.
Rate limit: 5 percobaan / 10 menit / IP.

### `GET /api/news/suggestions`

Saran topik dari berita terbaru (Google News RSS — legal, tanpa API key).
Server melakukan scoring relevansi **ketat** terhadap daftar produk NymouseX
(nama produk +40, keyword produk +25, topik feed +10, istilah umum +8, nada
how-to +5; ambang minimum 45). Berita yang tidak relevan dibuang, bukan dipaksakan.

### `GET /data/blog-index.json` · `GET /data/blog/<slug>.json`

Data artikel kanonik (dari `content/blog/*.md`) untuk sisi SPA. Alias
`/api/blog-index.json` dan `/api/blog/<slug>` tersedia untuk Render/Express.

## Routing

| Path | Tampilan |
|---|---|
| `/` | Halaman utama (etalase + section Artikel & Insight Terbaru) |
| `/?produk=<id>` | Halaman detail produk (bisa di-index) |
| `/blog` | Daftar semua artikel + filter kategori |
| `/blog/<slug>` | Halaman detail artikel SEO-friendly (SSR + prerender) |
| `/sitemap.xml` | Sitemap XML dinamis (semua halaman produk & artikel) |
| `/robots.txt` | robots.txt dinamis + pointer sitemap |

Routing memakai History API; `server.ts` menyediakan fallthrough ke `index.html`.
Artikel `/blog/<slug>` dirender **server-side** (Express SSR) dan **build-time**
(Vercel prerender), lengkap dengan `<title>`, meta description, Open Graph,
Twitter Card, canonical, dan JSON-LD `Article` + `BreadcrumbList`.

**NymouseX Admin Portal** tidak punya URL publik. Portal dibuka dari logo
NymouseX di navbar: **klik 3x dalam 1,5 detik** atau **tahan klik 2 detik**.
Login diverifikasi di server; sesi disimpan di cookie HttpOnly (bukan token di
`localStorage`).

## Blog, SEO & Auto-Generate

- **Sumber kebenaran artikel**: file markdown kanonik di `content/blog/*.md`
  (frontmatter YAML + isi markdown). Loader: `src/server/blogContent.ts`.
  Data di `localStorage` browser hanya *override* admin.
- **Template artikel**: 54 template (12 kategori) di `src/data/blogTemplates.ts`.
  Tiap template punya sudut pandang, struktur heading, dan frasa topik singkat
  supaya judul tetap natural (slot `{{keyword}}` memakai frasa 2–3 kata).
- **Auto keyword**: bila kolom *Kata Kunci SEO Utama* kosong, sistem membuat
  1 kata kunci utama + 3–5 long-tail (lihat `src/services/blogArticleComposer.ts`).
- **Generator harian**: `scripts/generate-daily-articles.ts` membuat **1 artikel
  unik per produk aktif per hari** (rotasi template deterministik, hindari 7 hari
  terakhir, idempoten per tanggal). Dijadwalkan GitHub Actions harian:
  `.github/workflows/auto-blog.yml` (cron `15 6 * * *` = 13:15 WIB). Volume
  sengaja dibatasi agar tidak memicu penalti *Scaled Content Abuse* Google.
- **Panel berita**: di tab *Kelola Blog (SEO & AI)* → *Saran Topik dari Berita
  Terbaru* dengan tombol *Buat Artikel dari Berita Ini*.
- **Auto-Generate Landing Page** menghasilkan blok Scalev dinamis dari input
  (Judul/Deskripsi/Harga/Link), URL di-sanitasi (`sanitizeExternalUrl`), harga
  promo/coret + bonus dihitung logis, serta Q&A/FAQ otomatis per produk.

## Catatan reviews

Halaman ulasan hanya menampilkan review **terverifikasi**. Data demo tidak disertakan;
`REVIEWS_DATA` di `src/data/reviewsData.ts` sengaja dikosongkan sampai tersedia sumber
resmi. Ulasan yang dikirim lewat form hanya disimpan di `localStorage` browser
pengguna dan **tidak** dihitung sebagai ulasan terverifikasi.

## Struktur penting

- `server.ts` — Express, static `dist/`, endpoint `/api/contact`, auth admin, blog, news, sitemap/robots, SSR artikel
- `src/server/` — modul server: `adminAuth`, `blogContent`, `articleRenderer`, `seoRoutes`, `newsService`, `siteConfig`
- `scripts/prerender.ts` — prerender artikel + sitemap + robots saat build
- `scripts/generate-daily-articles.ts` — generator artikel harian (dipakai GitHub Actions)
- `vite.config.ts` — build config; plugin `copy-unbundled-src-assets` menyalin
  `src/assets` ke `dist/src/assets` supaya URL `/src/assets/images/...` tetap resolve
- `src/App.tsx` — routing halaman, state admin, tema dual (Bulan/Malam & Matahari/Siang)
- `src/components/AdminDashboard.tsx` — tab admin (Auto-Generate, Produk, Blog, Pesan, Backup)
- `src/components/AdminBlogManager.tsx` — AI Blog Generator, editor, panel berita, impor arsip
- `src/services/blogArticleComposer.ts` — composer artikel (dipakai Admin + generator harian)
- `src/components/BlogHomeSection.tsx` / `BlogListView.tsx` / `BlogArticleView.tsx` — sisi publik blog
- `src/data/checkoutConfig.ts` — URL checkout Lynk.id
- `src/data/reviewsData.ts` — data ulasan terverifikasi (kosong)
