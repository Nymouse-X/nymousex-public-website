---
title: "Cara Install Getting Over It di Linux Tanpa Wine"
slug: "cara-install-getting-over-it-di-linux-tanpa-wine"
excerpt: "Ingin bermain Getting Over It with Bennett Foddy di Ubuntu atau distro Linux lain tanpa repot konfigurasi Wine manual? Ini langkah ringkas memakai Steam Proton & versi native."
metaTitle: "Cara Install Getting Over It di Linux Tanpa Wine (Praktis)"
metaDescription: "Tutorial mudah install dan menjalankan game Getting Over It di Linux Ubuntu tanpa setting Wine manual menggunakan Steam Play Proton atau build Linux native."
keywords:
  - "getting over it linux"
  - "install game linux tanpa wine"
  - "steam proton ubuntu"
  - "gaming linux"
category: "Arsip & Linux"
templateId: "tutorial"
relatedProductId: "ai-money-blueprint"
ctaBoxTitle: "Ubah Hobi Tech & Konten Gaming Jadi Produk Digital?"
ctaBoxDescription: "Banyak kreator memulai dari tutorial sederhana lalu membangun penghasilan dari produk digital. Pelajari blueprint lengkapnya dari nol di AI Money Blueprint."
ctaBoxButtonLabel: "Pelajari AI Money Blueprint"
publishedAt: "2025-10-28T09:30:00.000Z"
updatedAt: "2025-10-28T09:30:00.000Z"
views: 152
readTimeMinutes: 2
isFeatured: false
---

## Bermain Getting Over It di Linux Tanpa Setting Wine Manual

Banyak pengguna Linux mengira menjalankan game Windows harus selalu mengotak-atik konfigurasi **Wine** atau **Winetricks** secara manual. Padahal, untuk *Getting Over It with Bennett Foddy*, Anda bisa menjalankannya jauh lebih mulus tanpa install Wine terpisah.

## Metode 1: Menggunakan Steam Play (Proton Terintegrasi)

Steam sudah menyertakan lapisan kompatibilitas Proton secara bawaan sehingga Anda tidak perlu mengunduh atau mengonfigurasi Wine manual di sistem Linux Anda.

- Install Steam langsung dari repositori resmi Ubuntu:

```bash
sudo apt update && sudo apt install steam -y
```

- Buka Steam dan login ke akun Anda.
- Masuk ke **Steam → Settings → Compatibility**.
- Aktifkan opsi **Enable Steam Play for all other titles**, lalu pilih versi Proton terbaru (misalnya Proton Experimental).
- Restart Steam, lalu klik **Install** pada *Getting Over It* di Library Anda.

## Metode 2: Menggunakan Build Native dari Humble / Itch.io

Jika Anda membeli game dari Humble Bundle atau Itch.io yang menyertakan arsip Linux:

- Ekstrak file `.zip` atau `.tar.gz` hasil unduhan ke folder `~/Games`.
- Berikan izin eksekusi pada file binary game lewat terminal:

```bash
chmod +x GettingOverIt.x86_64
./GettingOverIt.x86_64
```

### Tips Agar Gerakan Mouse Lebih Presisi

Matikan **Mouse Acceleration** di pengaturan Mouse & Touchpad Linux agar ayunan palu terasa konsisten dan tidak meleset saat memanjat tebing.
