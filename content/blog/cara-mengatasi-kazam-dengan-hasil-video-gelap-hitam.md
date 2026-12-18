---
title: "Cara Mengatasi Kazam Dengan Hasil Video Gelap/Hitam"
slug: "cara-mengatasi-kazam-dengan-hasil-video-gelap-hitam"
excerpt: "Rekaman layar Kazam di Ubuntu menghasilkan layar hitam atau gelap saat diputar? Ikuti panduan cepat mengatasi bug Wayland dan codec video agar rekaman kembali jernih."
metaTitle: "Cara Mengatasi Kazam Hasil Video Gelap/Hitam di Ubuntu Linux"
metaDescription: "Panduan praktis mengatasi hasil rekaman Kazam yang gelap atau hitam di Ubuntu Linux dengan beralih ke sesi Xorg dan pengaturan format VP8/MP4 yang tepat."
keywords:
  - "kazam layar hitam"
  - "kazam ubuntu"
  - "screen recorder linux"
  - "wayland xorg ubuntu"
category: "Arsip & Linux"
templateId: "tutorial"
relatedProductId: "claude-motion-graphic"
ctaBoxTitle: "Ingin Video Tutorial & Konten Edukasi Naik Kelas dengan AI?"
ctaBoxDescription: "Pelajari cara mengubah rekaman layar atau naskah narasi menjadi video motion graphic tajam hingga 4K menggunakan alur kerja Claude tanpa perlu After Effects rumit."
ctaBoxButtonLabel: "Lihat Panduan Motion Graphic Claude"
publishedAt: "2025-11-12T08:00:00.000Z"
updatedAt: "2025-11-12T08:00:00.000Z"
views: 184
readTimeMinutes: 2
isFeatured: false
---

## Kenapa Hasil Rekaman Kazam Jadi Gelap atau Hitam?

Jika Anda baru saja merekam tutorial di Ubuntu menggunakan **Kazam** lalu hasil videonya hanya menampilkan layar hitam (padahal suara masuk normal), penyebab paling umumnya adalah sesi display **Wayland** yang aktif secara default di Ubuntu versi modern.

Kazam dirancang untuk bekerja optimal pada **X11 (Xorg)**, bukan Wayland. Selain itu, pemilihan codec video tertentu juga kadang tidak langsung terbaca oleh pemutar video bawaan.

## Langkah 1: Beralih dari Wayland ke Sesi Ubuntu on Xorg

Cara paling cepat dan stabil untuk memperbaiki layar hitam pada Kazam adalah login menggunakan sesi Xorg:

- Simpan pekerjaan Anda lalu klik **Log Out** dari menu kanan atas Ubuntu.
- Di layar login, klik nama akun Anda (jangan langsung masukkan password).
- Klik ikon **roda gigi (Settings)** di sudut kanan bawah layar.
- Pilih opsi **Ubuntu on Xorg**, lalu login seperti biasa.

## Langkah 2: Pastikan Format Video di Kazam Sudah Tepat

Setelah masuk ke sesi Xorg, buka Kazam lalu atur preferensi output agar kompatibel di semua perangkat maupun software editing:

- Buka menu **File → Preferences** di Kazam.
- Masuk ke tab **Screencast**.
- Ubah **Record with** menjadi **MP4 (H264)** agar mudah diputar dan diedit tanpa konversi ulang.

### Verifikasi Cepat Lewat Terminal

Jika ingin memastikan sesi yang aktif sudah X11, jalankan perintah berikut di terminal:

```bash
echo $XDG_SESSION_TYPE
```

Jika output menampilkan `x11`, coba rekam layar 5 detik dengan Kazam. Hasil video seharusnya langsung tampil jernih tanpa layar hitam.

> Tips Kreator: Setelah rekaman layar jernih, Anda bisa menggabungkannya dengan alur animasi dan motion graphic otomatis agar video tutorial terlihat jauh lebih profesional.
