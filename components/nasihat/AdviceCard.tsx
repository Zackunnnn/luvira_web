import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Clock, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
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
    <Card className="overflow-hidden flex flex-col justify-between group transition-colors hover:border-olive/50">
      <article className="flex flex-col flex-1 justify-between">
        <div>
          <Link
            href={`/nasihat/${article.slug}`}
            className="block relative aspect-[16/9] w-full overflow-hidden bg-deep-forest"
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
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-warm-cream">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-11 h-11 rounded-lg bg-warm-cream/10 border border-warm-cream/20 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-dusty-rose" />
                  </div>
                  <span className="text-xs font-semibold tracking-wider uppercase text-warm-cream/90">
                    Nasehat Luvira
                  </span>
                </div>
              </div>
            )}
          </Link>

          <div className="p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
              <Badge variant="secondary" className="gap-1.5">
                <BookOpen className="w-3 h-3" />
                <span>Nasehat</span>
              </Badge>
              <time
                dateTime={article.publishedAt}
                className="flex items-center gap-1 text-xs font-medium text-ink-muted"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTanggalIndonesia(article.publishedAt)}</span>
              </time>
            </div>

            <h2 className="text-lg font-bold text-ink group-hover:text-teal transition-colors leading-snug">
              <Link href={`/nasihat/${article.slug}`}>{article.title}</Link>
            </h2>

            <p className="text-xs sm:text-sm text-ink-muted line-clamp-3 leading-relaxed">
              {article.excerpt}
            </p>
          </div>
        </div>

        <div className="px-6 pb-5 pt-4 border-t border-border-subtle flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-ink-muted truncate max-w-[55%]">
            Luvira Official
          </span>

          <Link
            href={`/nasihat/${article.slug}`}
            className="min-h-[44px] inline-flex items-center gap-1 text-xs font-bold text-deep-forest group-hover:text-teal transition-colors"
          >
            <span>Baca Selengkapnya</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </article>
    </Card>
  );
}
