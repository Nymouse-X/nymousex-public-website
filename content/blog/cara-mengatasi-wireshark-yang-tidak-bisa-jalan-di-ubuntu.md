---
title: "Cara Mengatasi Wireshark yang Tidak Bisa Jalan di Ubuntu"
slug: "cara-mengatasi-wireshark-yang-tidak-bisa-jalan-di-ubuntu"
excerpt: "Wireshark menampilkan error \"Couldn't run /usr/bin/dumpcap\" atau interface jaringan kosong di Ubuntu? Ini solusi aman menambahkan user ke grup wireshark tanpa root penuh."
metaTitle: "Cara Mengatasi Wireshark Tidak Bisa Jalan di Ubuntu (Dumpcap Fix)"
metaDescription: "Solusi cepat mengatasi Wireshark error dumpcap dan interface jaringan kosong di Ubuntu dengan dpkg-reconfigure wireshark-common dan grup wireshark."
keywords:
  - "wireshark ubuntu error"
  - "dumpcap permission ubuntu"
  - "wireshark tidak ada interface"
  - "jaringan ubuntu"
category: "Arsip & Linux"
templateId: "tutorial"
relatedProductId: "ai-money-blueprint"
ctaBoxTitle: "Ingin Mulai Monetisasi Skill Teknis & Tutorial Menjadi Produk Digital?"
ctaBoxDescription: "Pengetahuan teknis yang sering dicari orang seperti tutorial Linux, otomasi, dan AI bisa dikemas menjadi e-book atau template bernilai jual tinggi."
ctaBoxButtonLabel: "Buka AI Money Blueprint"
publishedAt: "2025-09-29T11:00:00.000Z"
updatedAt: "2025-09-29T11:00:00.000Z"
views: 168
readTimeMinutes: 2
isFeatured: false
---

## Penyebab Wireshark Gagal Menangkap Paket di Ubuntu

Saat pertama kali membuka **Wireshark** di Ubuntu menggunakan user biasa (non-root), sering muncul pesan error *“Couldn't run /usr/bin/dumpcap in child process: Permission denied”* atau daftar interface (eth0/wlan0) kosong sama sekali.

Hal ini terjadi karena alasan keamanan Linux: menangkap paket jaringan membutuhkan hak akses khusus pada binary `dumpcap`.

## Langkah 1: Konfigurasi Ulang Paket wireshark-common

Jalankan perintah berikut di terminal Ubuntu Anda:

```bash
sudo dpkg-reconfigure wireshark-common
```

Saat jendela dialog muncul dengan pertanyaan **“Should non-superusers be able to capture packets?”**, pilih **Yes** lalu tekan Enter.

## Langkah 2: Masukkan User Anda ke Grup wireshark

Selanjutnya, tambahkan akun Linux Anda ke dalam grup `wireshark` agar tidak perlu menjalankan aplikasi dengan `sudo`:

```bash
sudo usermod -aG wireshark $USER
```

## Langkah 3: Terapkan Perubahan Grup

Agar izin grup baru langsung aktif:

- **Log out** lalu **Log in** kembali ke sesi Ubuntu Anda (atau restart komputer).
- Buka kembali Wireshark dari menu aplikasi.
- Pastikan daftar interface seperti `wlp...` atau `enp...` sudah tampil dan bisa diklik untuk memulai capture.

### Verifikasi Cepat

Ketik perintah `groups` di terminal. Jika kata `wireshark` sudah tercantum, maka konfigurasi izin sudah berhasil.
