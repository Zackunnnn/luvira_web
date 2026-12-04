import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, Calendar, ShoppingBag } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { Footer } from '@/components/sections/Footer';
import { getAllNasihat, getNasihatBySlug } from '@/data/nasihat';

interface NasihatDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllNasihat().map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: NasihatDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getNasihatBySlug(slug);

  if (!article) {
    return {
      title: 'Artikel Tidak Ditemukan',
    };
  }

  const ogImage = article.thumbnail || '/og-image.jpg';

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/nasihat/${article.slug}`,
    },
    openGraph: {
      title: `${article.title} | Luvira Official`,
      description: article.excerpt,
      url: `https://luvira.id/nasihat/${article.slug}`,
      type: 'article',
      publishedTime: article.publishedAt,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${article.title} | Luvira Official`,
      description: article.excerpt,
      images: [ogImage],
    },
  };
}

function formatTanggalLengkap(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default async function NasihatDetailPage({
  params,
}: NasihatDetailPageProps) {
  const { slug } = await params;
  const article = getNasihatBySlug(slug);

  if (!article) {
    notFound();
  }

  const blocks = article.content
    .split('\n\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/nasihat"
              aria-label="Kembali ke daftar nasehat"
              className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:text-deep-forest hover:border-deep-forest/40 transition-all shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <BrandLogo size="sm" theme="light" />
          </div>
          <Link
            href="/#catalog"
            className="px-3.5 py-1.5 rounded-xl bg-deep-forest text-warm-cream font-bold text-xs hover:bg-deep-forest/90 transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-dusty-rose" />
            <span>Belanja Sekarang</span>
          </Link>
        </div>
      </header>

      {/* Konten Artikel */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
        <article className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
          {article.thumbnail && (
            <div className="relative aspect-[16/9] w-full bg-stone-100">
              <Image
                src={article.thumbnail}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            {/* Header Artikel */}
            <div className="space-y-4 border-b border-stone-100 pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary" className="gap-1.5">
                  <BookOpen className="w-3 h-3" />
                  <span>Nasehat Luvira</span>
                </Badge>
                <time
                  dateTime={article.publishedAt}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500"
                >
                  <Calendar className="w-3.5 h-3.5 text-stone-400" />
                  <span>{formatTanggalLengkap(article.publishedAt)}</span>
                </time>
              </div>

              <h1 className="text-2xl sm:text-3xl font-serif font-black text-stone-900 leading-tight">
                {article.title}
              </h1>
            </div>

            {/* Isi Artikel (teks aman, tanpa dangerouslySetInnerHTML) */}
            <div className="space-y-4 text-sm sm:text-base text-stone-700 leading-relaxed">
              {blocks.map((block, idx) => {
                const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
                const isBulletList =
                  lines.length > 0 && lines.every((line) => line.startsWith('- '));

                if (isBulletList) {
                  return (
                    <ul key={idx} className="list-disc pl-5 space-y-2 text-stone-700">
                      {lines.map((line, liIdx) => (
                        <li key={liIdx}>{line.slice(2)}</li>
                      ))}
                    </ul>
                  );
                }

                const isSectionHeading =
                  /^\d+\.\s+/.test(block) || block.startsWith('Penutup:');

                if (isSectionHeading) {
                  return (
                    <h2
                      key={idx}
                      className="pt-4 text-lg sm:text-xl font-serif font-bold text-deep-forest"
                    >
                      {block}
                    </h2>
                  );
                }

                return <p key={idx}>{block}</p>;
              })}
            </div>

            {/* Atribusi Sumber */}
            {article.source && (
              <div className="rounded-2xl bg-warm-cream border border-stone-200/80 p-4 text-xs text-stone-600">
                <span className="font-bold text-deep-forest">Sumber: </span>
                <span>{article.source}</span>
              </div>
            )}

            {/* Tombol Kembali */}
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <Link
                href="/nasihat"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-deep-forest text-warm-cream font-bold text-xs hover:bg-deep-forest/90 transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar Nasehat</span>
              </Link>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
