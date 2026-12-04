import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Clock, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { NasihatArticle } from '@/data/nasihat';

interface AdviceCardProps {
  article: NasihatArticle;
}

function formatTanggalIndonesia(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AdviceCard({ article }: AdviceCardProps) {
  return (
    <article className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Thumbnail atau fallback visual */}
        <Link
          href={`/nasihat/${article.slug}`}
          className="block relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-deep-forest to-[#1A3326]"
        >
          {article.thumbnail ? (
            <Image
              src={article.thumbnail}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-warm-cream/90">
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#D78A7E_1px,transparent_1px)] [background-size:14px_14px]" />
              <div className="relative z-10 flex flex-col items-center gap-2">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-dusty-rose" />
                </div>
                <span className="text-[11px] font-semibold tracking-wider uppercase text-warm-cream/80">
                  Nasehat Luvira
                </span>
              </div>
            </div>
          )}
        </Link>

        {/* Konten ringkas kartu */}
        <div className="p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2 text-xs text-stone-400">
            <Badge variant="secondary" className="gap-1.5">
              <BookOpen className="w-3 h-3" />
              <span>Nasehat</span>
            </Badge>
            <time
              dateTime={article.publishedAt}
              className="flex items-center gap-1 text-[11px] font-medium text-stone-500"
            >
              <Clock className="w-3 h-3" />
              <span>{formatTanggalIndonesia(article.publishedAt)}</span>
            </time>
          </div>

          <h2 className="text-lg font-bold text-stone-900 group-hover:text-deep-forest transition-colors leading-snug">
            <Link href={`/nasihat/${article.slug}`}>{article.title}</Link>
          </h2>

          <p className="text-xs sm:text-sm text-stone-600 line-clamp-3 leading-relaxed">
            {article.excerpt}
          </p>
        </div>
      </div>

      {/* Footer kartu */}
      <div className="px-6 pb-6 pt-4 border-t border-stone-100 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-stone-500 truncate max-w-[55%]">
          Luvira Official
        </span>

        <Link
          href={`/nasihat/${article.slug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-deep-forest group-hover:text-leaf-olive transition-colors"
        >
          <span>Baca Selengkapnya</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
