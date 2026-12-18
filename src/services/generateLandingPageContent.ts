/**
 * Service: generateLandingPageContent
 *
 * Dipisahkan dalam modul service tersendiri agar:
 * 1. Saat ini berjalan otomatis 100% client-side (bebas error & tanpa scraping ke Lynk.id).
 * 2. Saat dideploy ke Vercel, cukup set env `VITE_LANDING_GENERATOR_API` (misal `/api/generate-landing-page`)
 *    untuk menyambungkannya ke Gemini API route tanpa merombak UI Dashboard maupun Page Builder.
 */

import { ProductCategory } from '../data/marketplaceData';
import {
  buildBlogTemplateBlocks,
  createBlockId,
  ManagedProduct,
  PageBlock,
  PageTemplateType,
  sanitizeExternalUrl,
  ScalevBenefitItem,
  ScalevBonusItem,
  ScalevFaqItem,
  ScalevProblemItem,
  ScalevTestimonialItem,
} from '../data/productTypes';

export interface GenerateLandingPageInput {
  lynkUrl: string;
  title: string;
  shortDescription: string;
  pricePromo?: number;
  priceOriginal?: number;
  category?: ProductCategory;
  imageUrl?: string;
  template?: PageTemplateType;
}

export interface GeneratedLandingPageResult {
  product: ManagedProduct;
  source: 'local-smart-generator' | 'vercel-gemini-api';
}

interface DomainCopyPreset {
  category: ProductCategory;
  coverAccent: 'violet' | 'cyan' | 'purple' | 'amber';
  coverMark: string;
  heroEyebrow: string;
  heroPainBullets: string[];
  emotionHeading: string;
  emotionSubheading: string;
  problems: Omit<ScalevProblemItem, 'id'>[];
  benefits: Omit<ScalevBenefitItem, 'id'>[];
  bonuses: Omit<ScalevBonusItem, 'id'>[];
  testimonials: Omit<ScalevTestimonialItem, 'id'>[];
  urgencyText: string;
}

function detectDomainPreset(title: string, desc: string, explicitCategory?: ProductCategory): DomainCopyPreset {
  const combined = `${title} ${desc}`.toLowerCase();

  if (
    explicitCategory === 'Ads & Growth' ||
    combined.includes('ads') ||
    combined.includes('iklan') ||
    combined.includes('roas') ||
    combined.includes('meta') ||
    combined.includes('traffic')
  ) {
    return {
      category: explicitCategory ?? 'Ads & Growth',
      coverAccent: 'cyan',
      coverMark: 'NYMOUSEX / ADS & GROWTH',
      heroEyebrow: 'Panduan Praktis Optimasi Iklan Berbasis Data',
      heroPainBullets: [
        'Boncos terus karena tidak paham arti angka di Ads Manager',
        'Bingung memutuskan iklan mana yang harus dimatikan atau di-scale',
        'Takut buang anggaran iklan tanpa pola evaluasi yang jelas',
        'Ingin kerangka baca data iklan yang simpel bahkan untuk pemula',
      ],
      emotionHeading: 'Kenapa Banyak Iklan Boncos Meski Kontennya Sudah Bagus?',
      emotionSubheading:
        'Masalahnya jarang ada di tombol boost—hampir selalu ada di cara membaca metrik, struktur testing, dan keputusan eksekusi harian.',
      problems: [
        {
          title: 'Bingung Baca Kolom Data CTR, CPC, & ROAS',
          detail: 'Dashboard iklan penuh angka, tapi tidak tahu metrik mana yang benar-benar menentukan profit.',
        },
        {
          title: 'Keputusan Iklan Masih Pakai Feeling',
          detail: 'Sering mematikan iklan terlalu cepat atau membiarkan iklan boncos berjalan terlalu lama.',
        },
        {
          title: 'Budget Terbatas tapi Hasil Tidak Konsisten',
          detail: 'Hari ini ada closing, besok sepi total tanpa tahu variabel apa yang sebenarnya berubah.',
        },
        {
          title: 'Tidak Punya SOP Evaluasi & Scaling',
          detail: 'Belum ada checklist harian yang bisa diikuti berulang kali untuk menjaga performa kampanye.',
        },
      ],
      benefits: [
        {
          title: 'Peta Membaca Metrik Iklan Tanpa Ribet',
          detail: 'Pahami hubungan klik, landing page view, hingga konversi dalam bahasa yang mudah dicerna.',
        },
        {
          title: 'Framework Evaluasi Harian Anti-Boncos',
          detail: 'Tahu persis kapan harus matikan adset, ganti kreatif, atau naikkan budget dengan tenang.',
        },
        {
          title: 'Alur Testing Kreatif & Audiens Hemat Budget',
          detail: 'Strategi uji coba terukur khusus untuk anggaran pemula hingga online seller bertumbuh.',
        },
        {
          title: 'Checklist Diagnosa Masalah Funnel',
          detail: 'Langsung deteksi apakah masalah ada di hook konten, penawaran, atau halaman checkout.',
        },
        {
          title: 'Studi Pola Eksekusi Siap Tiru',
          detail: 'Panduan langkah demi langkah yang langsung bisa dipraktikkan di akun iklan Anda hari ini.',
        },
      ],
      bonuses: [
        {
          title: 'Checklist Evaluasi Iklan 5 Menit Harian',
          description: 'Panduan ringkas PDF untuk mengecek kesehatan kampanye setiap pagi sebelum budget habis.',
          valueAmount: 149000,
          badgeLabel: 'BONUS #1',
        },
        {
          title: 'Template Catatan Metrik & Profit Calculator',
          description: 'Kerangka hitung margin dan target biaya per closing agar iklan tetap sehat.',
          valueAmount: 179000,
          badgeLabel: 'BONUS #2',
        },
        {
          title: 'Bank Angle Copywriting & Hook Iklan',
          description: 'Kumpulan pola kalimat pembuka yang terbukti menghentikan scroll audiens.',
          valueAmount: 129000,
          badgeLabel: 'BONUS #3',
        },
      ],
      testimonials: [
        {
          name: 'Dimas Nugroho',
          role: 'Online Seller & Brand Owner',
          quote: 'Sebelumnya cuma tebak-tebakan lihat angka Meta Ads. Sekarang tiap pagi tinggal ikuti alur evaluasinya, jauh lebih tenang ambil keputusan.',
          resultTag: 'Budget lebih terkontrol',
          rating: 5,
        },
        {
          name: 'Sinta Maharani',
          role: 'Digital Marketer Pemula',
          quote: 'Penjelasannya runtut dan tidak bertele-tele. Langsung kebayang kenapa iklan kemarin banyak klik tapi minim closing.',
          resultTag: 'Paham baca data < 1 hari',
          rating: 5,
        },
        {
          name: 'Fajar Wibowo',
          role: 'Kreator Produk Digital',
          quote: 'Cocok banget untuk yang jualan produk digital di Lynk.id dengan budget harian kecil.',
          resultTag: 'Alur testing lebih rapi',
          rating: 5,
        },
      ],
      urgencyText: 'Akses promo terbatas untuk batch saat ini. Dapatkan sebelum harga kembali normal.',
    };
  }

  if (
    explicitCategory === 'Claude & Motion' ||
    combined.includes('claude') ||
    combined.includes('animasi') ||
    combined.includes('motion') ||
    combined.includes('video') ||
    combined.includes('remotion')
  ) {
    return {
      category: explicitCategory ?? 'Claude & Motion',
      coverAccent: 'purple',
      coverMark: 'NYMOUSEX / CLAUDE & MOTION',
      heroEyebrow: 'Alur Produksi Video & Animasi AI Siap Pakai',
      heroPainBullets: [
        'Ingin bikin video animasi/motion keren tapi tidak bisa After Effects',
        'Proses editing manual makan waktu berjam-jam untuk satu konten',
        'Sudah coba prompt AI sendiri tapi hasil visual tidak konsisten',
        'Butuh workflow praktis yang langsung jadi file siap upload Reels/TikTok/YouTube',
      ],
      emotionHeading: 'Capek Edit Video Berjam-Jam tapi Hasil Masih Biasa Saja?',
      emotionSubheading:
        'Tanpa skill & workflow yang terstruktur, produksi konten visual cepat membuat kehabisan waktu dan ide sebelum sempat konsisten upload.',
      problems: [
        {
          title: 'Software Editing Terlalu Rumit & Berat',
          detail: 'Belajar software motion profesional butuh waktu berbulan-bulan dan laptop berspesifikasi tinggi.',
        },
        {
          title: 'Prompt Acak Menghasilkan Visual Berantakan',
          detail: 'Tanpa template storyboard dan file skill yang tepat, karakter dan timing animasi sering meleset.',
        },
        {
          title: 'Sulit Konsisten Upload di Berbagai Rasio',
          detail: 'Butuh format 9:16 untuk Reels/TikTok, 16:9 untuk YouTube, hingga 1:1 tanpa kerja dua kali.',
        },
        {
          title: 'Tertinggal dari Kreator yang Sudah Pakai Workflow AI',
          detail: 'Kompetitor bisa merilis konten rapi setiap hari sementara produksi manual masih tersendat.',
        },
      ],
      benefits: [
        {
          title: 'Paket File Skill & Alur Kerja Siap Pakai',
          detail: 'Langsung ikuti struktur produksi dari ide, naskah, storyboard, hingga ekspor video.',
        },
        {
          title: 'Panduan Step-by-Step Ramah Pemula',
          detail: 'Dijelaskan secara visual sehingga bisa dipraktikkan meski belum pernah coding atau editing rumit.',
        },
        {
          title: 'Fleksibel Multi-Rasio (9:16, 16:9, 1:1)',
          detail: 'Siap dipakai untuk konten edukasi, Reels, TikTok, Shorts, presentasi, hingga jasa klien.',
        },
        {
          title: 'Template Prompt Storyboard & Voice Over',
          detail: 'Mempercepat penulisan skrip narasi agar visual dan ritme animasi terasa menyatu.',
        },
        {
          title: 'Potensi Monetisasi Jasa & Konten Kreator',
          detail: 'Bisa langsung dimanfaatkan untuk mempercepat produksi channel sendiri maupun membuka jasa visual.',
        },
      ],
      bonuses: [
        {
          title: 'Template Prompt Storyboard & Narasi Cepat',
          description: 'Kerangka prompt siap copy-paste untuk menyusun alur adegan dalam hitungan menit.',
          valueAmount: 149000,
          badgeLabel: 'BONUS #1',
        },
        {
          title: 'Panduan Kustomisasi Karakter & Identitas Visual',
          description: 'Cara menjaga warna, tipografi, dan gaya animasi tetap konsisten untuk brand Anda.',
          valueAmount: 169000,
          badgeLabel: 'BONUS #2',
        },
        {
          title: 'Checklist Ekspor Kualitas Tajam untuk Sosmed',
          description: 'Pengaturan resolusi dan ritme visual agar video tampil tajam di TikTok & Reels.',
          valueAmount: 99000,
          badgeLabel: 'BONUS #3',
        },
      ],
      testimonials: [
        {
          name: 'Nadia Kusuma',
          role: 'Konten Kreator Edukasi',
          quote: 'Biasanya bikin satu video animasi bisa seharian. Pakai alur ini jauh lebih cepat dan hasilnya rapi banget untuk Reels.',
          resultTag: 'Produksi 4x lebih cepat',
          rating: 5,
        },
        {
          name: 'Bagas Mahendra',
          role: 'Freelance Video Editor',
          quote: 'File panduan dan template prompt-nya gampang diikuti. Klien langsung suka sama gaya motion graphic-nya.',
          resultTag: 'Siap pakai untuk klien',
          rating: 5,
        },
        {
          name: 'Rizka Amelia',
          role: 'Pengajar & Kreator Digital',
          quote: 'Nggak nyangka tanpa skill After Effects pun bisa bikin materi animasi yang bersih dan enak ditonton.',
          resultTag: 'Ramah pemula total',
          rating: 5,
        },
      ],
      urgencyText: 'Harga promo khusus periode ini. Akses file & panduan langsung dikirim via Lynk.id.',
    };
  }

  if (
    explicitCategory === 'AI Subscription' ||
    combined.includes('gemini') ||
    combined.includes('subscription') ||
    combined.includes('langganan') ||
    combined.includes('akun') ||
    combined.includes('flow') ||
    combined.includes('veo')
  ) {
    return {
      category: explicitCategory ?? 'AI Subscription',
      coverAccent: 'amber',
      coverMark: 'NYMOUSEX / AI ACCESS',
      heroEyebrow: 'Akses Tools AI Premium Resmi & Praktis',
      heroPainBullets: [
        'Ingin pakai tools AI premium tapi biaya langganan standar terasa berat',
        'Limit versi gratis cepat habis saat dipakai riset atau bikin konten',
        'Butuh akses cepat untuk generate tulisan, gambar tajam, dan video AI',
        'Ingin aktivasi praktis dengan panduan jelas tanpa ribet kartu kredit luar negeri',
      ],
      emotionHeading: 'Produktivitas Terhambat Gara-Gara Limit AI Gratis?',
      emotionSubheading:
        'Saat ide sedang mengalir untuk riset, coding, atau produksi konten, batasan kuota versi gratis justru memutus momentum kerja Anda.',
      problems: [
        {
          title: 'Kuota Versi Gratis Cepat Mentok',
          detail: 'Baru mulai riset mendalam atau membuat beberapa aset visual, batas harian sudah tercapai.',
        },
        {
          title: 'Biaya Langganan Resmi Sering Terkendala Pembayaran',
          detail: 'Banyak kreator dan pelajar kesulitan transaksi internasional atau mencari opsi yang lebih hemat.',
        },
        {
          title: 'Harus Pindah-Pindah Banyak Platform AI',
          detail: 'Ingin satu ekosistem yang kuat untuk riset, penulisan, gambar, sekaligus produksi video.',
        },
      ],
      benefits: [
        {
          title: 'Akses Fitur AI Premium Lebih Luas',
          detail: 'Mendukung riset mendalam, penulisan, brainstorming ide, coding, hingga produksi aset visual.',
        },
        {
          title: 'Proses Aktivasi Terpandu & Transparan',
          detail: 'Dilengkapi alur aktivasi yang jelas setelah pemesanan melalui halaman resmi Lynk.id.',
        },
        {
          title: 'Hemat Biaya & Waktu Eksekusi Harian',
          detail: 'Maksimalkan output kerja harian tanpa khawatir limit versi gratisan.',
        },
        {
          title: 'Cocok untuk Kreator, Pelajar, & Freelancer',
          detail: 'Langsung menunjang pembuatan konten, riset produk digital, maupun proyek klien.',
        },
      ],
      bonuses: [
        {
          title: 'Panduan Aktivasi & Tips Maksimalkan Kuota',
          description: 'Langkah singkat aktivasi beserta cara mengoptimalkan prompt agar hasil lebih akurat.',
          valueAmount: 99000,
          badgeLabel: 'BONUS #1',
        },
        {
          title: 'Starter Prompt Pack Riset & Konten AI',
          description: 'Kumpulan prompt siap pakai untuk mempercepat ide konten dan penulisan harian.',
          valueAmount: 129000,
          badgeLabel: 'BONUS #2',
        },
      ],
      testimonials: [
        {
          name: 'Hendra Wijaya',
          role: 'Freelancer & Researcher',
          quote: 'Prosesnya jelas dan bantu banget buat kerjaan riset dan bikin materi visual harian tanpa kena limit terus.',
          resultTag: 'Aktivasi cepat & rapi',
          rating: 5,
        },
        {
          name: 'Alya Putri',
          role: 'Mahasiswi & Kreator Konten',
          quote: 'Sangat worth it buat bantu produksi konten dan tugas. Panduan setelah checkout-nya juga mudah dipahami.',
          resultTag: 'Kerja makin efisien',
          rating: 5,
        },
      ],
      urgencyText: 'Kuota aktivasi terbatas mengikuti ketersediaan batch di Lynk.id. Cek & amankan sekarang.',
    };
  }

  // Default: AI Blueprint / Digital Product Business
  return {
    category: explicitCategory ?? 'AI Blueprint',
    coverAccent: 'violet',
    coverMark: 'NYMOUSEX / DIGITAL BLUEPRINT',
    heroEyebrow: 'Panduan Step-by-Step Membangun Produk Digital dengan AI',
    heroPainBullets: [
      'Bingung mulai dari mana untuk menghasilkan uang dari produk digital',
      'Nggak punya skill desain, coding, atau copywriting tingkat lanjut',
      'Sudah banyak nonton tutorial gratis tapi bingung menyusun urutan eksekusinya',
      'Ingin punya produk digital pertama yang siap dijual di Lynk.id dalam hitungan hari',
    ],
    emotionHeading: 'Kenapa Banyak Orang Gagal Sebelum Sempat Jualan Produk Pertama?',
    emotionSubheading:
      'Bukan karena kurang pintar—melainkan karena tidak punya peta jalan yang runtut dari riset ide, pembuatan produk, hingga strategi penjualan.',
    problems: [
      {
        title: 'Terlalu Banyak Informasi, Nol Eksekusi',
        detail: 'Setiap hari simpan video tips bisnis AI, tapi akhirnya hanya menumpuk tanpa pernah benar-benar merilis produk.',
      },
      {
        title: 'Bingung Menentukan Ide yang Benar-Benar Laku',
        detail: 'Takut sudah capek membuat e-book atau template, ternyata tidak ada pasar yang mau membeli.',
      },
      {
        title: 'Merasa Minder Karena Nggak Punya Skill Teknis',
        detail: 'Mengira bikin produk digital harus jago desain grafis, jago ngoding, atau punya modal puluhan juta.',
      },
      {
        title: 'Produk Sudah Jadi Tapi Sepi Pembeli',
        detail: 'Tidak tahu cara menyusun penawaran, halaman jualan, dan promosi organik maupun iklan yang tepat sasaran.',
      },
    ],
    benefits: [
      {
        title: 'Roadmap Lengkap dari Nol Sampai Produk Siap Jual',
        detail: 'Urutan langkah yang jelas sehingga Anda tidak lagi menebak-nebak apa yang harus dikerjakan hari ini.',
      },
      {
        title: 'Riset Ide & Validasi Niche Berbantuan AI',
        detail: 'Temukan masalah nyata audiens dan ubah menjadi produk digital bernilai tinggi dengan cepat.',
      },
      {
        title: 'Cara Produksi E-Book, Template & Aset Tanpa Ribet',
        detail: 'Gunakan alur kerja AI modern sehingga pemula tanpa skill desain pun bisa menghasilkan karya rapi.',
      },
      {
        title: 'Strategi Penawaran, Pricing & Halaman Jualan',
        detail: 'Susun positioning, bonus, dan halaman detail yang membuat calon pembeli yakin untuk checkout.',
      },
      {
        title: 'Sistem Promosi Organik & Persiapan Iklan',
        detail: 'Pola mendatangkan traffic tertarget secara konsisten ke halaman Lynk.id Anda.',
      },
      {
        title: 'Akses Materi PDF Praktis & Bisa Dipelajari Kapan Saja',
        detail: 'Terstruktur rapi agar mudah dibuka ulang di HP maupun laptop kapan pun Anda butuh panduan.',
      },
    ],
    bonuses: [
      {
        title: 'Bonus #1: 50+ AI Prompt Kit Riset & Pembuatan Produk',
        description: 'Kumpulan prompt siap copy-paste untuk mempercepat riset niche, kerangka modul, hingga copywriting jualan.',
        valueAmount: 199000,
        badgeLabel: 'BONUS EKSKLUSIF #1',
      },
      {
        title: 'Bonus #2: Checklist Launch Produk Digital 7 Hari',
        description: 'Panduan harian step-by-step dari penentuan ide hingga produk tayang dan siap menerima order pertama.',
        valueAmount: 149000,
        badgeLabel: 'BONUS EKSKLUSIF #2',
      },
      {
        title: 'Bonus #3: Template Struktur Sales Page Konversi Tinggi',
        description: 'Kerangka susunan headline, pain points, bonus, hingga box harga agar tingkat konversi lebih maksimal.',
        valueAmount: 150000,
        badgeLabel: 'BONUS EKSKLUSIF #3',
      },
    ],
    testimonials: [
      {
        name: 'Arif Rahman',
        role: 'Pemula Bisnis Digital',
        quote: 'Jujur ini panduan paling masuk akal yang pernah saya baca. Dari yang awalnya cuma scroll-scroll bingung mulai dari mana, dalam seminggu produk pertama saya sudah live di Lynk.id.',
        resultTag: 'Produk pertama tayang 7 hari',
        rating: 5,
      },
      {
        name: 'Putri Wulandari',
        role: 'Freelancer & Mahasiswi',
        quote: 'Nggak punya background desain sama sekali tapi berkat alur AI dan bonus prompt-nya, tampilan produk saya kelihatan profesional banget.',
        resultTag: 'Tanpa skill desain/coding',
        rating: 5,
      },
      {
        name: 'Reza Kurniawan',
        role: 'Online Seller',
        quote: 'Bukan cuma teori mindset, tapi benar-benar dikasih urutan eksekusi dan cara bikin penawarannya biar orang mau beli.',
        resultTag: 'Alur eksekusi super jelas',
        rating: 5,
      },
    ],
    urgencyText: 'Promo spesial berlaku hari ini. Harga dapat naik sewaktu-waktu seiring penambahan materi & bonus.',
  };
}

function buildCoverTitleLines(title: string): string[] {
  const clean = title.replace(/[–—-].*$/, '').trim() || title.trim();
  const words = clean.toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length <= 2) return [words.join(' ') || 'NYMOUSEX', 'DIGITAL', 'PRODUCT.'];
  if (words.length <= 4) {
    return [words.slice(0, 2).join(' '), words.slice(2).join(' ')];
  }
  return [words.slice(0, 2).join(' '), words.slice(2, 4).join(' '), `${words.slice(4, 6).join(' ')}.`];
}

function slugifyId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 36);
  return `${base || 'produk-digital'}-${Date.now().toString(36).slice(-4)}`;
}

export /**
 * Q&A / FAQ dinamis — disusun dari input pengguna (judul, deskripsi, harga)
 * sehingga setiap landing page hasil Auto-Generate punya FAQ sendiri.
 */
function buildDynamicFaqs(params: {
  title: string;
  shortDescription: string;
  pricePromo: number;
  preset: DomainCopyPreset;
}): ScalevFaqItem[] {
  const { title, shortDescription, pricePromo, preset } = params;
  const shortName = title.split(/[–—]/)[0].trim() || title.trim();
  const priceText = `Rp ${pricePromo.toLocaleString('id-ID')}`;

  return [
    {
      id: createBlockId('faq-1'),
      q: `Apa isi paket ${shortName} secara lengkap?`,
      a: `${shortDescription} Paket ini disusun dalam beberapa bagian yang bisa dipelajari berurutan, mulai dari "${preset.benefits[0]?.title ?? 'fondasi utama'}" hingga "${preset.benefits[preset.benefits.length - 1]?.title ?? 'bagian bonus'}".`,
    },
    {
      id: createBlockId('faq-2'),
      q: 'Siapa yang paling cocok memakai produk ini?',
      a: `Produk ini cocok untuk pemula, kreator konten, freelancer, dan online seller yang sedang membangun aset digital atau produktivitas. Bisa diakses step-by-step, jadi tidak perlu pengalaman teknis sebelumnya.`,
    },
    {
      id: createBlockId('faq-3'),
      q: 'Bagaimana cara memperoleh akses setelah pembayaran?',
      a: 'Pembelian dilakukan melalui halaman checkout resmi Lynk.id. Setelah pembayaran terkonfirmasi, tautan akses materi dan seluruh bonus langsung dikirim otomatis ke email Anda.',
    },
    {
      id: createBlockId('faq-4'),
      q: 'Apakah materinya diperbarui?',
      a: 'Materi digital dapat diperbarui bila ada penyempurnaan isi. Pembeli akan menerima versi terbaru melalui tautan akses yang sama, tanpa perlu membayar ulang.',
    },
    {
      id: createBlockId('faq-5'),
      q: `Berapa harga promo ${shortName} saat ini?`,
      a: `Harga promo yang aktif sekarang adalah ${priceText}. Harga promo berlaku selama batch promo berjalan dan dapat kembali ke harga normal sewaktu-waktu, jadi segera selesaikan checkout saat harga masih promo.`,
    },
    {
      id: createBlockId('faq-6'),
      q: 'Apakah ada garansi atau refund?',
      a: 'Karena produk berupa materi digital yang langsung bisa diakses setelah pembayaran, transaksi yang sudah berhasil tidak dapat dikembalikan. Karena itu pastikan Anda sudah membaca ringkasan isi paket sebelum checkout.',
    },
  ];
}

function buildScalevBlocksFromInput(params: {
  title: string;
  shortDescription: string;
  lynkUrl: string;
  pricePromo: number;
  priceOriginal: number;
  imageUrl?: string;
  preset: DomainCopyPreset;
  customBenefits?: ScalevBenefitItem[];
  customProblems?: ScalevProblemItem[];
  customBonuses?: ScalevBonusItem[];
  customTestimonials?: ScalevTestimonialItem[];
}): PageBlock[] {
  const {
    title,
    shortDescription,
    lynkUrl,
    pricePromo,
    priceOriginal,
    imageUrl,
    preset,
    customBenefits,
    customProblems,
    customBonuses,
    customTestimonials,
  } = params;

  const bonuses: ScalevBonusItem[] =
    customBonuses ??
    preset.bonuses.map((b, i) => ({
      ...b,
      id: createBlockId(`bonus-${i}`),
    }));

  const bonusTotal = bonuses.reduce((sum, b) => sum + (b.valueAmount || 0), 0);
  const totalValueAmount = Math.max(priceOriginal + bonusTotal, pricePromo * 4);

  const problems: ScalevProblemItem[] =
    customProblems ??
    preset.problems.map((p, i) => ({
      ...p,
      id: createBlockId(`prob-${i}`),
    }));

  const benefits: ScalevBenefitItem[] =
    customBenefits ??
    preset.benefits.map((b, i) => ({
      ...b,
      id: createBlockId(`ben-${i}`),
    }));

  const testimonials: ScalevTestimonialItem[] =
    customTestimonials ??
    preset.testimonials.map((t, i) => ({
      ...t,
      id: createBlockId(`testi-${i}`),
    }));

  return [
    {
      id: createBlockId('scalev-hero'),
      type: 'scalev-hero',
      label: 'Hero Section (Headline + Mockup + Pain Points)',
      eyebrow: preset.heroEyebrow,
      headline: title,
      subheadline: shortDescription,
      heroImageUrl: imageUrl || '',
      painBullets: preset.heroPainBullets,
      heroCtaText: 'Lihat Penawaran Promo',
    },
    {
      id: createBlockId('scalev-problems'),
      type: 'scalev-problems',
      label: 'Masalah & Emosi Target Pembeli',
      sectionTitle: preset.emotionHeading,
      sectionSubtitle: preset.emotionSubheading,
      problems,
    },
    {
      id: createBlockId('scalev-cta-mid'),
      type: 'scalev-cta-bar',
      label: 'Tombol CTA Kontras (Scroll ke Harga)',
      ctaLabel: 'AKU MAU SOLUSINYA',
      ctaSubtext: 'Klik tombol di atas untuk langsung melihat detail promo & bonus hari ini.',
      ctaAction: 'scroll-pricing',
      ctaStyle: 'red',
    },
    {
      id: createBlockId('scalev-benefits'),
      type: 'scalev-benefits',
      label: 'Apa yang Akan Anda Dapatkan',
      sectionTitle: 'Apa yang Akan Anda Dapatkan di Dalam Paket Ini?',
      sectionSubtitle:
        'Semua materi disusun terstruktur agar langsung bisa dipraktikkan tanpa membuang waktu.',
      benefits,
    },
    {
      id: createBlockId('scalev-bonuses'),
      type: 'scalev-bonuses',
      label: 'Bonus Eksklusif & Nilai Coret',
      sectionTitle: 'Bonus Eksklusif Gratis Jika Ambil Hari Ini',
      sectionSubtitle:
        'Selain materi utama, Anda langsung mendapatkan seluruh bonus berikut tanpa biaya tambahan:',
      bonuses,
    },
    {
      id: createBlockId('scalev-testimonials'),
      type: 'scalev-testimonials',
      label: 'Bukti, Testimoni & Total Nilai',
      sectionTitle: 'Mereka yang Sudah Mempraktikkan Lebih Dulu',
      sectionSubtitle:
        'Ringkasan pengalaman pengguna yang menerapkan sistem & panduan digital NymouseX.',
      testimonials,
      totalValueNote: `Total keseluruhan nilai materi utama + seluruh bonus mencapai Rp ${totalValueAmount.toLocaleString('id-ID')}, namun hari ini Anda bisa mengakses semuanya jauh lebih hemat.`,
    },
    {
      id: createBlockId('scalev-faq'),
      type: 'scalev-faq',
      label: 'Q&A / FAQ (Pertanyaan Umum)',
      sectionTitle: `Pertanyaan Umum Seputar ${title.split('–')[0].trim()}`,
      sectionSubtitle:
        'Jawaban lengkap soal isi materi, cara akses, cocok untuk siapa, dan garansi.',
      faqs: buildDynamicFaqs({ title, shortDescription, pricePromo, preset }),
    },
    {
      id: createBlockId('scalev-pricing'),
      type: 'scalev-pricing',
      label: 'Box Harga, Urgensi & Tombol Checkout',
      sectionTitle: `Ambil Akses ${title.split('–')[0].trim()} Sekarang`,
      totalValueAmount,
      priceOriginal,
      pricePromo,
      urgencyText: preset.urgencyText,
      primaryCtaLabel: 'DAPATKAN DISKONNYA SEKARANG',
      ctaUrl: sanitizeExternalUrl(lynkUrl),
      guaranteeNote: 'Akses langsung dikirim otomatis via halaman checkout resmi Lynk.id.',
    },
  ];
}

/**
 * Main generator service function.
 *
 * Future Vercel + Gemini API integration:
 * Set `VITE_LANDING_GENERATOR_API=/api/generate-landing-page` on Vercel and implement
 * the serverless route using `@google/genai`. When configured, this function automatically
 * delegates to the API route and gracefully falls back to the local smart generator if unavailable.
 */
export async function generateLandingPageContent(
  input: GenerateLandingPageInput
): Promise<GeneratedLandingPageResult> {
  const cleanTitle = input.title.trim();
  const cleanDesc = input.shortDescription.trim();
  const cleanUrl = sanitizeExternalUrl(input.lynkUrl);
  const pricePromo = input.pricePromo && input.pricePromo > 0 ? Math.round(input.pricePromo) : 99000;
  const priceOriginal =
    input.priceOriginal && input.priceOriginal > pricePromo
      ? Math.round(input.priceOriginal)
      : Math.max(pricePromo * 3, 299000);
  const template: PageTemplateType = input.template ?? 'scalev';

  // Optional Vercel Gemini API hook (active only when env endpoint is provided)
  const apiEndpoint = import.meta.env.VITE_LANDING_GENERATOR_API as string | undefined;
  if (apiEndpoint) {
    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lynkUrl: cleanUrl,
          title: cleanTitle,
          shortDescription: cleanDesc,
          pricePromo,
          priceOriginal,
          category: input.category,
          imageUrl: input.imageUrl,
          template,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { product?: ManagedProduct };
        if (data.product && Array.isArray(data.product.blocks)) {
          return { product: data.product, source: 'vercel-gemini-api' };
        }
      }
    } catch {
      // Fallback cleanly to local smart generator so the workflow is always error-free
    }
  }

  const preset = detectDomainPreset(cleanTitle, cleanDesc, input.category);
  const id = slugifyId(cleanTitle);

  const blocks =
    template === 'blog'
      ? buildBlogTemplateBlocks({
          title: cleanTitle,
          tagline: cleanDesc.slice(0, 120),
          fullDescription: cleanDesc,
          imageUrl: input.imageUrl,
          checkoutUrl: cleanUrl,
          benefits: preset.benefits.map((b) => `${b.title} — ${b.detail}`),
          pricePromo,
        })
      : buildScalevBlocksFromInput({
          title: cleanTitle,
          shortDescription: cleanDesc,
          lynkUrl: cleanUrl,
          pricePromo,
          priceOriginal,
          imageUrl: input.imageUrl,
          preset,
        });

  const product: ManagedProduct = {
    id,
    featured: false,
    badge: 'Baru',
    category: preset.category,
    title: cleanTitle,
    tagline: cleanDesc.length > 110 ? `${cleanDesc.slice(0, 107)}...` : cleanDesc,
    summary: cleanDesc,
    fullDescription: cleanDesc,
    imageUrl: input.imageUrl?.trim() || undefined,
    darkImage: input.imageUrl?.trim() || undefined,
    lightImage: undefined,
    imageAlt: `Mockup produk ${cleanTitle}`,
    coverMark: preset.coverMark,
    coverTitleLines: buildCoverTitleLines(cleanTitle),
    coverAccent: preset.coverAccent,
    problemsSolved: preset.problems.map((p) => `${p.title}: ${p.detail}`),
    targetAudience: ['Pemula', 'Kreator Konten', 'Freelancer', 'Online Seller'],
    benefits: preset.benefits.map((b) => `${b.title} — ${b.detail}`),
    modules: preset.benefits.slice(0, 5).map((b, idx) => ({
      code: `MODUL 0${idx + 1}`,
      title: b.title,
      summary: b.detail,
      topics: [b.detail],
      sourceStatus: 'verified',
    })),
    previewExcerpt: {
      heading: `Cuplikan Materi — ${cleanTitle}`,
      note: 'Digenerate otomatis dalam format konversi tinggi ala Scalev.',
      body: [cleanDesc],
    },
    bonuses: preset.bonuses.map((b) => b.title),
    requiredTools: ['HP / Laptop', 'Koneksi Internet'],
    faqs: [
      {
        q: 'Bagaimana cara mengakses produk setelah pembayaran?',
        a: 'Setelah checkout di Lynk.id berhasil, tautan akses materi dan bonus akan langsung dikirim otomatis ke email Anda.',
      },
      {
        q: 'Apakah cocok untuk pemula yang baru mulai dari nol?',
        a: 'Ya, seluruh panduan disusun bertahap dengan bahasa sederhana sehingga mudah langsung dipraktikkan.',
      },
    ],
    status: 'published',
    checkoutUrl: cleanUrl,
    pricePromo,
    priceOriginal,
    pageTemplate: template,
    blocks,
    updatedAt: new Date().toISOString(),
  };

  return {
    product,
    source: 'local-smart-generator',
  };
}
