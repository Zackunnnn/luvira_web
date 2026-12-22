import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ShoppingBag } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { buttonVariants } from '@/components/ui/Button';
import { Footer } from '@/components/sections/Footer';
import { AdviceCard } from '@/components/nasihat/AdviceCard';
import { getAllNasihat } from '@/data/nasihat';

export const metadata: Metadata = {
  title: 'Nasehat',
  description:
    'Kumpulan artikel nasehat, panduan adab berpakaian muslimah, dan hikmah seputar kaus kaki syar’i dari Luvira.',
  alternates: {
    canonical: '/nasihat',
  },
  openGraph: {
    title: 'Nasehat | Luvira Official',
    description:
      'Kumpulan artikel nasehat, panduan adab berpakaian muslimah, dan hikmah seputar kaus kaki syar’i dari Luvira.',
    url: 'https://luvira.id/nasihat',
    type: 'website',
    images: [
      {
        url: '/logo-luvira.png',
        width: 672,
        height: 374,
        alt: 'Nasehat Luvira Official',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nasehat | Luvira Official',
    description:
      'Kumpulan artikel nasehat, panduan adab berpakaian muslimah, dan hikmah seputar kaus kaki syar’i dari Luvira.',
    images: ['/logo-luvira.png'],
  },
};

export default function NasihatPage() {
  const articles = getAllNasihat();

  return (
    <div className="min-h-screen bg-warm-cream text-ink flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-warm-cream border-b border-border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              aria-label="Kembali ke beranda"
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

      {/* Hero Banner */}
      <section className="bg-deep-forest text-warm-cream py-12 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-warm-cream/10 border border-warm-cream/20 text-xs font-semibold text-dusty-rose uppercase tracking-wider">
            <span>Panduan &amp; Hikmah Muslimah</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-warm-cream">
            Nasehat &amp; Hikmah Kaus Kaki Syar&apos;i
          </h1>
          <p className="text-xs sm:text-sm text-warm-cream/85 max-w-xl mx-auto leading-relaxed">
            Menemani setiap langkah muslimah dengan panduan menutup aurat, adab berpakaian modest, dan perawatan busana muslimah sesuai sunnah.
          </p>
        </div>
      </section>

      {/* Daftar Artikel Nasehat */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {articles.length === 0 ? (
          <div className="text-center py-16 bg-surface rounded-xl border border-border-subtle p-8 max-w-md mx-auto space-y-3">
            <BookOpen className="w-10 h-10 text-olive-text mx-auto" />
            <h2 className="font-bold text-base text-ink">Belum Ada Artikel Nasehat</h2>
            <p className="text-xs text-ink-muted">
              Artikel hikmah dan panduan syar&apos;i akan segera diterbitkan oleh tim Luvira.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((article) => (
              <AdviceCard key={article.slug} article={article} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
