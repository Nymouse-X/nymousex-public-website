export type ProjectCategory = 'F&B' | 'Creative' | 'Local Brand';

export type ProductCategory =
  | 'AI Blueprint'
  | 'Claude & Motion'
  | 'Ads & Growth'
  | 'AI Subscription';

export interface ProjectCaseStudy {
  id: string;
  category: ProjectCategory;
  metaLeft: string;
  metaRight: string;
  title: string;
  summary: string;
  navBrand: string;
  navLinks: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSub: string;
  ctaLabel: string;
  ctaBg: string;
  deliverables: string[];
  outcomeNote: string;
}

export interface ProductModule {
  code: string;
  title: string;
  summary: string;
  topics: string[];
  sourceStatus?: 'verified' | 'needs-source-verification';
}

export interface ProductFaq {
  q: string;
  a: string;
}

export interface DigitalProduct {
  id: string;
  featured?: boolean;
  badge?: string;
  category: ProductCategory;
  title: string;
  tagline: string;
  summary: string;
  fullDescription: string;
  imageUrl?: string;
  /** Optional dedicated Dark Mode image (falls back to imageUrl) */
  darkImage?: string;
  /** Optional dedicated Light Mode image — auto-crossfades when provided */
  lightImage?: string;
  imageAlt?: string;
  coverMark: string;
  coverTitleLines: string[];
  coverAccent: 'violet' | 'cyan' | 'purple' | 'amber';
  problemsSolved: string[];
  targetAudience: string[];
  benefits: string[];
  modules: ProductModule[];
  previewExcerpt: {
    heading: string;
    note: string;
    body: string[];
  };
  bonuses: string[];
  requiredTools: string[];
  faqs: ProductFaq[];
  sourceVerificationNote?: string;
}

export interface ServiceItem {
  no: string;
  title: string;
  desc: string;
  deliverable: string;
  icon: 'browser' | 'fnb' | 'landing' | 'company' | 'catalog' | 'custom';
}

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'AI Money Blueprint', href: '#blueprint' },
  { label: 'Produk Digital', href: '#products' },
  { label: 'Ulasan', href: '#reviews' },
  { label: 'Blog', href: '#blog' },
];

export const VALUES = [
  {
    num: '01. Terarah',
    title: 'Tujuan jelas sebelum visual.',
    desc: 'Setiap keputusan desain punya alasan. Kami mulai dari tujuan bisnis dan alur konversi, bukan sekadar tampilan.',
  },
  {
    num: '02. Presisi',
    title: 'Dirancang penuh ketelitian.',
    desc: 'Detail visual, pengalaman pengguna, dan performa dirancang sebagai satu kesatuan yang membangun kepercayaan.',
  },
  {
    num: '03. Momentum',
    title: 'Dibuat untuk melangkah jauh.',
    desc: 'Website profesional dan produk digital praktis yang membantu bisnis dan kreator melangkah lebih cepat.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    no: '01',
    title: 'Business Website',
    desc: 'Website profesional untuk memperkuat kredibilitas, menjelaskan layanan secara jelas, dan mengarahkan calon klien untuk menghubungi bisnismu.',
    deliverable: 'Responsive web · Lead form · SEO dasar',
    icon: 'browser',
  },
  {
    no: '02',
    title: 'Restaurant & F&B',
    desc: 'Website untuk restoran, kafe, dan bisnis kuliner dengan menu yang mudah dijelajahi di HP, jam operasional, lokasi, dan tombol reservasi.',
    deliverable: 'Digital menu · Maps & WhatsApp CTA',
    icon: 'fnb',
  },
  {
    no: '03',
    title: 'Landing Page',
    desc: 'Halaman fokus untuk campaign, promosi, peluncuran produk digital, dan mengarahkan pengunjung ke satu tindakan utama.',
    deliverable: 'Copy structure · Conversion layout',
    icon: 'landing',
  },
  {
    no: '04',
    title: 'Company Profile',
    desc: 'Profil digital terstruktur yang menyampaikan identitas, kapabilitas, portofolio, dan informasi perusahaan secara meyakinkan.',
    deliverable: 'Multi-section profile · Brand storytelling',
    icon: 'company',
  },
  {
    no: '05',
    title: 'Product Catalog',
    desc: 'Katalog online rapi untuk UMKM dan brand lokal agar pelanggan mudah mencari varian produk dan langsung checkout via WhatsApp/Lynk.id.',
    deliverable: 'Filter kategori · Detail produk',
    icon: 'catalog',
  },
  {
    no: '06',
    title: 'Custom Digital Build',
    desc: 'Pengembangan web app atau kebutuhan digital khusus dengan alur interaktif dan integrasi yang tidak cocok dengan template siap pakai.',
    deliverable: 'Custom UI/UX · Modular codebase',
    icon: 'custom',
  },
];

export const WHY_NYMOUSEX = [
  {
    title: 'Struktur Berorientasi Konversi',
    desc: 'Setiap bagian disusun agar pengunjung cepat memahami nilai penawaran, percaya pada brand, dan langsung tahu langkah berikutnya.',
  },
  {
    title: 'Mobile-First & Cepat Diakses',
    desc: 'Dirancang nyaman dibuka dari smartphone hingga layar desktop lebar dengan performa ringan dan tipografi yang mudah dibaca.',
  },
  {
    title: 'Transparan Tanpa Klaim Berlebihan',
    desc: 'Kami jujur mengenai ruang lingkup, estimasi waktu, status produk, serta integrasi yang benar-benar aktif.',
  },
  {
    title: 'Siap Berkembang Bertahap',
    desc: 'Mulai dari fondasi yang solid hari ini, lalu kembangkan ke fitur katalog, automasi, atau integrasi backend saat bisnis bertumbuh.',
  },
];

export const PROCESS_STEPS = [
  {
    no: '01. Discover',
    title: 'Understand the goal.',
    desc: 'Kita bahas bisnis, target pengunjung, kebutuhan utama, dan hasil yang ingin dicapai.',
  },
  {
    no: '02. Design',
    title: 'Shape the direction.',
    desc: 'Menentukan struktur halaman, alur pengguna, dan arah visual sebelum masuk tahap kode.',
  },
  {
    no: '03. Build',
    title: 'Make it work.',
    desc: 'Mengembangkan website responsif dengan perhatian pada detail, aksesibilitas, dan performa.',
  },
  {
    no: '04. Launch',
    title: 'Ready for the world.',
    desc: 'Pengujian menyeluruh di berbagai ukuran layar dan persiapan peluncuran sesuai ruang lingkup.',
  },
];

export const PORTFOLIO_PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'sora',
    category: 'F&B',
    metaLeft: 'Concept Project 01',
    metaRight: 'F&B',
    title: 'Kedai Kopi Sora',
    summary:
      'Eksplorasi website kafe dengan nuansa editorial hangat, menu yang mudah dibaca di mobile, dan alur reservasi cepat.',
    navBrand: 'SORA / COFFEE',
    navLinks: 'MENU   STORY   VISIT',
    heroTitleLine1: 'Ritual kopi',
    heroTitleLine2: 'yang lebih tenang.',
    heroSub: 'GOOD COFFEE. GOOD COMPANY. EVERY DAY.',
    ctaLabel: 'EXPLORE OUR MENU ↗',
    ctaBg: '#d4bd8d',
    deliverables: [
      'Menu kopi & pastry dengan kategori rapi',
      'Story brand & galeri suasana kedai',
      'Integrasi peta lokasi & tombol reservasi WhatsApp',
    ],
    outcomeNote: 'Konsep eksplorasi desain studio untuk bisnis F&B.',
  },
  {
    id: 'form',
    category: 'Creative',
    metaLeft: 'Concept Project 02',
    metaRight: 'Creative',
    title: 'Form Studio Kreatif',
    summary:
      'Konsep portofolio studio kreatif dengan tipografi tegas, komposisi editorial minimal, dan showcase karya yang cepat dijelajahi.',
    navBrand: 'FORM / STUDIO',
    navLinks: 'WORK   ABOUT   CONTACT',
    heroTitleLine1: 'Beri ruang',
    heroTitleLine2: 'untuk ide terbaik.',
    heroSub: 'INDEPENDENT CREATIVE PRACTICE',
    ctaLabel: 'VIEW SELECTED WORK ↗',
    ctaBg: '#8de1d3',
    deliverables: [
      'Layout editorial fokus pada visual karya',
      'Struktur studi kasus yang ringkas & jelas',
      'Form inquiry proyek ringan & responsif',
    ],
    outcomeNote: 'Konsep eksplorasi desain studio untuk agensi kreatif.',
  },
  {
    id: 'atelier',
    category: 'Local Brand',
    metaLeft: 'Concept Project 03',
    metaRight: 'Local Brand',
    title: 'Atelier Karya Lokal',
    summary:
      'Eksplorasi katalog digital untuk brand produk lokal dengan fokus pada presentasi material dan alur pemesanan praktis.',
    navBrand: 'ATELIER / OBJECTS',
    navLinks: 'COLLECTION   JOURNAL',
    heroTitleLine1: 'Karya lokal',
    heroTitleLine2: 'dengan karakter.',
    heroSub: 'DESIGNED TO BE USED. MADE TO BE KEPT.',
    ctaLabel: 'DISCOVER COLLECTION ↗',
    ctaBg: '#d9b88f',
    deliverables: [
      'Katalog koleksi dengan filter kategori produk',
      'Detail produk & catatan material',
      'Siap dihubungkan ke checkout WhatsApp atau Lynk.id',
    ],
    outcomeNote: 'Konsep eksplorasi desain studio untuk brand lokal.',
  },
];

// Data terstruktur Produk Utama: AI Money Blueprint (disinkronkan dengan folder Google Drive PRODUK 1)
export const AI_BLUEPRINT_MODULES: ProductModule[] = [
  {
    code: 'MODUL 01',
    title: 'Mindset & Peluang Uang dari AI',
    summary:
      'Membangun cara berpikir yang tepat sebelum memproduksi produk digital agar tidak terjebak sekadar ikut-ikutan tren.',
    topics: [
      '1. Revolusi AI dalam Dunia Kerja',
      '2. Mengapa AI Bisa Menjadi Mesin Uang',
      '3. Model Bisnis yang Bisa Dibuat dengan AI',
      '4. Kesalahan Mindset Pemula dalam Memanfaatkan AI',
      '5. Framework Sederhana Menghasilkan Uang dengan AI',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 02',
    title: 'Cara Menemukan Ide Produk Digital',
    summary:
      'Memahami ciri produk digital yang dibutuhkan pasar serta cara memilih niche dan memvalidasi ide sebelum dibuat.',
    topics: [
      '1. Apa Itu Produk Digital',
      '2. Karakter Produk Digital yang Laku',
      '3. Cara Menemukan Ide Produk Digital yang Potensial',
      '4. Validasi Ide Produk',
      '5. Panduan untuk Menentukan Niche Produk',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 03',
    title: 'Cara Membuat Ebook Dengan AI',
    summary:
      'Langkah praktis menyusun struktur, menulis materi, mendesain tampilan, hingga mengekspor ebook PDF siap jual.',
    topics: [
      '1. Kenapa Ebook Adalah Produk Digital Terbaik untuk Pemula',
      '2. Tools AI untuk Membuat Ebook',
      '3. Membuat Struktur Ebook',
      '4. Panduan Menulis Ebook dengan AI',
      '5. Panduan Desain Ebook Profesional',
      '6. Panduan Export Ebook Menjadi PDF Siap Jual',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 04',
    title: 'Riset Pasar & Penawaran',
    summary:
      'Membaca produk yang terbukti diminati, menganalisis kompetitor, menentukan harga, dan menyusun penawaran yang kuat.',
    topics: [
      '1. Pentingnya Riset Pasar',
      '2. Cara Melihat Produk yang Sudah Laku',
      '3. Analisis Kompetitor',
      '4. Menentukan Harga Produk',
      '5. Membuat Penawaran yang Sulit Ditolak',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 05',
    title: 'Copywriting & Mengatasi False Belief',
    summary:
      'Menulis halaman penawaran yang menjawab keraguan calon pembeli dengan judul menarik dan ajakan bertindak yang jelas.',
    topics: [
      '1. Apa itu Copywriting',
      '2. Struktur Copywriting yang Menjual',
      '3. Teknik Membuat Judul yang Menarik',
      '4. Mengatasi Keraguan Pembeli',
      '5. Membuat Ajakan Bertindak (CTA) yang Kuat',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 06',
    title: 'Membuat Funnel Produk',
    summary:
      'Merancang alur sederhana dari pengunjung baru hingga terjadinya pembelian ebook secara sistematis.',
    topics: [
      '1. Funnel dalam Bisnis Digital',
      '2. Struktur Funnel Sederhana',
      '3. Jenis Funnel yang Sering Digunakan',
      '4. Funnel Paling Cocok untuk Produk Ebook',
      '5. Contoh Alur Funnel Sederhana',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 07',
    title: 'Setup Domain + Scalev',
    summary:
      'Panduan membangun sistem halaman penjualan digital menggunakan domain sendiri dan platform Scalev.',
    topics: ['Setup Domain + Scalev: Panduan Membangun Sistem Penjualan Digital'],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 08',
    title: 'Setup Meta Ads',
    summary:
      'Persiapan teknis akun dan struktur dasar sebelum menjalankan kampanye iklan produk digital di Meta Ads.',
    topics: ['Panduan Lengkap Setup Meta Ads'],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 09',
    title: 'Membuat Video Promosi Dengan AI',
    summary:
      'Menulis naskah video promosi dan memproduksi materi iklan video menggunakan bantuan tools AI.',
    topics: [
      '1. Struktur Video Iklan yang Efektif',
      '2. Membuat Video dengan AI',
      '3. Panduan Menulis Script Video Promosi',
      '4. Jenis-Jenis Video yang Laris',
      '5. Mengapa Video Penting untuk Penjualan',
    ],
    sourceStatus: 'verified',
  },
  {
    code: 'MODUL 10',
    title: 'Upload Produk & Kampanye Iklan di Meta Ads',
    summary:
      'Langkah akhir mengunggah produk digital hingga meluncurkan kampanye iklan Meta Ads secara lengkap.',
    topics: ['Cara Upload Produk dan Membuat Kampanye Iklan di Meta Ads (Panduan Lengkap)'],
    sourceStatus: 'verified',
  },
];

export const AI_BLUEPRINT_CUSTOMER_PROBLEMS = [
  {
    problem: 'Bingung mulai dari mana',
    detail:
      'Sudah mencoba berbagai tools AI, tetapi belum tahu alur nyata untuk mengubahnya menjadi produk digital yang menghasilkan.',
  },
  {
    problem: 'Takut produk sepi peminat',
    detail:
      'Sering menebak-nebak ide tanpa validasi kebutuhan pasar, cek produk yang terbukti laku, dan analisis kompetitor.',
  },
  {
    problem: 'Mentok saat menulis & desain ebook',
    detail:
      'Tulisan berhenti di draf atau tampil kurang profesional karena belum tahu alur struktur, penulisan AI, dan ekspor PDF siap jual.',
  },
  {
    problem: 'Produk selesai, tapi bingung cara jualnya',
    detail:
      'Belum menguasai copywriting penjawab keraguan pembeli, alur funnel Scalev, video promosi AI, dan kampanye Meta Ads.',
  },
];

export const AI_BLUEPRINT_WHY_FIT = [
  {
    title: 'Runtut 10 Modul: dari Nol hingga Siap Iklan',
    desc: 'Tidak lompat-lompat. Mulai dari mindset peluang AI, riset & validasi ide, produksi ebook, copywriting, funnel Scalev, sampai Meta Ads.',
  },
  {
    title: 'Ramah Pemula & Fokus Praktik Nyata',
    desc: 'Materi dipecah menjadi file PDF ringkas per topik agar mudah langsung diikuti pemula, pelajar, freelancer, maupun kreator.',
  },
  {
    title: 'Menjawab Masalah Penjualan dari Hulu ke Hilir',
    desc: 'Bukan hanya cara bikin produk pakai AI, tapi juga menentukan harga, meracik penawaran menarik, dan membangun sistem penjualannya.',
  },
];

export const AI_BLUEPRINT_CURRICULUM = {
  sourceDriveUrl:
    'https://drive.google.com/drive/folders/1ow512HxLCoQbeBxb2Wh8s-r-vqjvV2J8?usp=drive_link',
  sourceFolderLabel: 'Folder: PRODUK 1 (Google Drive)',
  verificationNotice:
    'Daftar 10 modul dan rincian materi PDF di bawah ini disinkronkan langsung dari struktur folder Google Drive "PRODUK 1". Nominal harga mengikuti halaman resmi di Lynk.id.',
  skillsMap2026: [
    {
      name: 'Prompt Engineering',
      desc: 'Merancang instruksi terstruktur dengan peran, batasan, format output, dan contoh agar hasil AI konsisten.',
    },
    {
      name: 'Context Engineering',
      desc: 'Menyusun konteks dokumen, data bisnis, dan referensi yang relevan sebelum model memproses tugas.',
    },
    {
      name: 'Specification Precision',
      desc: 'Menulis spesifikasi output yang jelas sehingga AI menghasilkan deliverable siap pakai, bukan draf generik.',
    },
    {
      name: 'Task Decomposition',
      desc: 'Memecah proyek kompleks menjadi sub-tugas kecil yang mudah dieksekusi dan dikontrol kualitasnya.',
    },
    {
      name: 'AI Evaluation',
      desc: 'Menilai akurasi, relevansi, dan kualitas hasil AI terhadap standar audiens atau klien.',
    },
    {
      name: 'Output Verification',
      desc: 'Melakukan pengecekan fakta, angka, referensi, dan logika sebelum konten atau kode dipublikasikan.',
    },
    {
      name: 'Workflow Orchestration',
      desc: 'Menghubungkan beberapa langkah AI, form, database, dan notifikasi menjadi satu alur kerja otomatis.',
    },
    {
      name: 'Model Selection',
      desc: 'Memilih model yang tepat untuk riset, penulisan, coding, gambar, video, atau audio sesuai kebutuhan.',
    },
    {
      name: 'Cost Control',
      desc: 'Mengelola pemakaian token, kredit, dan langganan tools agar tetap hemat dan menguntungkan.',
    },
    {
      name: 'Agentic Engineering',
      desc: 'Merancang agen AI dengan instruksi, memori tugas, dan alat bantu untuk menyelesaikan alur multi-langkah.',
    },
    {
      name: 'AI Video, Audio & Chatbot Integration',
      desc: 'Menggabungkan generator video, voiceover, dan chatbot layanan ke dalam produk atau jasa nyata.',
    },
  ],
  sellableAssets: [
    {
      title: 'Ebook Berbasis Riset',
      desc: 'Panduan tematik terstruktur yang disusun dari riset terverifikasi untuk niche spesifik.',
    },
    {
      title: 'Prompt Library',
      desc: 'Kumpulan prompt siap pakai untuk copywriting, riset pasar, konten, dan operasional.',
    },
    {
      title: 'SOP Agen AI',
      desc: 'Dokumen standar instruksi dan alur kerja agen AI untuk tim kecil maupun solopreneur.',
    },
    {
      title: 'Workflow Automation',
      desc: 'Alur otomatis pengumpulan leads, ringkasan data, hingga distribusi konten.',
    },
    {
      title: 'Template n8n / Make',
      desc: 'Blueprint skenario automasi siap impor untuk membantu bisnis menghemat waktu kerja manual.',
    },
    {
      title: 'Chatbot UMKM',
      desc: 'Asisten tanya-jawab produk, jam buka, dan alur pemesanan dasar untuk bisnis lokal.',
    },
    {
      title: 'Video & Voiceover AI',
      desc: 'Aset video edukasi, iklan singkat, dan narasi suara profesional tanpa studio rekaman.',
    },
    {
      title: 'Micro-SaaS & Web App Sederhana',
      desc: 'Alat bantu web ringan seperti kalkulator niche, generator brief, atau katalog interaktif.',
    },
  ],
  stackComparison: [
    {
      tool: 'NotebookLM',
      category: 'Riset & Sintesis Dokumen',
      freeNote: 'Tersedia tier gratis (kuota & batas sumber cek kebijakan terbaru)',
      paidNote: 'Opsi paket Plus / Workspace (cek harga resmi)',
    },
    {
      tool: 'Canva',
      category: 'Desain Cover, Ebook & Visual',
      freeNote: 'Tier gratis dengan aset dasar',
      paidNote: 'Canva Pro untuk aset & brand kit (cek tarif resmi)',
    },
    {
      tool: 'Make.com',
      category: 'Workflow Automation Visual',
      freeNote: 'Tier gratis dengan batas operations bulanan',
      paidNote: 'Paket berbayar sesuai volume operations',
    },
    {
      tool: 'n8n',
      category: 'Automation & Agent Workflow',
      freeNote: 'Community edition bisa self-hosted',
      paidNote: 'n8n Cloud berbayar per eksekusi',
    },
    {
      tool: 'Scalev',
      category: 'Funnel & Sistem Penjualan Digital',
      freeNote: 'Cek paket uji coba / starter di situs resmi Scalev',
      paidNote: 'Langganan sesuai fitur checkout & domain',
    },
    {
      tool: 'Meta Ads Manager',
      category: 'Distribusi & Iklan Produk',
      freeNote: 'Akun bisnis & setup awal gratis',
      paidNote: 'Anggaran iklan harian sesuai target kampanye',
    },
    {
      tool: 'Google AI Studio',
      category: 'Prototyping & API Gemini',
      freeNote: 'Tier gratis tersedia dengan batas rate limit tertentu',
      paidNote: 'Pay-as-you-go sesuai pemakaian token',
    },
    {
      tool: 'Vercel',
      category: 'Hosting & Deployment Web',
      freeNote: 'Hobby tier gratis untuk proyek non-komersial',
      paidNote: 'Pro tier untuk proyek komersial & tim',
    },
  ],
  roadmap30Days: [
    {
      week: 'Minggu 1',
      title: 'Mindset, Riset Pasar & Validasi Ide',
      focus:
        'Menguasai Modul 1 & 2: memetakan peluang AI, menentukan niche yang potensial, serta memvalidasi ide produk digital sebelum menulis.',
      checklist: [
        'Pelajari framework peluang AI & hindari kesalahan pemula',
        'Riset produk yang sudah laku & analisis kompetitor',
        'Pilih 1 niche spesifik dengan kebutuhan pembeli yang jelas',
      ],
    },
    {
      week: 'Minggu 2',
      title: 'Produksi Ebook dengan AI & Desain PDF',
      focus:
        'Menguasai Modul 3 & 4: menyusun kerangka ebook, menulis dengan bantuan AI, mendesain layout rapi, dan merumuskan penawaran + harga.',
      checklist: [
        'Susun outline bab & tulis draf ebook bersama AI',
        'Desain layout profesional & export menjadi PDF siap jual',
        'Tentukan harga dan paket penawaran yang menarik',
      ],
    },
    {
      week: 'Minggu 3',
      title: 'Copywriting, Funnel & Setup Scalev',
      focus:
        'Menguasai Modul 5, 6 & 7: menyusun halaman penawaran yang mengatasi keraguan pembeli dan menyiapkan sistem checkout + domain.',
      checklist: [
        'Tulis headline, isi copywriting, dan CTA yang kuat',
        'Susun alur funnel khusus produk ebook',
        'Hubungkan domain & setup halaman penjualan di Scalev / Lynk.id',
      ],
    },
    {
      week: 'Minggu 4',
      title: 'Video Promosi AI & Kampanye Meta Ads',
      focus:
        'Menguasai Modul 8, 9 & 10: memproduksi video iklan dengan AI, setup Meta Ads, upload produk, dan meluncurkan kampanye perdana.',
      checklist: [
        'Tulis script & buat video promosi dengan AI',
        'Selesaikan setup akun dan struktur Meta Ads',
        'Upload produk & luncurkan kampanye iklan terukur',
      ],
    },
  ],
  budgetSimulations: [
    {
      tier: '01. Gratis Total',
      estimate: 'Biaya langganan: Rp 0 (mengandalkan free tier & penjualan organik)',
      needsVerification: true,
      suitableFor: 'Pelajar, mahasiswa, dan pemula yang baru mulai validasi produk pertama.',
      notes:
        'Memanfaatkan tools AI & desain versi gratis serta distribusi organik melalui konten/Lynk.id sebelum beriklan.',
    },
    {
      tier: '02. Solo Hemat',
      estimate: 'Fokus domain & platform jualan (cek tarif resmi Scalev / domain)',
      needsVerification: true,
      suitableFor: 'Kreator & freelancer yang ingin punya halaman penjualan lebih kredibel.',
      notes:
        'Menambahkan domain pribadi dan upgrade selektif pada 1 tool desain atau AI sesuai kebutuhan produksi.',
    },
    {
      tier: '03. Solo Praktis',
      estimate: 'Ditambah anggaran uji coba iklan Meta Ads & tools video AI',
      needsVerification: true,
      suitableFor: 'Solopreneur yang siap menjalankan funnel berbayar secara konsisten.',
      notes:
        'Menjalankan skenario lengkap dari Modul 7 sampai Modul 10 dengan kontrol biaya iklan harian.',
    },
    {
      tier: '04. Agensi Mini',
      estimate: 'Skala multi-produk & kampanye iklan lanjutan',
      needsVerification: true,
      suitableFor: 'Tim kecil yang memproduksi beberapa aset digital dan kampanye promosi sekaligus.',
      notes:
        'Pastikan seluruh software dan aset promosi menggunakan paket lisensi komersial yang sesuai.',
    },
  ],
};

export const DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'ai-money-blueprint',
    featured: true,
    badge: 'Produk Utama · 10 Modul + Bonus',
    category: 'AI Blueprint',
    title: 'AI Money Blueprint – Panduan Lengkap Membangun Bisnis Digital dengan AI',
    tagline:
      'Panduan lengkap membangun bisnis digital dengan bantuan AI—mulai dari mindset & peluang, riset ide, pembuatan ebook dengan AI, copywriting, funnel Scalev, hingga video promosi & Meta Ads.',
    summary:
      'Blueprint bisnis digital berbasis AI lengkap 10 modul PDF + 2 bonus: dari mencari ide produk yang laku, membuat ebook dengan AI, copywriting, hingga funnel Scalev & Meta Ads.',
    fullDescription:
      'AI Money Blueprint adalah produk digital utama NymouseX yang membimbing pemula, kreator, maupun freelancer langkah demi langkah membangun bisnis produk digital dengan bantuan AI. Materi disusun menjadi 10 modul terfokus beserta file PDF panduan per topik dan 2 PDF bonus pendukung.',
    imageUrl: '/src/assets/images/product_ai_money_blueprint_1797542920969.jpg',
    darkImage: '/src/assets/images/product_ai_money_blueprint_1797542920969.jpg',
    lightImage: undefined, // Isi URL gambar versi Light Mode di sini untuk crossfade otomatis
    imageAlt: 'Foto produk AI Money Blueprint NymouseX',
    coverMark: 'NYMOUSEX / PRODUK UTAMA',
    coverTitleLines: ['AI MONEY', 'BLUEPRINT', '10 MODUL.'],
    coverAccent: 'violet',
    problemsSolved: AI_BLUEPRINT_CUSTOMER_PROBLEMS.map((p) => `${p.problem}: ${p.detail}`),
    targetAudience: [
      'Pemula yang ingin belajar membangun bisnis produk digital dengan bantuan AI secara runtut.',
      'Pelajar, mahasiswa, dan freelancer yang ingin membangun aset digital pertama (ebook/panduan).',
      'Kreator dan online seller yang ingin memahami copywriting, funnel penjualan, dan Meta Ads.',
      'Solopreneur yang ingin menggabungkan pembuatan ebook AI dengan video promosi dan Scalev.',
    ],
    benefits: [
      'Menguasai alur lengkap 10 modul dari penemuan ide hingga peluncuran kampanye iklan.',
      'Memahami cara membuat struktur, menulis, mendesain, dan mengekspor ebook PDF siap jual dengan AI.',
      'Mampu meriset produk laku, menganalisis kompetitor, dan menyusun penawaran yang kuat.',
      'Memahami teknik copywriting untuk mengatasi keraguan pembeli (false belief) dan menyusun CTA.',
      'Mendapatkan panduan setup domain + Scalev, video iklan AI, serta setup & kampanye Meta Ads.',
    ],
    modules: AI_BLUEPRINT_MODULES,
    previewExcerpt: {
      heading: 'Cuplikan Materi: Mengapa Validasi Ide & Penawaran Harus Sebelum Membuat Produk',
      note: 'PREVIEW KERANGKA MODUL 02 & 04',
      body: [
        'Kesalahan paling umum pemula saat membuat produk digital adalah langsung menulis ebook tanpa memastikan apakah ada pasar yang bersedia membeli. Di Modul 2 & Modul 4, kamu diajak melihat karakter produk digital yang laku, memeriksa produk yang sudah terbukti terjual, dan memetakan celah kompetitor.',
        'Setelah produk selesai dibuat di Modul 3, Modul 5 hingga Modul 10 memastikan kamu tidak berhenti di file PDF saja—melainkan membangun copywriting yang menjawab keraguan pembeli, menyusun funnel sederhana di Scalev, membuat video promosi dengan AI, dan meluncurkan kampanye di Meta Ads.',
      ],
    },
    bonuses: [
      'Bonus PDF 1: Mengapa AI Bisa Menjadi Mesin Penghasil Uang',
      'Bonus PDF 2: Revolusi AI dan Perubahan Cara Manusia Menghasilkan Uang',
      'Checklist kerangka eksekusi bertahap 10 modul',
    ],
    requiredTools: [
      'HP atau laptop dengan koneksi internet',
      'Tools AI penulisan & desain ebook (penjelasan opsi tools dibahas di Modul 3)',
      'Opsional untuk tahap lanjutan: akun Scalev, domain, dan Meta Ads Manager',
    ],
    faqs: [
      {
        q: 'Apakah AI Money Blueprint cocok untuk pemula yang belum pernah jualan produk digital?',
        a: 'Cocok. Materinya dimulai dari Modul 1 (mindset & framework dasar) dan Modul 2 (cara menemukan & memvalidasi ide produk) sebelum masuk ke teknis pembuatan ebook dan promosi.',
      },
      {
        q: 'Apa saja isi modul di dalam paket ini?',
        a: 'Terdapat 10 modul lengkap mulai dari Mindset & Peluang AI, Ide Produk Digital, Membuat Ebook dengan AI, Riset Pasar & Penawaran, Copywriting & False Belief, Funnel Produk, Setup Domain + Scalev, Setup Meta Ads, Video Promosi dengan AI, Upload Produk & Kampanye Iklan, ditambah 2 file PDF bonus.',
      },
      {
        q: 'Bagaimana cara membeli dan mengakses produk ini?',
        a: 'Klik tombol Beli Sekarang untuk langsung menuju halaman resmi produk ini di Lynk.id (lynk.id/nymousex/zqx0w8466k80).',
      },
      {
        q: 'Apakah wajib langsung beriklan pakai Meta Ads?',
        a: 'Tidak harus langsung. Kamu bisa mempelajari dan membangun produknya dulu dari Modul 1–6 menggunakan jalur organik, lalu menggunakan Modul 7–10 saat sudah siap menjalankan sistem penjualan dan iklan.',
      },
    ],
    sourceVerificationNote:
      'Struktur 10 modul & bonus telah disinkronkan dengan folder Google Drive "PRODUK 1". Checkout produk ini mengarah langsung ke https://lynk.id/nymousex/zqx0w8466k80.',
  },
  {
    id: 'mel31-animasi-claude',
    badge: 'Skill + E-book + Tutorial',
    category: 'Claude & Motion',
    title: 'Mel31-Animasi Claude',
    tagline:
      'Paket skill animasi + e-book untuk membuat video animasi (seperti konten Reels/TikTok sekolah) di Claude—lengkap dengan file skill (.zip), panduan bergambar, template storyboard, dan 4 video tutorial.',
    summary:
      'Paket skill animasi (.zip) + e-book bergambar, template prompt storyboard/naskah VO, 4 video tutorial, dan panduan kustomisasi seragam/identitas di Claude.',
    fullDescription:
      'Mel31-Animasi Claude adalah paket lengkap untuk membuat video animasi bertema edukasi maupun konten Reels/TikTok sekolah menggunakan Claude. Di dalamnya sudah tersedia file skill (.zip) siap pakai, e-book panduan bergambar, template prompt storyboard & naskah voice over, 4 video tutorial langkah demi langkah, serta panduan kustomisasi seragam atau identitas karakter.',
    imageUrl: '/src/assets/images/claude_animasi_cover_1797557541037.jpg',
    darkImage: '/src/assets/images/claude_animasi_cover_1797557541037.jpg',
    lightImage: undefined,
    imageAlt: 'Foto produk Mel31-Animasi Claude NymouseX',
    coverMark: 'NYMOUSEX / CLAUDE SKILL',
    coverTitleLines: ['MEL31', 'ANIMASI', 'CLAUDE.'],
    coverAccent: 'violet',
    problemsSolved: [
      'Kesulitan membuat konten animasi Reels/TikTok yang rapi dan konsisten tanpa keahlian animasi manual yang rumit.',
      'Karakter atau seragam di tiap adegan sering berubah-ubah karena tidak punya template storyboard dan panduan kustomisasi.',
      'Bingung menyusun alur naskah voice over yang sinkron dengan visual animasi.',
    ],
    targetAudience: [
      'Kreator konten Reels & TikTok edukasi atau sekolah',
      'Guru, admin sekolah, dan pengelola media sosial lembaga pendidikan',
      'Pemula yang ingin memproduksi video animasi terstruktur menggunakan skill Claude',
    ],
    benefits: [
      'Mendapatkan file skill (.zip) siap impor agar alur pembuatan animasi di Claude lebih konsisten.',
      'Dilengkapi panduan bergambar + 4 video tutorial agar mudah diikuti dari nol.',
      'Bisa menyesuaikan seragam, identitas, dan storyboard sesuai kebutuhan konten atau institusi.',
    ],
    modules: [
      {
        code: 'PAKET 01',
        title: 'File Skill (.zip) & Panduan Bergambar',
        summary: 'Instalasi skill animasi ke dalam workflow Claude beserta langkah visual yang jelas.',
        topics: ['File skill animasi (.zip)', 'E-book panduan bergambar'],
        sourceStatus: 'verified',
      },
      {
        code: 'PAKET 02',
        title: 'Storyboard, Naskah VO & 4 Video Tutorial',
        summary: 'Template prompt untuk menyusun cerita, voice over, dan kustomisasi seragam/identitas.',
        topics: [
          'Template prompt storyboard & naskah VO',
          '4 video tutorial praktik lengkap',
          'Panduan kustomisasi seragam & identitas karakter',
        ],
        sourceStatus: 'verified',
      },
    ],
    previewExcerpt: {
      heading: 'Isi Lengkap Paket Mel31-Animasi Claude',
      note: 'RINGKASAN PAKET',
      body: [
        'Kamu tidak hanya mendapatkan prompt lepas, tetapi satu paket lengkap berisi file skill (.zip), panduan bergambar, template storyboard dan naskah voice over, 4 video tutorial praktik, hingga panduan mengganti seragam/identitas karakter.',
      ],
    },
    bonuses: [
      '4 Video Tutorial praktik pembuatan animasi',
      'Panduan kustomisasi seragam & identitas karakter',
    ],
    requiredTools: ['Akun Claude AI', 'Perangkat laptop/HP & pemutar PDF/video'],
    faqs: [
      {
        q: 'Apa saja file yang didapatkan setelah membeli Mel31-Animasi Claude?',
        a: 'Kamu mendapatkan paket file skill (.zip), e-book panduan bergambar, template prompt storyboard/naskah VO, 4 video tutorial, serta panduan kustomisasi seragam/identitas.',
      },
      {
        q: 'Di mana link checkout resmi produk ini?',
        a: 'Klik Beli Sekarang untuk langsung menuju halaman produk di https://lynk.id/nymousex/vr8lp8md80r0.',
      },
    ],
  },
  {
    id: 'meta-ads-reset',
    badge: 'Materi Meta Ads',
    category: 'Ads & Growth',
    title: 'META ADS RESET 0.1 – Belajar Baca Data Iklan',
    tagline:
      'Jangan asal jalanin iklan—pelajari cara membaca data Meta Ads secara objektif agar keputusan optimasi, lanjut, atau mematikan iklan didasarkan pada metrik yang jelas.',
    summary:
      'Panduan khusus membaca data Meta Ads agar pengambilan keputusan kampanye iklan lebih terukur dan tidak sekadar menebak-nebak.',
    fullDescription:
      'META ADS RESET 0.1 membantu pengiklan pemula hingga pelaku bisnis online memahami arti di balik angka dan kolom data Meta Ads. Fokus utamanya adalah membangun pola evaluasi iklan berbasis data sehingga anggaran promosi tidak habis sia-sia karena keputusan yang terburu-buru atau tidak terarah.',
    imageUrl: '/src/assets/images/meta_ads_cover_1797557542183.jpg',
    darkImage: '/src/assets/images/meta_ads_cover_1797557542183.jpg',
    lightImage: undefined,
    imageAlt: 'Foto produk META ADS RESET 0.1 NymouseX',
    coverMark: 'NX / META ADS',
    coverTitleLines: ['META ADS', 'RESET 0.1', 'DATA GUIDE.'],
    coverAccent: 'cyan',
    problemsSolved: [
      'Menjalankan iklan Meta Ads hanya mengandalkan feeling tanpa tahu metrik mana yang benar-benar penting.',
      'Bingung menentukan apakah iklan perlu diperbaiki materinya, diganti audiensnya, atau dihentikan.',
      'Anggaran iklan bocor karena terlalu cepat atau justru terlalu lambat mengambil keputusan berdasarkan data.',
    ],
    targetAudience: [
      'Pemula yang baru menjalankan Meta Ads untuk produk digital maupun UMKM',
      'Online seller & brand lokal yang ingin membaca performa dashboard Ads Manager lebih jernih',
      'Kreator yang menjalankan iklan dari AI Money Blueprint dan ingin memperdalam evaluasi datanya',
    ],
    benefits: [
      'Memahami cara membaca metrik kunci pada dashboard Meta Ads secara sistematis.',
      'Mengurangi keputusan emosional saat mengelola anggaran iklan harian.',
      'Memiliki kerangka reset pola pikir sebelum mengoptimasi atau menskalakan kampanye iklan.',
    ],
    modules: [
      {
        code: 'MATERI 01',
        title: 'Reset Pola Pikir & Fondasi Membaca Data Meta Ads',
        summary: 'Memahami peran data iklan agar tidak asal menjalankan atau mematikan kampanye.',
        topics: ['Kerangka pembacaan data iklan', 'Identifikasi masalah di funnel vs materi iklan'],
        sourceStatus: 'verified',
      },
    ],
    previewExcerpt: {
      heading: 'Mengapa Belajar Baca Data Harus Sebelum Menaikkan Budget Iklan',
      note: 'RINGKASAN MATERI',
      body: [
        'Banyak iklan boncos bukan karena produknya tidak laku, melainkan karena pengiklan tidak membaca sinyal data yang sudah diberikan dashboard Meta Ads. META ADS RESET 0.1 berfokus membenahi cara membaca data terlebih dahulu.',
      ],
    },
    bonuses: ['Akses langsung materi via halaman resmi Lynk.id'],
    requiredTools: ['Akun Meta Ads Manager & pemahaman dasar kampanye iklan'],
    faqs: [
      {
        q: 'Apakah materi ini fokus ke teknis tombol atau cara membaca data?',
        a: 'Fokus utamanya adalah belajar membaca data Meta Ads agar keputusan iklan tidak asal jalan.',
      },
      {
        q: 'Di mana halaman pembelian produk ini?',
        a: 'Tersedia langsung di https://lynk.id/nymousex/41ex020o9g6n.',
      },
    ],
  },
  {
    id: 'gemini-pro-flow-18m',
    badge: 'Stok Habis · Cek Lynk.id',
    category: 'AI Subscription',
    title: 'GEMINI PRO + FLOW 18 BULAN',
    tagline:
      'Paket akses Gemini Pro 18 bulan + Flow 1.000 kredit/bulan untuk kebutuhan riset, ide konten, penulisan, coding, dan pembuatan video AI.',
    summary:
      'Paket akses Gemini Pro 18 bulan + Flow 1.000 kredit/bulan untuk riset, brainstorming, coding, dan video AI. (Status halaman saat dicek: stok 0 / cek ketersediaan).',
    fullDescription:
      'GEMINI PRO + FLOW 18 BULAN menawarkan akses jangka panjang 18 bulan ke ekosistem Gemini Pro beserta Flow 1.000 kredit per bulan untuk menunjang riset mendalam, pengembangan ide konten, penulisan, brainstorming, coding, hingga produksi video AI. Catatan: saat terakhir dicek, status stok di Lynk.id berada di angka 0—silakan klik tautan produk untuk melihat pembaruan stok terbaru.',
    imageUrl: '/src/assets/images/gemini_flow_cover_1797557541293.jpg',
    darkImage: '/src/assets/images/gemini_flow_cover_1797557541293.jpg',
    lightImage: undefined,
    imageAlt: 'Foto produk GEMINI PRO + FLOW 18 BULAN NymouseX',
    coverMark: 'NX / AI ACCESS',
    coverTitleLines: ['GEMINI PRO', '+ FLOW', '18 BULAN.'],
    coverAccent: 'cyan',
    problemsSolved: [
      'Biaya langganan bulanan tools AI terasa berat jika harus diperpanjang berulang kali untuk proyek jangka panjang.',
      'Membutuhkan kombinasi kemampuan riset/coding teks sekaligus kuota pembuatan video AI dalam satu paket.',
    ],
    targetAudience: [
      'Kreator konten & marketer yang membutuhkan akses riset + pembuatan video AI rutin',
      'Developer, mahasiswa, dan freelancer yang intens memakai AI untuk coding dan brainstorming',
    ],
    benefits: [
      'Mendukung alur kerja riset, ide konten, penulisan, brainstorming, dan bantuan coding.',
      'Dilengkapi kuota Flow 1.000 kredit/bulan untuk eksplorasi pembuatan video AI.',
      'Durasi akses 18 bulan dalam satu paket praktis (tergantung ketersediaan stok).',
    ],
    modules: [
      {
        code: 'PAKET 01',
        title: 'Akses Gemini Pro (18 Bulan)',
        summary: 'Pendamping riset, penulisan, brainstorming ide, dan coding harian.',
        topics: ['Riset & penyusunan ide konten', 'Penulisan, ringkasan dokumen & coding'],
        sourceStatus: 'verified',
      },
      {
        code: 'PAKET 02',
        title: 'Flow 1.000 Kredit / Bulan',
        summary: 'Alokasi kredit bulanan untuk produksi dan eksperimen video AI.',
        topics: ['1.000 kredit Flow per bulan', 'Pembuatan aset video AI'],
        sourceStatus: 'verified',
      },
    ],
    previewExcerpt: {
      heading: 'Status Ketersediaan Paket 18 Bulan',
      note: 'CATATAN STOK',
      body: [
        'Pada pemeriksaan halaman publik terakhir, status stok paket GEMINI PRO + FLOW 18 BULAN di Lynk.id tercantum 0 / belum tersedia. Silakan buka link Lynk.id produk ini secara berkala untuk mengecek restock atau pilih alternatif Google Gemini Subscription 1 Month yang tersedia.',
      ],
    },
    bonuses: ['Cek alternatif aktif: Google Gemini Subscription 1 Month di etalase'],
    requiredTools: ['Akun Google & instruksi aktivasi sesuai halaman produk Lynk.id'],
    faqs: [
      {
        q: 'Apakah stok paket 18 bulan ini sedang tersedia sekarang?',
        a: 'Saat halaman Lynk.id dicek terakhir, stok tercatat 0 / tidak tersedia. Kamu bisa cek langsung tautan https://lynk.id/nymousex/75mzvn774l7k untuk melihat pembaruan stok terbaru.',
      },
    ],
    sourceVerificationNote:
      'Status halaman saat terakhir dicek: stok 0 / tidak tersedia. Pastikan mengecek ketersediaan terbaru langsung di https://lynk.id/nymousex/75mzvn774l7k sebelum melakukan transaksi.',
  },
  {
    id: 'google-gemini-1m',
    badge: 'Subscription · Family Sharing',
    category: 'AI Subscription',
    title: 'Google Gemini Subscription 1 Month',
    tagline:
      'Paket langganan akses Gemini Pro, Imagen 4, dan Veo 3 dengan aktivasi praktis melalui undangan Google Family Sharing—siap untuk penulisan, riset, pembuatan gambar, dan video AI.',
    summary:
      'Langganan akses Gemini Pro, Imagen 4, dan Veo 3 (opsi bulanan/tahunan) via undangan Google Family Sharing untuk menulis, riset, gambar, dan video AI.',
    fullDescription:
      'Google Gemini Subscription 1 Month memberikan akses ke rangkaian kemampuan AI Google dalam satu langganan—mulai dari Gemini Pro untuk riset dan penulisan, Imagen 4 untuk generasi gambar beresolusi tajam, hingga Veo 3 untuk pembuatan video AI. Aktivasi dilakukan melalui undangan Google Family Sharing dan tersedia pilihan durasi bulanan maupun tahunan di halaman produk.',
    imageUrl: '/src/assets/images/gemini_sub_cover_1797557544076.jpg',
    darkImage: '/src/assets/images/gemini_sub_cover_1797557544076.jpg',
    lightImage: undefined,
    imageAlt: 'Foto produk Google Gemini Subscription 1 Month NymouseX',
    coverMark: 'NX / SUBSCRIPTION',
    coverTitleLines: ['GOOGLE GEMINI', 'IMAGEN 4', '& VEO 3.'],
    coverAccent: 'purple',
    problemsSolved: [
      'Ingin mencoba dan memakai Gemini Pro, Imagen 4, dan Veo 3 secara praktis untuk kebutuhan konten maupun kerja.',
      'Membutuhkan fleksibilitas langganan 1 bulan terlebih dahulu (dengan opsi tahunan bila cocok).',
    ],
    targetAudience: [
      'Kreator visual & video yang membutuhkan Imagen 4 dan Veo 3',
      'Pelajar, penulis, dan pekerja digital yang rutin memakai Gemini Pro untuk riset',
      'Pengguna yang mencari aktivasi via undangan Google Family Sharing',
    ],
    benefits: [
      'Akses terintegrasi ke Gemini Pro, Imagen 4 (gambar AI), dan Veo 3 (video AI).',
      'Aktivasi menggunakan undangan Google Family Sharing.',
      'Tersedia pilihan paket bulanan maupun tahunan di halaman resmi Lynk.id.',
    ],
    modules: [
      {
        code: 'AKSES 01',
        title: 'Gemini Pro + Imagen 4 + Veo 3',
        summary: 'Kombinasi model teks/riset, generator gambar, dan generator video AI Google.',
        topics: ['Gemini Pro untuk penulisan & riset', 'Imagen 4 & Veo 3 untuk aset visual & video'],
        sourceStatus: 'verified',
      },
      {
        code: 'AKSES 02',
        title: 'Aktivasi via Google Family Sharing',
        summary: 'Proses bergabung menggunakan undangan resmi ke akun Google kamu.',
        topics: ['Undangan Google Family Sharing', 'Pilihan opsi durasi bulanan / tahunan'],
        sourceStatus: 'verified',
      },
    ],
    previewExcerpt: {
      heading: 'Catatan Aktivasi Google Family Sharing',
      note: 'INFO AKTIVASI',
      body: [
        'Setelah melakukan pemesanan di Lynk.id, aktivasi akses diproses melalui undangan Google Family Sharing sesuai syarat dan panduan yang tertera di halaman produk.',
      ],
    },
    bonuses: ['Opsi perpanjangan bulanan atau upgrade ke paket tahunan'],
    requiredTools: ['Akun Google aktif yang memenuhi syarat undangan Google Family Sharing'],
    faqs: [
      {
        q: 'Bagaimana proses aktivasi langganan ini?',
        a: 'Aktivasi dilakukan melalui undangan Google Family Sharing setelah pemesanan di halaman resmi https://lynk.id/nymousex/r1d5zpqyz8ny.',
      },
      {
        q: 'Apa saja fitur yang didapatkan?',
        a: 'Mencakup akses Gemini Pro, Imagen 4, dan Veo 3 untuk kebutuhan penulisan, riset, pembuatan gambar, dan video AI.',
      },
    ],
  },
  {
    id: 'claude-motion-graphic',
    badge: 'Workflow 4K · Tanpa Pro',
    category: 'Claude & Motion',
    title: 'Video Motion Graphic di Claude (Tanpa Claude Pro)',
    tagline:
      'Workflow & panduan lengkap membuat video motion graphic di Claude AI tanpa harus berlangganan Claude Pro—mendukung rasio 9:16, 16:9, dan 1:1, voice over, serta ekspor hingga 4K.',
    summary:
      'Panduan & workflow bikin video motion graphic pakai Claude tanpa Claude Pro. Mendukung format 9:16, 16:9, 1:1, voice over, ekspor 4K, dan video tutorial.',
    fullDescription:
      'Produk ini membagikan alur kerja praktis untuk menghasilkan video motion graphic dengan bantuan Claude AI tanpa perlu berlangganan paket Claude Pro. Kamu bisa menyesuaikan hasil ke berbagai format rasio layar populer (9:16 untuk Reels/TikTok/Shorts, 16:9 untuk YouTube, dan 1:1 untuk feed), menambahkan voice over, serta mengekspor video hingga resolusi 4K lengkap dengan materi video tutorial.',
    imageUrl: '/src/assets/images/claude_motion_cover_1797557543396.jpg',
    darkImage: '/src/assets/images/claude_motion_cover_1797557543396.jpg',
    lightImage: undefined,
    imageAlt: 'Foto produk Video Motion Graphic di Claude Tanpa Claude Pro NymouseX',
    coverMark: 'NX / MOTION WORKFLOW',
    coverTitleLines: ['MOTION', 'GRAPHIC', 'DI CLAUDE.'],
    coverAccent: 'cyan',
    problemsSolved: [
      'Ingin membuat video motion graphic rapi dengan Claude, tetapi terkendala biaya langganan Claude Pro.',
      'Butuh satu workflow fleksibel yang mendukung format vertikal (9:16), lanskap (16:9), dan persegi (1:1).',
      'Kualitas video hasil ekspor sering pecah dan belum dilengkapi alur pengisian voice over.',
    ],
    targetAudience: [
      'Kreator konten YouTube, Instagram Reels, dan TikTok',
      'Freelancer jasa pembuatan video promosi / explainer singkat',
      'Pemula yang ingin memaksimalkan Claude tanpa langganan Claude Pro',
    ],
    benefits: [
      'Bisa dijalankan tanpa perlu berlangganan paket Claude Pro.',
      'Mendukung berbagai gaya dan rasio video (9:16, 16:9, dan 1:1) sekaligus.',
      'Mendukung penambahan voice over dan ekspor video jernih hingga resolusi 4K.',
    ],
    modules: [
      {
        code: 'FLOW 01',
        title: 'Setup Workflow Claude Tanpa Pro',
        summary: 'Cara menjalankan pembuatan motion graphic secara efektif tanpa akun berbayar.',
        topics: ['Persiapan environment & prompt motion', 'Pemilihan gaya visual multi-format'],
        sourceStatus: 'verified',
      },
      {
        code: 'FLOW 02',
        title: 'Multi-Rasio (9:16, 16:9, 1:1), Voice Over & Ekspor 4K',
        summary: 'Panduan lengkap melalui materi video tutorial hingga final render 4K.',
        topics: ['Format 9:16, 16:9, 1:1', 'Integrasi voice over & ekspor 4K', 'Materi video tutorial'],
        sourceStatus: 'verified',
      },
    ],
    previewExcerpt: {
      heading: 'Fleksibilitas Multi-Platform dalam Satu Alur Kerja',
      note: 'FITUR UTAMA WORKFLOW',
      body: [
        'Dari satu konsep naskah dan gaya animasi, kamu dapat memproduksi video promosi maupun edukasi dalam rasio vertikal 9:16, widescreen 16:9, maupun square 1:1 dengan tambahan voice over dan output ekspor hingga 4K.',
      ],
    },
    bonuses: ['Materi video tutorial langkah demi langkah'],
    requiredTools: ['Laptop/PC & akun Claude (non-Pro tetap bisa digunakan sesuai panduan)'],
    faqs: [
      {
        q: 'Apakah wajib punya akun Claude Pro untuk mengikuti panduan ini?',
        a: 'Tidak wajib. Workflow ini memang dirancang agar kamu tetap bisa membuat video motion graphic di Claude tanpa langganan Claude Pro.',
      },
      {
        q: 'Di mana link checkout produk ini?',
        a: 'Klik Beli Sekarang untuk langsung menuju https://lynk.id/nymousex/n2wn8l98wjjz.',
      },
    ],
  },
  {
    id: 'flowmotion-claude-skill',
    badge: 'FlowMotion · Claude Code + Remotion',
    category: 'Claude & Motion',
    title: 'Skill Edit Motion Graphic Claude (FlowMotion)',
    tagline:
      'Skill "FlowMotion" untuk Claude Code + Remotion yang mengubah rekaman suara, video talking head, naskah, atau brief menjadi motion graphic yang sinkron dengan narasi—lengkap dengan file skill ZIP & panduan PDF.',
    summary:
      'FlowMotion skill (ZIP) + panduan PDF untuk Claude Code + Remotion: ubah rekaman suara, video talking head, naskah, atau brief jadi motion graphic sinkron narasi.',
    fullDescription:
      'Skill Edit Motion Graphic Claude (FlowMotion) menghadirkan paket skill (.zip) khusus untuk Claude Code + Remotion beserta panduan penggunaan PDF. Dengan alur ini, rekaman suara, video talking head, naskah, maupun brief ide dapat diolah menjadi animasi motion graphic terprogram yang timing visualnya selaras dengan alur narasi.',
    imageUrl: '/src/assets/images/flowmotion_skill_cover_1797557540394.jpg',
    darkImage: '/src/assets/images/flowmotion_skill_cover_1797557540394.jpg',
    lightImage: undefined,
    imageAlt: 'Foto produk Skill Edit Motion Graphic Claude FlowMotion NymouseX',
    coverMark: 'NX / FLOWMOTION',
    coverTitleLines: ['FLOWMOTION', 'CLAUDE CODE', '+ REMOTION.'],
    coverAccent: 'violet',
    problemsSolved: [
      'Mengedit motion graphic manual untuk video talking head atau voice over memakan waktu berjam-jam.',
      'Animasi teks dan elemen grafis sering meleset timing-nya dari pengucapan narator.',
      'Membutuhkan workflow berbasis kode (Remotion) yang mudah diarahkan lewat brief atau naskah di Claude Code.',
    ],
    targetAudience: [
      'Video editor & kreator talking head YouTube/Reels',
      'Developer atau AI builder yang memakai Claude Code & Remotion',
      'Agensi konten yang ingin mempercepat produksi motion graphic sinkron narasi',
    ],
    benefits: [
      'Mengubah input rekaman suara, video talking head, naskah, atau brief menjadi motion graphic.',
      'Timing elemen visual disinkronkan langsung dengan irama narasi menggunakan Remotion.',
      'Sudah termasuk paket file skill (ZIP) siap pakai dan panduan penggunaan (PDF).',
    ],
    modules: [
      {
        code: 'SKILL 01',
        title: 'Paket Skill FlowMotion (.zip) & Integrasi Claude Code + Remotion',
        summary: 'Pemasangan paket skill FlowMotion agar Claude Code memahami struktur project Remotion.',
        topics: ['Paket skill FlowMotion (.zip)', 'Panduan penggunaan lengkap (PDF)'],
        sourceStatus: 'verified',
      },
      {
        code: 'SKILL 02',
        title: 'Sinkronisasi Narasi (Suara / Talking Head / Naskah / Brief)',
        summary: 'Mengubah bahan mentah menjadi timeline motion graphic yang selaras dengan narasi.',
        topics: [
          'Input rekaman suara & video talking head',
          'Konversi naskah/brief ke scene motion graphic Remotion',
        ],
        sourceStatus: 'verified',
      },
    ],
    previewExcerpt: {
      heading: 'Cara Kerja FlowMotion: Dari Narasi ke Motion Graphic Terjadwal',
      note: 'ARAHAN SKILL',
      body: [
        'Cukup siapkan rekaman suara, video talking head, naskah, atau brief—skill FlowMotion membantu Claude Code menyusun komposisi Remotion agar kemunculan teks, highlight, dan transisi grafis mengikuti ritme narasi secara rapi.',
      ],
    },
    bonuses: ['Panduan penggunaan FlowMotion dalam format PDF'],
    requiredTools: ['Claude Code & environment Node.js / Remotion di komputer'],
    faqs: [
      {
        q: 'Format file apa yang didapat dalam pembelian skill FlowMotion ini?',
        a: 'Kamu akan menerima paket skill dalam format ZIP beserta panduan penggunaan lengkap dalam format PDF.',
      },
      {
        q: 'Di mana link produk resmi FlowMotion di Lynk.id?',
        a: 'Tersedia langsung di https://lynk.id/nymousex/5xg22088dkye.',
      },
    ],
  },
];

export const FAQS = [
  {
    q: 'Website seperti apa yang bisa dibuat NymouseX?',
    a: 'Kami berfokus pada website bisnis, restoran dan F&B, landing page, company profile, katalog produk, serta kebutuhan pengembangan digital khusus.',
  },
  {
    q: 'Bagaimana cara membeli AI Money Blueprint dan produk digital lainnya?',
    a: 'Setiap produk di etalase sudah terhubung ke tautan halaman produk masing-masing di Lynk.id. Klik Beli Sekarang untuk melihat harga terbaru dan langsung checkout.',
  },
  {
    q: 'Apakah materi di AI Money Blueprint bisa dipraktikkan oleh pemula?',
    a: 'Ya. Materinya disusun bertahap dalam 10 modul—mulai dari mindset peluang AI, mencari ide & validasi produk, membuat ebook dengan AI, copywriting, funnel Scalev, hingga video promosi AI & Meta Ads.',
  },
  {
    q: 'Bagaimana cara memulai project jasa website dengan NymouseX?',
    a: 'Klik tombol Kirim Brief / Tanya di footer untuk mengirimkan pertanyaan atau kebutuhan project kamu secara langsung kepada tim kami.',
  },
];
