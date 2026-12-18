# NymouseX Public Website

Website publik NymouseX berbasis React + Vite di frontend dan Express di backend.
Frontend dan API dijalankan dalam satu Node Web Service.

## Lokal

Prasyarat: Node.js 22.x dan npm 10+.

```bash
npm install
npm run lint
npm run build
npm start
```

`npm start` menjalankan `server.ts` melalui `tsx`. Dalam mode production, Express
menyajikan folder `dist` dan menyediakan endpoint `POST /api/contact`.

## Render Web Service

- Runtime: Node
- Node version: 22 (dari `.node-version` dan `engines`)
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Port: Render meninject `PORT`; server bind ke `0.0.0.0`
- Health check opsional: `GET /`

## Environment variables

Nama-nama berikut dipakai oleh backend. Jangan commit nilainya.

- `CONTACT_RECEIVER_EMAIL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

Jika tidak ada konfigurasi email, `POST /api/contact` mengembalikan HTTP 503
`EMAIL_NOT_CONFIGURED` dan tidak mengirim email.

## Catatan aset

Plugin `copy-unbundled-src-assets` di `vite.config.ts` menyalin `src/assets`
ke `dist/src/assets` setelah build. Jangan dihapus: beberapa gambar produk
dirujuk dengan URL root-relative `/src/assets/images/...`.
