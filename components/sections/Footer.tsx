'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, Mail, MapPin } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-12 bg-deep-forest text-warm-cream py-12 px-4 sm:px-6 lg:px-12 text-center space-y-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-center items-center">
          <BrandLogo size="lg" theme="dark" />
        </div>

        <p className="text-xs sm:text-sm text-warm-cream/85 max-w-md mx-auto leading-relaxed">
          Solusi Kaus Kaki Modest & Ergonomis Pilihan Muslimah Indonesia. 100% Produk Original Berkualitas High-Grade.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-warm-cream/85 pt-2">
          <div className="inline-flex items-center gap-1.5 min-h-[44px]">
            <MapPin className="w-4 h-4 text-dusty-rose shrink-0" aria-hidden="true" />
            <span className="font-medium">Based in Depok, Indonesia</span>
          </div>

          <span className="hidden sm:inline text-warm-cream/35 select-none" aria-hidden="true">
            •
          </span>

          <div className="inline-flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-dusty-rose shrink-0" aria-hidden="true" />
            <a
              href="mailto:admin@luvira.id"
              className="min-h-[44px] inline-flex items-center font-medium text-warm-cream hover:text-soft-sand underline underline-offset-4 decoration-warm-cream/40 hover:decoration-dusty-rose transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60 rounded-sm"
              aria-label="Kirim email ke admin@luvira.id"
            >
              admin@luvira.id
            </a>
          </div>

          <span className="hidden sm:inline text-warm-cream/35 select-none" aria-hidden="true">
            •
          </span>

          <div className="inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-dusty-rose shrink-0" aria-hidden="true" />
            <Link
              href="/nasihat"
              className="min-h-[44px] inline-flex items-center font-medium text-warm-cream hover:text-soft-sand underline underline-offset-4 decoration-warm-cream/40 hover:decoration-dusty-rose transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60 rounded-sm"
            >
              Nasehat
            </Link>
          </div>
        </div>

        <div className="pt-4 border-t border-warm-cream/15 text-xs text-warm-cream/80 tracking-wide">
          © {currentYear} Luvira Socks. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
