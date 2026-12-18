/**
 * Service: generateBlogArticleContent
 *
 * Dipisahkan sebagai modul service independen agar:
 * 1. Berjalan langsung & bebas error di mode prototype client-side.
 * 2. Siap dihubungkan ke Gemini API route di Vercel (via env `VITE_BLOG_GENERATOR_API`)
 *    tanpa merombak UI Admin Dashboard maupun Blog Editor.
 */

import {
  BlogArticle,
  BlogCategory,
  BlogTemplateType,
  estimateReadTimeMinutes,
  slugifyBlogTitle,
} from '../data/blogTypes';
import { createBlockId, formatRupiah, ManagedProduct } from '../data/productTypes';

export interface GenerateBlogArticleInput {
  product: ManagedProduct;
  templateType: BlogTemplateType;
  primaryKeyword?: string;
}

export interface GeneratedBlogArticleResult {
  article: BlogArticle;
  source: 'local-seo-generator' | 'vercel-gemini-api';
}

function mapProductCategoryToBlogCategory(product: ManagedProduct): BlogCategory {
  if (product.category === 'Ads & Growth') return 'Ads & Growth';
  if (product.category === 'Claude & Motion' || product.category === 'AI Subscription') {
    return 'Tutorial & Tools';
  }
  return 'AI & Bisnis Digital';
}

function cleanShortProductName(title: string): string {
  return title.split(/[–—]/)[0].trim() || title.trim();
}

export async function generateBlogArticleContent(
  input: GenerateBlogArticleInput
): Promise<GeneratedBlogArticleResult> {
  const { product, templateType, primaryKeyword } = input;
  const shortName = cleanShortProductName(product.title);
  const keyword = (primaryKeyword || shortName).trim();

  // Optional Vercel Gemini API route hook
  const apiEndpoint = import.meta.env.VITE_BLOG_GENERATOR_API as string | undefined;
  if (apiEndpoint) {
    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productTitle: product.title,
          productSummary: product.fullDescription || product.summary,
          templateType,
          primaryKeyword: keyword,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { article?: BlogArticle };
        if (data.article && data.article.title && data.article.contentMarkdown) {
          return { article: data.article, source: 'vercel-gemini-api' };
        }
      }
    } catch {
      // Fallback safely to local smart SEO generator
    }
  }

  const blogCategory = mapProductCategoryToBlogCategory(product);
  const topProblems =
    product.problemsSolved.length > 0
      ? product.problemsSolved.slice(0, 4)
      : [
          `Bingung menyusun urutan langkah yang efektif saat mempelajari ${keyword}`,
          'Terlalu banyak tutorial terpencar sehingga eksekusi sering tertunda',
          'Kesulitan menjaga kualitas hasil agar konsisten dan siap dipublikasikan',
        ];

  const topBenefits =
    product.benefits.length > 0
      ? product.benefits.slice(0, 5)
      : [
          `Alur kerja terstruktur dari nol hingga hasil siap pakai bersama ${shortName}`,
          'Menghemat waktu riset dan uji coba yang sering membuat pemula berhenti di tengah jalan',
          'Panduan praktis yang bisa langsung dipraktikkan hari ini',
        ];

  const topModules = product.modules.slice(0, 4);

  let title = '';
  let excerpt = '';
  let contentMarkdown = '';

  if (templateType === 'tutorial') {
    title = `Panduan Lengkap ${keyword}: Langkah Praktis dari Nol Menggunakan ${shortName}`;
    excerpt = `Pelajari alur kerja terstruktur untuk menguasai ${keyword} dengan cepat menggunakan pendekatan praktis dari ${shortName}, cocok untuk pemula hingga kreator.`;
    contentMarkdown = `## Mengapa ${keyword} Penting Dikuasai Sekarang?

Di tengah cepatnya perkembangan ekosistem digital saat ini, menguasai **${keyword}** dengan alur kerja yang tepat menjadi pembeda utama antara orang yang hanya menonton teori dan mereka yang benar-benar menghasilkan karya nyata.

Namun pada praktiknya, banyak pemula dan kreator masih tersendat oleh beberapa kendala berikut:

${topProblems.map((p) => `- ${p}`).join('\n')}

## Persiapan Awal Sebelum Mempraktikkan ${keyword}

Sebelum masuk ke eksekusi teknis, pastikan Anda memiliki target hasil yang terukur. Fokuslah pada satu proyek atau satu tujuan konkret terlebih dahulu agar progres terasa nyata dalam 7 hari pertama.

### Langkah 1: Pahami Peta Kerja & Struktur Inti
${product.fullDescription || product.summary}

### Langkah 2: Ikuti Tahapan Eksekusi Secara Berurutan
Agar tidak kewalahan, pecah proses belajar menjadi langkah kecil yang bisa langsung dicentang satu per satu:

${(topModules.length > 0
  ? topModules.map((m) => `- **${m.title}**: ${m.summary}`)
  : topBenefits.map((b) => `- ${b}`)
).join('\n')}

### Langkah 3: Evaluasi Hasil & Optimalkan Kecepatan Kerja
Setelah versi pertama selesai, lakukan evaluasi sederhana berdasarkan respons audiens atau kualitas output. Dengan template dan sistem yang tepat, pengulangan proyek kedua dan ketiga akan jauh lebih cepat.

## Kesimpulan & Langkah Berikutnya

Anda tidak harus memulai dari nol sendirian. Menggunakan panduan siap pakai seperti **${shortName}** membantu memangkas waktu trial-and-error dan memberi arah yang jelas sejak hari pertama.

> Rekomendasi: Jika Anda ingin mengakses seluruh panduan, template, dan bonus pendamping secara lengkap dengan harga promo ${formatRupiah(product.pricePromo)}, klik kartu penawaran di bawah artikel ini.`;
  } else if (templateType === 'case-study') {
    title = `Bedah Lengkap ${shortName}: Solusi Praktis untuk ${keyword} Tanpa Ribet`;
    excerpt = `Review dan bedah mendalam bagaimana ${shortName} membantu menyelesaikan kendala ${keyword} secara terstruktur, lengkap dengan rincian isi paket dan siapa yang paling cocok menggunakannya.`;
    contentMarkdown = `## Latar Belakang Masalah di Balik ${keyword}

Banyak orang sudah mencoba berbagai cara untuk menuntaskan **${keyword}**, tetapi hasilnya sering kali tidak sebanding dengan waktu yang dihabiskan. Umumnya ada pola hambatan yang berulang:

${topProblems.map((p) => `- ${p}`).join('\n')}

## Bedah Solusi: Apa yang Ditawarkan ${shortName}?

**${product.title}** dirancang khusus sebagai jawaban praktis atas hambatan tersebut. ${product.fullDescription || product.summary}

### Poin Nilai Utama di Dalam Paket
Berikut rangkuman keunggulan yang paling terasa saat mempraktikkan materi di dalamnya:

${topBenefits.map((b) => `- ${b}`).join('\n')}

### Siapa yang Paling Cocok Menggunakan ${shortName}?
- Pemula yang ingin jalur belajar runtut tanpa harus meraba-raba dari awal.
- Kreator konten, freelancer, maupun online seller yang ingin mempercepat produksi dan eksekusi harian.
- Siapa saja yang mencari panduan langsung praktik dengan investasi hemat (${formatRupiah(product.pricePromo)}).

## Ringkasan Bedah Produk

Dibandingkan menghabiskan berminggu-minggu mencoba sendiri secara acak, memiliki kerangka kerja teruji dari **${shortName}** membuat Anda bisa langsung fokus pada hasil.

> Lihat rincian modul lengkap, bonus eksklusif, serta penawaran promo terbarunya melalui kartu produk di akhir halaman ini.`;
  } else {
    // listicle
    title = `5 Tips Cepat Menguasai ${keyword} Lebih Efisien (Panduan ${shortName})`;
    excerpt = `Kumpulan tips praktis dan langsung pakai untuk mempercepat hasil ${keyword} tanpa perlu skill teknis rumit—dirangkum dari alur kerja ${shortName}.`;
    contentMarkdown = `## Ingin Hasil ${keyword} Lebih Cepat Tanpa Buang Waktu?

Sering kali yang membuat progres lambat bukanlah kurangnya niat, melainkan cara eksekusi yang masih berputar-putar. Terapkan **5 tips ringkas** berikut untuk mempercepat hasil Anda di bidang **${keyword}**.

## 1. Mulai dari Masalah Spesifik, Bukan Kesempurnaan
Hindari menunggu semua terasa sempurna sebelum mulai. Fokus selesaikan satu masalah paling mendesak dari daftar kendala berikut:

${topProblems.slice(0, 3).map((p) => `- ${p}`).join('\n')}

## 2. Gunakan Kerangka Kerja & Template Siap Pakai
Jangan selalu memulai dari halaman kosong. Memakai struktur yang sudah teruji memangkas hingga separuh waktu pengerjaan Anda.

## 3. Fokus pada Output yang Terukur
${topBenefits[0] || `Bangun kebiasaan menuntaskan satu deliverables nyata setiap sesi praktik ${keyword}.`}

## 4. Terapkan Urutan Materi Secara Bertahap
${topBenefits.slice(1, 4).map((b) => `- ${b}`).join('\n')}

## 5. Manfaatkan Panduan Lengkap untuk Mempercepat Skala
Jika Anda ingin melompat lebih cepat tanpa mengulang kesalahan umum pemula, **${shortName}** merangkum seluruh alur kerja, contoh, dan bonus pendamping dalam satu paket ringkas.

> Cek detail lengkap dan harga promo ${formatRupiah(product.pricePromo)} melalui kartu penawaran resmi di bawah ini.`;
  }

  const now = new Date().toISOString();
  const slug = `${slugifyBlogTitle(title)}-${Date.now().toString(36).slice(-3)}`;
  const metaDescription =
    excerpt.length > 158 ? `${excerpt.slice(0, 155)}...` : excerpt;

  const keywords = Array.from(
    new Set(
      [
        keyword.toLowerCase(),
        shortName.toLowerCase(),
        product.category.toLowerCase(),
        'nymousex',
        'produk digital',
      ].filter(Boolean)
    )
  );

  const article: BlogArticle = {
    id: createBlockId('blog'),
    title,
    slug,
    excerpt,
    metaTitle: `${title} | NymouseX`,
    metaDescription,
    keywords,
    category: blogCategory,
    status: 'published',
    templateType,
    coverImage: product.darkImage || product.imageUrl || undefined,
    contentMarkdown,
    ctaBoxTitle: `Siap Mempraktikkan ${shortName} Hari Ini?`,
    ctaBoxDescription: `Akses panduan lengkap ${product.title} beserta bonus eksklusifnya dengan harga promo ${formatRupiah(product.pricePromo)}.`,
    ctaBoxButtonLabel: `Lihat Detail ${shortName}`,
    relatedProductId: product.id,
    views: 1,
    readTimeMinutes: estimateReadTimeMinutes(contentMarkdown),
    publishedAt: now,
    updatedAt: now,
    isFeatured: true,
  };

  return {
    article,
    source: 'local-seo-generator',
  };
}
