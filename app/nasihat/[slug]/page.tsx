import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, Calendar, ShoppingBag } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { buttonVariants } from '@/components/ui/Button';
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

  const ogImage = article.thumbnail || '/logo-luvira.png';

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
    <div className="min-h-screen bg-warm-cream text-ink flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-warm-cream border-b border-border-subtle">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link
              href="/nasihat"
              aria-label="Kembali ke daftar nasehat"
              className="w-11 h-11 rounded-lg bg-surface border border-border-subtle text-ink-muted hover:text-deep-forest hover:border-olive/50 transition-colors flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <BrandLogo size="sm" theme="light" priority />
          </div>
          <Link
            href="/#catalog"
            className={buttonVariants({ variant: 'primary', size: 'md', className: 'text-xs' })}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-dusty-rose" />
            <span>Belanja Sekarang</span>
          </Link>
        </div>
      </header>

      {/* Konten Artikel */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
        <Card className="overflow-hidden">
          <article>
            {article.thumbnail && (
              <div className="relative aspect-[16/9] w-full bg-soft-sand">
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
              <div className="space-y-4 border-b border-border-subtle pb-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary" className="gap-1.5">
                    <BookOpen className="w-3 h-3" />
                    <span>Nasehat Luvira</span>
                  </Badge>
                  <time
                    dateTime={article.publishedAt}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatTanggalLengkap(article.publishedAt)}</span>
                  </time>
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-deep-forest leading-tight">
                  {article.title}
                </h1>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-ink-muted leading-relaxed">
                {blocks.map((block, idx) => {
                  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
                  const isBulletList =
                    lines.length > 0 && lines.every((line) => line.startsWith('- '));

                  if (isBulletList) {
                    return (
                      <ul key={idx} className="list-disc pl-5 space-y-2 text-ink-muted">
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
                      <h2 key={idx} className="pt-4 text-lg sm:text-xl font-bold text-deep-forest">
                        {block}
                      </h2>
                    );
                  }

                  return <p key={idx}>{block}</p>;
                })}
              </div>

              {article.source && (
                <div className="rounded-xl bg-warm-cream border border-border-subtle p-4 text-xs text-ink-muted">
                  <span className="font-bold text-deep-forest">Sumber: </span>
                  <span>{article.source}</span>
                </div>
              )}

              <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                <Link
                  href="/nasihat"
                  className={buttonVariants({ variant: 'primary', size: 'md', className: 'text-xs' })}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Daftar Nasehat</span>
                </Link>
              </div>
            </div>
          </article>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
