import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Sparkles, ShoppingBag } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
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
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Nasehat Luvira Official',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nasehat | Luvira Official',
    description:
      'Kumpulan artikel nasehat, panduan adab berpakaian muslimah, dan hikmah seputar kaus kaki syar’i dari Luvira.',
    images: ['/og-image.jpg'],
  },
};

export default function NasihatPage() {
  const articles = getAllNasihat();

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Kembali ke beranda"
              className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:text-deep-forest hover:border-deep-forest/40 transition-all shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <BrandLogo size="sm" theme="light" />
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/#catalog"
              className="px-3.5 py-1.5 rounded-xl bg-deep-forest text-warm-cream font-bold text-xs hover:bg-deep-forest/90 transition-all flex items-center gap-1.5 shadow-2xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-dusty-rose" />
              <span>Belanja Sekarang</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-deep-forest to-[#1A3326] text-warm-cream py-12 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-dusty-rose">
            <Sparkles className="w-3.5 h-3.5 text-dusty-rose" />
            <span>Panduan &amp; Hikmah Muslimah</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-warm-cream">
            Nasehat &amp; Hikmah Kaus Kaki Syar&apos;i
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 max-w-xl mx-auto leading-relaxed">
            Menemani setiap langkah muslimah dengan panduan menutup aurat, adab berpakaian modest, dan perawatan busana muslimah sesuai sunnah.
          </p>
        </div>
      </section>

      {/* Daftar Artikel Nasehat */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {articles.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8 max-w-md mx-auto space-y-3">
            <BookOpen className="w-10 h-10 text-stone-300 mx-auto" />
            <h2 className="font-bold text-base text-stone-800">Belum Ada Artikel Nasehat</h2>
            <p className="text-xs text-stone-500">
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
