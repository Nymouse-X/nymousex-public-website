import { BlogArticle, estimateReadTimeMinutes } from './blogTypes';

export const BLOG_STORAGE_KEY = 'nymousex-blog-articles-v1';

export function buildArchiveLinuxArticles(): BlogArticle[] {
  const archiveItems: Omit<BlogArticle, 'readTimeMinutes'>[] = [
    {
      id: 'archive-kazam-hitam',
      title: 'Cara Mengatasi Kazam Dengan Hasil Video Gelap/Hitam',
      slug: 'cara-mengatasi-kazam-dengan-hasil-video-gelap-hitam',
      excerpt:
        'Rekaman layar Kazam di Ubuntu menghasilkan layar hitam atau gelap saat diputar? Ikuti panduan cepat mengatasi bug Wayland dan codec video agar rekaman kembali jernih.',
      metaTitle: 'Cara Mengatasi Kazam Hasil Video Gelap/Hitam di Ubuntu Linux',
      metaDescription:
        'Panduan praktis mengatasi hasil rekaman Kazam yang gelap atau hitam di Ubuntu Linux dengan beralih ke sesi Xorg dan pengaturan format VP8/MP4 yang tepat.',
      keywords: ['kazam layar hitam', 'kazam ubuntu', 'screen recorder linux', 'wayland xorg ubuntu'],
      category: 'Arsip & Linux',
      status: 'published',
      templateType: 'tutorial',
      contentMarkdown: `## Kenapa Hasil Rekaman Kazam Jadi Gelap atau Hitam?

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

\`\`\`bash
echo $XDG_SESSION_TYPE
\`\`\`

Jika output menampilkan \`x11\`, coba rekam layar 5 detik dengan Kazam. Hasil video seharusnya langsung tampil jernih tanpa layar hitam.

> Tips Kreator: Setelah rekaman layar jernih, Anda bisa menggabungkannya dengan alur animasi dan motion graphic otomatis agar video tutorial terlihat jauh lebih profesional.`,
      ctaBoxTitle: 'Ingin Video Tutorial & Konten Edukasi Naik Kelas dengan AI?',
      ctaBoxDescription:
        'Pelajari cara mengubah rekaman layar atau naskah narasi menjadi video motion graphic tajam hingga 4K menggunakan alur kerja Claude tanpa perlu After Effects rumit.',
      ctaBoxButtonLabel: 'Lihat Panduan Motion Graphic Claude',
      relatedProductId: 'claude-motion-graphic',
      views: 184,
      publishedAt: '2025-11-12T08:00:00.000Z',
      updatedAt: '2025-11-12T08:00:00.000Z',
      isArchiveImport: true,
    },
    {
      id: 'archive-getting-over-it-linux',
      title: 'Cara Install Getting Over It di Linux Tanpa Wine',
      slug: 'cara-install-getting-over-it-di-linux-tanpa-wine',
      excerpt:
        'Ingin bermain Getting Over It with Bennett Foddy di Ubuntu atau distro Linux lain tanpa repot konfigurasi Wine manual? Ini langkah ringkas memakai Steam Proton & versi native.',
      metaTitle: 'Cara Install Getting Over It di Linux Tanpa Wine (Praktis)',
      metaDescription:
        'Tutorial mudah install dan menjalankan game Getting Over It di Linux Ubuntu tanpa setting Wine manual menggunakan Steam Play Proton atau build Linux native.',
      keywords: ['getting over it linux', 'install game linux tanpa wine', 'steam proton ubuntu', 'gaming linux'],
      category: 'Arsip & Linux',
      status: 'published',
      templateType: 'tutorial',
      contentMarkdown: `## Bermain Getting Over It di Linux Tanpa Setting Wine Manual

Banyak pengguna Linux mengira menjalankan game Windows harus selalu mengotak-atik konfigurasi **Wine** atau **Winetricks** secara manual. Padahal, untuk *Getting Over It with Bennett Foddy*, Anda bisa menjalankannya jauh lebih mulus tanpa install Wine terpisah.

## Metode 1: Menggunakan Steam Play (Proton Terintegrasi)

Steam sudah menyertakan lapisan kompatibilitas Proton secara bawaan sehingga Anda tidak perlu mengunduh atau mengonfigurasi Wine manual di sistem Linux Anda.

- Install Steam langsung dari repositori resmi Ubuntu:

\`\`\`bash
sudo apt update && sudo apt install steam -y
\`\`\`

- Buka Steam dan login ke akun Anda.
- Masuk ke **Steam → Settings → Compatibility**.
- Aktifkan opsi **Enable Steam Play for all other titles**, lalu pilih versi Proton terbaru (misalnya Proton Experimental).
- Restart Steam, lalu klik **Install** pada *Getting Over It* di Library Anda.

## Metode 2: Menggunakan Build Native dari Humble / Itch.io

Jika Anda membeli game dari Humble Bundle atau Itch.io yang menyertakan arsip Linux:

- Ekstrak file \`.zip\` atau \`.tar.gz\` hasil unduhan ke folder \`~/Games\`.
- Berikan izin eksekusi pada file binary game lewat terminal:

\`\`\`bash
chmod +x GettingOverIt.x86_64
./GettingOverIt.x86_64
\`\`\`

### Tips Agar Gerakan Mouse Lebih Presisi

Matikan **Mouse Acceleration** di pengaturan Mouse & Touchpad Linux agar ayunan palu terasa konsisten dan tidak meleset saat memanjat tebing.`,
      ctaBoxTitle: 'Ubah Hobi Tech & Konten Gaming Jadi Produk Digital?',
      ctaBoxDescription:
        'Banyak kreator memulai dari tutorial sederhana lalu membangun penghasilan dari produk digital. Pelajari blueprint lengkapnya dari nol di AI Money Blueprint.',
      ctaBoxButtonLabel: 'Pelajari AI Money Blueprint',
      relatedProductId: 'ai-money-blueprint',
      views: 152,
      publishedAt: '2025-10-28T09:30:00.000Z',
      updatedAt: '2025-10-28T09:30:00.000Z',
      isArchiveImport: true,
    },
    {
      id: 'archive-spotify-linux-snap',
      title: 'Cara Install Spotify di OS Linux dengan Snap',
      slug: 'cara-install-spotify-di-os-linux-dengan-snap',
      excerpt:
        'Cara tercepat memasang aplikasi Spotify resmi di Ubuntu, Debian, atau Linux Mint hanya dengan satu baris perintah Snap agar selalu mendapat pembaruan otomatis.',
      metaTitle: 'Cara Install Spotify di OS Linux dengan Snap (1 Baris Perintah)',
      metaDescription:
        'Langkah cepat install Spotify resmi di Ubuntu dan distro Linux lainnya menggunakan Snapd lengkap dengan cara verifikasi dan troubleshooting.',
      keywords: ['install spotify linux', 'spotify snap ubuntu', 'cara pasang spotify ubuntu', 'tutorial linux'],
      category: 'Arsip & Linux',
      status: 'published',
      templateType: 'tutorial',
      contentMarkdown: `## Kenapa Memilih Snap untuk Install Spotify di Linux?

Spotify merilis paket resmi yang dikelola langsung melalui **Snap Store**. Kelebihannya, semua dependensi sudah terbungkus rapi sehingga tidak bentrok dengan library sistem dan selalu otomatis ter-update ke versi terbaru.

## Langkah 1: Pastikan Snapd Sudah Terpasang

Di Ubuntu 18.04 ke atas, \`snapd\` biasanya sudah aktif secara default. Jika belum (misalnya di Debian atau Linux Mint), jalankan perintah berikut:

\`\`\`bash
sudo apt update
sudo apt install snapd -y
\`\`\`

## Langkah 2: Install Spotify Lewat Terminal

Cukup jalankan satu baris perintah ini untuk mengunduh dan memasang aplikasi Spotify resmi:

\`\`\`bash
sudo snap install spotify
\`\`\`

Tunggu proses pengunduhan selesai. Setelah berhasil, ikon **Spotify** akan langsung muncul di daftar aplikasi desktop Anda.

### Cara Menjalankan atau Menghapus Lewat Terminal

- Jalankan langsung: ketik \`spotify\` di terminal.
- Update manual jika diperlukan: \`sudo snap refresh spotify\`
- Hapus aplikasi secara bersih: \`sudo snap remove spotify\`

> Pro Tip: Sambil mendengarkan playlist fokus di Spotify, Anda bisa memanfaatkan tools AI premium untuk riset ide, menulis konten, dan membangun aset digital harian lebih cepat.`,
      ctaBoxTitle: 'Butuh Akses Tools AI Premium untuk Kerja Lebih Produktif?',
      ctaBoxDescription:
        'Cek paket langganan Google Gemini Pro + Imagen 4 & Veo 3 untuk membantu riset, penulisan, coding, hingga produksi visual tanpa cepat mentok limit.',
      ctaBoxButtonLabel: 'Lihat Paket Google Gemini',
      relatedProductId: 'google-gemini-1m',
      views: 219,
      publishedAt: '2025-10-14T10:15:00.000Z',
      updatedAt: '2025-10-14T10:15:00.000Z',
      isArchiveImport: true,
    },
    {
      id: 'archive-wireshark-ubuntu',
      title: 'Cara Mengatasi Wireshark yang Tidak Bisa Jalan di Ubuntu',
      slug: 'cara-mengatasi-wireshark-yang-tidak-bisa-jalan-di-ubuntu',
      excerpt:
        'Wireshark menampilkan error "Couldn\'t run /usr/bin/dumpcap" atau interface jaringan kosong di Ubuntu? Ini solusi aman menambahkan user ke grup wireshark tanpa root penuh.',
      metaTitle: 'Cara Mengatasi Wireshark Tidak Bisa Jalan di Ubuntu (Dumpcap Fix)',
      metaDescription:
        'Solusi cepat mengatasi Wireshark error dumpcap dan interface jaringan kosong di Ubuntu dengan dpkg-reconfigure wireshark-common dan grup wireshark.',
      keywords: ['wireshark ubuntu error', 'dumpcap permission ubuntu', 'wireshark tidak ada interface', 'jaringan ubuntu'],
      category: 'Arsip & Linux',
      status: 'published',
      templateType: 'tutorial',
      contentMarkdown: `## Penyebab Wireshark Gagal Menangkap Paket di Ubuntu

Saat pertama kali membuka **Wireshark** di Ubuntu menggunakan user biasa (non-root), sering muncul pesan error *“Couldn't run /usr/bin/dumpcap in child process: Permission denied”* atau daftar interface (eth0/wlan0) kosong sama sekali.

Hal ini terjadi karena alasan keamanan Linux: menangkap paket jaringan membutuhkan hak akses khusus pada binary \`dumpcap\`.

## Langkah 1: Konfigurasi Ulang Paket wireshark-common

Jalankan perintah berikut di terminal Ubuntu Anda:

\`\`\`bash
sudo dpkg-reconfigure wireshark-common
\`\`\`

Saat jendela dialog muncul dengan pertanyaan **“Should non-superusers be able to capture packets?”**, pilih **Yes** lalu tekan Enter.

## Langkah 2: Masukkan User Anda ke Grup wireshark

Selanjutnya, tambahkan akun Linux Anda ke dalam grup \`wireshark\` agar tidak perlu menjalankan aplikasi dengan \`sudo\`:

\`\`\`bash
sudo usermod -aG wireshark $USER
\`\`\`

## Langkah 3: Terapkan Perubahan Grup

Agar izin grup baru langsung aktif:

- **Log out** lalu **Log in** kembali ke sesi Ubuntu Anda (atau restart komputer).
- Buka kembali Wireshark dari menu aplikasi.
- Pastikan daftar interface seperti \`wlp...\` atau \`enp...\` sudah tampil dan bisa diklik untuk memulai capture.

### Verifikasi Cepat

Ketik perintah \`groups\` di terminal. Jika kata \`wireshark\` sudah tercantum, maka konfigurasi izin sudah berhasil.`,
      ctaBoxTitle: 'Ingin Mulai Monetisasi Skill Teknis & Tutorial Menjadi Produk Digital?',
      ctaBoxDescription:
        'Pengetahuan teknis yang sering dicari orang seperti tutorial Linux, otomasi, dan AI bisa dikemas menjadi e-book atau template bernilai jual tinggi.',
      ctaBoxButtonLabel: 'Buka AI Money Blueprint',
      relatedProductId: 'ai-money-blueprint',
      views: 168,
      publishedAt: '2025-09-29T11:00:00.000Z',
      updatedAt: '2025-09-29T11:00:00.000Z',
      isArchiveImport: true,
    },
    {
      id: 'archive-error-update-ubuntu',
      title: '4 Cara Mengatasi Error Update di Ubuntu',
      slug: '4-cara-mengatasi-error-update-di-ubuntu',
      excerpt:
        'Gagal menjalankan sudo apt update karena lock file, PPA rusak, atau GPG key expired? Berikut 4 solusi paling ampuh untuk membereskan error update di Ubuntu.',
      metaTitle: '4 Cara Mengatasi Error Update di Ubuntu (APT & Lock File Fix)',
      metaDescription:
        'Pelajari 4 cara paling ampuh mengatasi gagal apt update di Ubuntu mulai dari memperbaiki broken package, menghapus lock file, ganti mirror, hingga hapus PPA bermasalah.',
      keywords: ['error update ubuntu', 'sudo apt update gagal', 'fix broken package ubuntu', 'ubuntu lock file'],
      category: 'Arsip & Linux',
      status: 'published',
      templateType: 'listicle',
      contentMarkdown: `## Kenapa Perintah apt update Sering Error di Ubuntu?

Error saat menjalankan \`sudo apt update\` biasanya dipicu oleh proses update sebelumnya yang terputus, daftar repositori PPA pihak ketiga yang sudah mati, atau server mirror yang sedang lambat. Berikut **4 langkah berurutan** untuk mengatasinya.

## 1. Perbaiki Paket yang Terputus atau Rusak (Broken Packages)

Jika terminal menampilkan peringatan \`dpkg was interrupted\`, jalankan dua perintah pemulihan berikut:

\`\`\`bash
sudo dpkg --configure -a
sudo apt --fix-broken install
\`\`\`

## 2. Bersihkan Cache APT dan Muat Ulang Daftar Paket

Daftar indeks paket yang korup sering membuat \`apt update\` gagal melakukan verifikasi hash. Bersihkan lalu bangun ulang daftarnya:

\`\`\`bash
sudo rm -rf /var/lib/apt/lists/*
sudo apt clean
sudo apt update
\`\`\`

## 3. Hapus PPA Pihak Ketiga yang Menampilkan 404 Not Found

Perhatikan baris error merah di terminal Anda. Jika ada URL PPA lama yang sudah tidak mendukung versi Ubuntu Anda:

- Buka aplikasi **Software & Updates**.
- Masuk ke tab **Other Software**.
- Hilangkan centang pada PPA yang menampilkan error **404** atau **Release file**, lalu klik **Close** dan **Reload**.

## 4. Ganti Server Mirror ke Main Server atau Mirror Terdekat

Mirror lokal kadang sedang maintenance. Masih di aplikasi **Software & Updates** → tab **Ubuntu Software**, ubah kolom **Download from** menjadi **Main server** atau klik **Other → Select Best Server**, lalu jalankan kembali \`sudo apt update\`.`,
      ctaBoxTitle: 'Bangun Aset Digital & Website Profesional Bersama NymouseX',
      ctaBoxDescription:
        'Selain tutorial teknis, NymouseX menyediakan blueprint produk digital AI, paket animasi Claude, hingga panduan iklan Meta Ads berbasis data.',
      ctaBoxButtonLabel: 'Lihat Produk Unggulan NymouseX',
      relatedProductId: 'ai-money-blueprint',
      views: 246,
      publishedAt: '2025-09-18T07:45:00.000Z',
      updatedAt: '2025-09-18T07:45:00.000Z',
      isArchiveImport: true,
    },
  ];

  return archiveItems.map((item) => ({
    ...item,
    readTimeMinutes: estimateReadTimeMinutes(item.contentMarkdown),
  }));
}

export function buildSeedBlogArticles(): BlogArticle[] {
  const freshArticles: Omit<BlogArticle, 'readTimeMinutes'>[] = [
    {
      id: 'blog-panduan-produk-digital-ai-pemula',
      title: 'Panduan Membangun Produk Digital Pertama dengan AI Tanpa Skill Desain & Coding',
      slug: 'panduan-membangun-produk-digital-pertama-dengan-ai-tanpa-skill-desain-coding',
      excerpt:
        'Ingin mulai jualan e-book, prompt kit, atau template di Lynk.id tapi bingung mulai dari mana? Pelajari urutan riset, produksi, hingga peluncuran yang realistis bagi pemula.',
      metaTitle: 'Cara Membuat Produk Digital dengan AI untuk Pemula (Roadmap Lengkap)',
      metaDescription:
        'Pelajari langkah demi langkah membangun dan menjual produk digital pertama menggunakan AI tanpa skill desain atau coding, lengkap dari riset niche hingga checkout Lynk.id.',
      keywords: [
        'produk digital ai',
        'cara jualan di lynk.id',
        'ai money blueprint',
        'bisnis produk digital pemula',
      ],
      category: 'AI & Bisnis Digital',
      status: 'published',
      templateType: 'tutorial',
      coverImage: '/src/assets/images/product_ai_money_blueprint_1797542920969.jpg',
      contentMarkdown: `## Mengapa Produk Digital Jadi Model Bisnis Paling Ramah Pemula?

Berbeda dari bisnis produk fisik yang membutuhkan stok barang, gudang, dan pengiriman harian, **produk digital** dibuat satu kali namun bisa dijual berulang kali tanpa biaya produksi tambahan.

Dengan hadirnya ekosistem AI modern, hambatan klasik seperti *tidak bisa desain*, *bingung menulis materi terstruktur*, atau *tidak paham coding* kini bisa dipangkas drastis—asal Anda memiliki urutan kerja yang jelas.

## 4 Tahap Inti Merilis Produk Digital Pertama Anda

### 1. Validasi Masalah Nyata, Bukan Sekadar Ide Keren
Jangan mulai dari “saya ingin membuat e-book apa”, melainkan dari “masalah spesifik apa yang sering dikeluhkan orang setiap hari”. Semakin spesifik masalahnya, semakin mudah calon pembeli mengambil keputusan.

- Fokus pada satu hasil yang jelas (misalnya: panduan membuat konten, template pencatatan, atau checklist evaluasi iklan).
- Pastikan target pembelinya punya kebutuhan mendesak untuk menghemat waktu.

### 2. Rakit Kerangka & Produksi Materi Secara Sistematis
Gunakan AI sebagai asisten riset dan penyusun struktur bab, lalu tambahkan sentuhan praktik nyata agar isi produk Anda benar-benar daging dan tidak terasa seperti teks generik.

### 3. Kemas Penawaran dengan Halaman Detail yang Meyakinkan
Banyak produk bagus gagal terjual karena halaman penawarannya terlalu singkat. Terapkan struktur landing page konversi tinggi:

- **Headline & Pain Points** yang langsung menyentuh kendala pembaca.
- **Daftar Manfaat Konkret** agar pembaca tahu persis apa yang mereka dapatkan.
- **Bonus Pelengkap & Harga Promo** yang membuat penawaran terasa jauh lebih bernilai daripada harganya.

### 4. Distribusikan traffic Secara Konsisten ke Lynk.id
Mulai dari konten edukasi singkat di Reels/TikTok/Threads yang relevan dengan masalah produk Anda, lalu arahkan audiens yang tertarik ke halaman detail produk dan checkout Lynk.id.

> Ingin langsung mengikuti peta jalan 10 modul lengkap dari nol sampai produk siap terima order tanpa menebak-nebak? Cek panduan lengkap AI Money Blueprint di bawah ini.`,
      ctaBoxTitle: 'Siap Merilis Produk Digital Pertama Anda Minggu Ini?',
      ctaBoxDescription:
        'AI Money Blueprint menyusun 10 modul praktis dari riset niche, produksi pakai AI, hingga strategi penjualan dan bonus template siap pakai.',
      ctaBoxButtonLabel: 'Lihat Detail AI Money Blueprint',
      relatedProductId: 'ai-money-blueprint',
      views: 312,
      publishedAt: '2026-12-10T09:00:00.000Z',
      updatedAt: '2026-12-10T09:00:00.000Z',
      isFeatured: true,
    },
    {
      id: 'blog-baca-data-meta-ads-anti-boncos',
      title: 'Cara Membaca Metrik Meta Ads Agar Iklan Produk Digital Tidak Boncos',
      slug: 'cara-membaca-metrik-meta-ads-agar-iklan-produk-digital-tidak-boncos',
      excerpt:
        'Berhenti menebak-nebak saat melihat dashboard Ads Manager. Pahami 3 metrik kunci (CTR, CPC, dan konversi halaman) agar keputusan matikan atau scale iklan lebih tenang.',
      metaTitle: 'Cara Baca Data Meta Ads Anti Boncos untuk Produk Digital',
      metaDescription:
        'Panduan simpel membaca CTR, CPC, dan rasio konversi Meta Ads bagi pemula dan penjual produk digital agar budget iklan harian tetap terkontrol dan terukur.',
      keywords: ['belajar meta ads', 'cara baca data iklan', 'meta ads reset', 'iklan produk digital'],
      category: 'Ads & Growth',
      status: 'published',
      templateType: 'case-study',
      coverImage: '/src/assets/images/meta_ads_cover_1797557542183.jpg',
      contentMarkdown: `## Kesalahan Terbesar Pengiklan Pemula di Meta Ads

Saat menjalankan iklan produk digital dengan budget harian kecil, kebanyakan pemula langsung panik ketika 6 jam pertama belum ada penjualan—lalu buru-buru mematikan iklan atau mengganti semuanya sekaligus.

Padahal, setiap angka di kolom Ads Manager sedang memberi tahu **di titik mana funnel Anda bocor**.

## 3 Lapisan Metrik yang Wajib Anda Cek Berurutan

### 1. Lapisan Perhatian (CTR Link Click-Through Rate)
Jika orang melihat iklan Anda tapi jarang yang mengklik, masalahnya ada di **hook visual atau headline iklan**. Jangan dulu menyalahkan produknya—perbaiki 3 detik pertama video atau gambar penawaran Anda.

### 2. Lapisan Biaya Traffic (CPC & Landing Page View)
Pastikan rasio orang yang mengklik iklan dan benar-benar sampai memuat halaman tujuan cukup sehat. Jika klik mahal, cek kembali relevansi audiens dan kejelasan janji di caption iklan.

### 3. Lapisan Konversi Penawaran (Checkout & Closing)
Jika klik sudah banyak dan murah tetapi belum ada yang beli, berarti fokus perbaikan ada di **halaman penawaran**: perjelas manfaat, tambahkan bukti sosial, dan buat harga promo serta tombol belinya kontras dan mudah dijangkau.

## Checklist Evaluasi Harian 5 Menit

- Catat metrik harian secara konsisten sebelum mengambil keputusan.
- Ubah satu variabel saja saat testing (misal: ganti kreatif dulu, jangan ganti audiens bersamaan).
- Pertahankan kampanye yang menghasilkan biaya klik sehat sambil memperbaiki halaman konversinya.`,
      ctaBoxTitle: 'Ingin Kerangka Lengkap Membaca Kolom Data Meta Ads?',
      ctaBoxDescription:
        'META ADS RESET 0.1 membantu Anda membangun pola evaluasi iklan berbasis data agar tidak lagi mengambil keputusan berdasarkan feeling.',
      ctaBoxButtonLabel: 'Bedah META ADS RESET 0.1',
      relatedProductId: 'meta-ads-reset',
      views: 274,
      publishedAt: '2026-12-14T14:20:00.000Z',
      updatedAt: '2026-12-14T14:20:00.000Z',
      isFeatured: true,
    },
  ];

  const mappedFresh: BlogArticle[] = freshArticles.map((item) => ({
    ...item,
    readTimeMinutes: estimateReadTimeMinutes(item.contentMarkdown),
  }));

  return [...mappedFresh, ...buildArchiveLinuxArticles()];
}

export function loadBlogArticles(): BlogArticle[] {
  if (typeof window === 'undefined') return buildSeedBlogArticles();
  try {
    const raw = window.localStorage.getItem(BLOG_STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedBlogArticles();
      window.localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as BlogArticle[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return buildSeedBlogArticles();
    }
    return parsed;
  } catch {
    return buildSeedBlogArticles();
  }
}

export function saveBlogArticles(articles: BlogArticle[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(articles));
  } catch {
    // Ignore storage quota errors
  }
}
