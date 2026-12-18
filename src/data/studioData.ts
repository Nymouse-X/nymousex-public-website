export interface DetailItem {
  eyebrow: string;
  title: string;
  desc: string;
  items: string[];
  note: string;
  ctaText: string;
  ctaHref: string;
}

export type ProjectCategory = 'F&B' | 'Creative' | 'Local Brand';

export interface StudioProject {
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
  detail: DetailItem;
}

export interface StudioProduct {
  id: string;
  category: string;
  title: string;
  summary: string;
  price: string;
  coverMark: string;
  coverTitleLines: string[];
  detail: DetailItem;
}

export interface ServiceItem {
  no: string;
  title: string;
  desc: string;
  icon: 'browser' | 'fnb' | 'landing' | 'company' | 'catalog' | 'custom';
}

export const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Selected Work', href: '#work' },
  { label: 'Digital Products', href: '#products' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
];

export const VALUES = [
  {
    num: '01 / CLARITY',
    title: 'Purpose before pixels.',
    desc: 'Setiap keputusan desain punya alasan. Kami mulai dari tujuan bisnis, bukan sekadar tampilan.',
  },
  {
    num: '02 / CRAFT',
    title: 'Thoughtful by design.',
    desc: 'Detail visual, pengalaman pengguna, dan performa dirancang sebagai satu kesatuan.',
  },
  {
    num: '03 / MOMENTUM',
    title: 'Made to move forward.',
    desc: 'Solusi digital yang membantu bisnis tampil lebih siap dan ide berkembang lebih jauh.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    no: 'NX / 01',
    title: 'Business Website',
    desc: 'Website profesional untuk memperkuat kredibilitas, menjelaskan layanan, dan membantu pelanggan mengenal bisnismu.',
    icon: 'browser',
  },
  {
    no: 'NX / 02',
    title: 'Restaurant & F&B',
    desc: 'Website untuk restoran, kafe, dan bisnis kuliner dengan menu yang mudah dijelajahi dan informasi yang jelas.',
    icon: 'fnb',
  },
  {
    no: 'NX / 03',
    title: 'Landing Page',
    desc: 'Halaman fokus untuk campaign, promosi, peluncuran produk, dan mengarahkan pengunjung ke satu tindakan.',
    icon: 'landing',
  },
  {
    no: 'NX / 04',
    title: 'Company Profile',
    desc: 'Profil digital yang menyampaikan identitas, keunggulan, dan informasi perusahaan dengan lebih terstruktur.',
    icon: 'company',
  },
  {
    no: 'NX / 05',
    title: 'Product Catalog',
    desc: 'Katalog online yang menampilkan produk secara rapi sehingga calon pelanggan lebih mudah menemukan yang dicari.',
    icon: 'catalog',
  },
  {
    no: 'NX / 06',
    title: 'Custom Digital Build',
    desc: 'Pengembangan khusus untuk kebutuhan digital yang tidak cocok dengan solusi siap pakai.',
    icon: 'custom',
  },
];

export const PROJECTS: StudioProject[] = [
  {
    id: 'sora',
    category: 'F&B',
    metaLeft: 'Concept project / 01',
    metaRight: 'F&B',
    title: 'Sora Coffee House',
    summary:
      'Eksplorasi website kafe dengan nuansa editorial, menu yang mudah dibaca, dan pengalaman brand yang hangat.',
    navBrand: 'SORA / COFFEE',
    navLinks: 'MENU   STORY   VISIT',
    heroTitleLine1: 'A slower kind',
    heroTitleLine2: 'of coffee ritual.',
    heroSub: 'GOOD COFFEE. GOOD COMPANY. EVERY DAY.',
    ctaLabel: 'EXPLORE OUR MENU ↗',
    ctaBg: '#d4bd8d',
    detail: {
      eyebrow: 'Project Concept / F&B',
      title: 'Sora Coffee House',
      desc: 'Eksplorasi website kafe dengan nuansa editorial hangat, struktur menu interaktif, dan informasi lokasi yang langsung terbaca di perangkat mobile.',
      items: [
        'Menu kopi & pastry dengan kategori rapi',
        'Story brand & galeri suasana kedai',
        'Integrasi peta lokasi & tombol reservasi',
      ],
      note: 'CONCEPT / 01',
      ctaText: 'Bangun konsep serupa ↗',
      ctaHref: '#contact',
    },
  },
  {
    id: 'form',
    category: 'Creative',
    metaLeft: 'Concept project / 02',
    metaRight: 'CREATIVE',
    title: 'Form Creative Studio',
    summary: 'Konsep portofolio studio kreatif dengan tipografi tegas dan komposisi minimal.',
    navBrand: 'FORM / STUDIO',
    navLinks: 'WORK   ABOUT   CONTACT',
    heroTitleLine1: 'Make room',
    heroTitleLine2: 'for better ideas.',
    heroSub: 'INDEPENDENT CREATIVE PRACTICE',
    ctaLabel: 'VIEW SELECTED WORK ↗',
    ctaBg: '#8de1d3',
    detail: {
      eyebrow: 'Project Concept / Creative',
      title: 'Form Creative Studio',
      desc: 'Konsep portofolio studio kreatif dengan tipografi tegas, grid asimetris minimalis, dan navigasi showcase karya yang cepat.',
      items: [
        'Layout editorial fokus pada visual karya',
        'Halaman studi kasus yang terstruktur',
        'Form inquiry proyek ringan & responsif',
      ],
      note: 'CONCEPT / 02',
      ctaText: 'Bangun konsep serupa ↗',
      ctaHref: '#contact',
    },
  },
  {
    id: 'atelier',
    category: 'Local Brand',
    metaLeft: 'Concept project / 03',
    metaRight: 'LOCAL BRAND',
    title: 'Atelier Objects',
    summary:
      'Eksplorasi katalog digital untuk brand produk lokal dengan fokus pada presentasi produk dan storytelling material.',
    navBrand: 'ATELIER / OBJECTS',
    navLinks: 'COLLECTION   JOURNAL',
    heroTitleLine1: 'Objects with',
    heroTitleLine2: 'a point of view.',
    heroSub: 'DESIGNED TO BE USED. MADE TO BE KEPT.',
    ctaLabel: 'DISCOVER COLLECTION ↗',
    ctaBg: '#d9b88f',
    detail: {
      eyebrow: 'Project Concept / Local Brand',
      title: 'Atelier Objects',
      desc: 'Katalog digital untuk brand produk lokal dengan penekanan pada fotografi produk, cerita material, dan pengalaman jelajah koleksi.',
      items: [
        'Katalog koleksi dengan filter kategori',
        'Detail produk & catatan material',
        'Siap dihubungkan ke checkout WhatsApp / marketplace',
      ],
      note: 'CONCEPT / 03',
      ctaText: 'Bangun konsep serupa ↗',
      ctaHref: '#contact',
    },
  },
];

export const PRODUCTS: StudioProduct[] = [
  {
    id: 'brand-voice',
    category: 'AI PROMPT PACK',
    title: 'Brand Voice Prompt Kit',
    summary: 'Prompt terstruktur untuk membantu membangun tone of voice dan komunikasi brand.',
    price: 'Coming soon',
    coverMark: 'NYMOUSEX / PROMPT',
    coverTitleLines: ['THE', 'BRAND', 'VOICE KIT.'],
    detail: {
      eyebrow: 'AI Prompt Pack / Digital Product',
      title: 'Brand Voice Prompt Kit',
      desc: 'Kumpulan prompt terstruktur untuk membantu founder dan kreator merumuskan tone of voice, pesan inti, dan copywriting brand yang konsisten.',
      items: [
        '30+ template prompt siap pakai',
        'Framework positioning & persona audiens',
        'Contoh output untuk web & media sosial',
      ],
      note: 'COMING SOON · LYNK.ID',
      ctaText: 'Daftar minat ↗',
      ctaHref: '#contact',
    },
  },
  {
    id: 'ai-agent',
    category: 'UI KIT',
    title: 'AI Agent Interface Kit',
    summary: 'Eksplorasi komponen antarmuka untuk dashboard dan aplikasi AI agent.',
    price: 'Coming soon',
    coverMark: 'NX / INTERFACE',
    coverTitleLines: ['AI AGENT', 'UI SYSTEM'],
    detail: {
      eyebrow: 'UI Kit / Digital Product',
      title: 'AI Agent Interface Kit',
      desc: 'Komponen antarmuka modern bertema gelap untuk membangun dashboard, panel kontrol, dan pengalaman chat AI agent.',
      items: [
        'Komponen chat, status badge & card modular',
        'Sistem warna dark galaxy & tipografi siap pakai',
        'Responsif untuk desktop & mobile',
      ],
      note: 'COMING SOON · LYNK.ID',
      ctaText: 'Daftar minat ↗',
      ctaHref: '#contact',
    },
  },
  {
    id: 'studio-web',
    category: 'WEBSITE TEMPLATE',
    title: 'Studio Website Template',
    summary: 'Fondasi website modern untuk studio, freelancer, dan bisnis kreatif.',
    price: 'Coming soon',
    coverMark: 'NX / WEB TEMPLATE',
    coverTitleLines: ['STUDIO', 'WEB KIT.'],
    detail: {
      eyebrow: 'Website Template / Digital Product',
      title: 'Studio Website Template',
      desc: 'Fondasi landing page satu file yang ringan, cepat, dan mudah dikustomisasi untuk studio, agensi kecil, dan freelancer.',
      items: [
        'Kode HTML, CSS & JS bersih tanpa ribet',
        'Bagian Services, Work, FAQ & Brief Form',
        'Dioptimalkan untuk performa & SEO dasar',
      ],
      note: 'COMING SOON · LYNK.ID',
      ctaText: 'Daftar minat ↗',
      ctaHref: '#contact',
    },
  },
  {
    id: 'growth-guide',
    category: 'E-BOOK / GUIDE',
    title: 'Digital Growth Field Guide',
    summary: 'Panduan praktis untuk merapikan fondasi digital sebuah bisnis.',
    price: 'Coming soon',
    coverMark: 'NX / FIELD GUIDE',
    coverTitleLines: ['DIGITAL', 'GROWTH', 'NOTES.'],
    detail: {
      eyebrow: 'E-Book & Guide / Digital Product',
      title: 'Digital Growth Field Guide',
      desc: 'Panduan ringkas dan praktis untuk merapikan fondasi digital bisnis agar lebih dipercaya calon pelanggan online.',
      items: [
        'Checklist audit website & halaman penawaran',
        'Struktur copywriting yang mengarahkan aksi',
        'Tips peluncuran & iterasi cepat',
      ],
      note: 'COMING SOON · LYNK.ID',
      ctaText: 'Daftar minat ↗',
      ctaHref: '#contact',
    },
  },
];

export const PROCESS_STEPS = [
  {
    no: '01 / DISCOVER',
    title: 'Understand the goal.',
    desc: 'Kita bahas bisnis, target pengunjung, kebutuhan, dan hasil yang ingin dicapai.',
  },
  {
    no: '02 / DESIGN',
    title: 'Shape the direction.',
    desc: 'Menentukan struktur, alur pengguna, dan arah visual sebelum masuk pengembangan.',
  },
  {
    no: '03 / BUILD',
    title: 'Make it work.',
    desc: 'Mengembangkan website responsif dengan perhatian pada detail dan performa.',
  },
  {
    no: '04 / LAUNCH',
    title: 'Ready for the world.',
    desc: 'Pengujian, penyempurnaan, dan persiapan peluncuran sesuai ruang lingkup proyek.',
  },
];

export const FAQS = [
  {
    q: 'Website seperti apa yang bisa dibuat NymouseX?',
    a: 'Kami berfokus pada website bisnis, restoran dan F&B, landing page, company profile, katalog produk, serta kebutuhan pengembangan digital khusus.',
  },
  {
    q: 'Apakah bisa membuat website untuk bisnis kecil?',
    a: 'Bisa. Ruang lingkup dan pendekatan akan disesuaikan dengan kebutuhan, tujuan, dan anggaran proyek.',
  },
  {
    q: 'Bagaimana cara membeli produk digital?',
    a: 'Produk yang sudah tersedia nantinya akan memiliki halaman informasi dan tautan checkout melalui Lynk.id. Saat ini katalog masih berupa preview konsep.',
  },
  {
    q: 'Berapa lama pengerjaan website?',
    a: 'Waktu pengerjaan bergantung pada jumlah halaman, fitur, kesiapan konten, dan kompleksitas desain. Estimasi akan dibahas setelah kebutuhan proyek dipahami.',
  },
  {
    q: 'Bagaimana cara memulai project?',
    a: 'Isi form brief singkat di bagian Contact atau salin email kami untuk diskusi awal. Kami akan menindaklanjuti melalui kanal kontak yang kamu cantumkan.',
  },
];
