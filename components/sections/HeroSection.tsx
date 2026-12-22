// HeroSection.tsx — Sticky navigation bar + hero section using Olive & Silk Botanical tokens.

'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ShoppingBag, ShieldCheck, Heart, ArrowDown } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useProductStore } from '@/store/useProductStore';
import { useContentStore } from '@/store/useContentStore';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { LocationSelectorBar } from '@/components/store/LocationSelectorModal';

export const HeroSection: React.FC = () => {
  const { openCart, getTotalItems } = useCartStore();
  const totalItems = getTotalItems();

  const { products, isLoading, hasFetched } = useProductStore();
  const { content } = useContentStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const heroCopy = mounted ? content.hero : DEFAULT_SITE_CONTENT.hero;
  const announcementText = (heroCopy.announcement || '').replace(/anti-meral/gi, 'Anti-Melar');
  const trustBadge1Text = (heroCopy.trustBadge1 || '').replace(/anti-meral/gi, 'Anti-Melar');
  const showTrustBadge2 =
    Boolean(heroCopy.trustBadge2) && !/10\.000/i.test(heroCopy.trustBadge2);

  const isSpotlightLoading = !mounted || isLoading || !hasFetched;
  const spotlightProduct = !isSpotlightLoading && products.length > 0 ? products[0] : null;
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const activeVariant =
    spotlightProduct?.variants.find((v) => v.id === activeVariantId) ||
    spotlightProduct?.variants[0] ||
    null;

  const scrollToCatalog = () => {
    const catalogElement = document.getElementById('catalog');
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ========== STICKY NAV SECTION ========== */}
      <header className="w-full bg-warm-cream border-b border-border-subtle sticky top-0 z-30">
        {/* Announcement strip */}
        <div className="bg-deep-forest text-warm-cream text-center text-xs py-1.5 px-4 font-medium tracking-wide">
          <span>{announcementText}</span>
        </div>

        {/* Location Selector Strip */}
        <LocationSelectorBar />

        {/* Main Navigation Bar */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center">
            <BrandLogo size="md" theme="light" priority />
          </div>

          {/* Desktop Quick Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-ink-muted">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="min-h-[44px] inline-flex items-center hover:text-deep-forest transition-colors cursor-pointer"
            >
              Koleksi Produk
            </button>
            <a
              href="#about"
              className="min-h-[44px] inline-flex items-center hover:text-deep-forest transition-colors"
            >
              Filosofi Brand
            </a>
            <a
              href="#features"
              className="min-h-[44px] inline-flex items-center hover:text-deep-forest transition-colors"
            >
              Keunggulan Fitur
            </a>
            <Link
              href="/nasihat"
              className="min-h-[44px] inline-flex items-center hover:text-deep-forest transition-colors"
            >
              Nasehat
            </Link>
            <Link
              href="/track"
              className="min-h-[44px] inline-flex items-center text-teal hover:text-deep-forest transition-colors font-bold"
            >
              Lacak Pesanan
            </Link>
          </div>

          {/* Cart Trigger Button & Mobile Links */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/nasihat"
              className="md:hidden min-h-[44px] inline-flex items-center text-xs font-semibold text-deep-forest px-2.5 rounded-lg border border-border-subtle bg-surface hover:bg-soft-sand transition-colors"
            >
              Nasehat
            </Link>
            <Link
              href="/track"
              className="md:hidden min-h-[44px] inline-flex items-center text-xs font-semibold text-deep-forest px-2.5 rounded-lg border border-border-subtle bg-surface hover:bg-soft-sand transition-colors"
            >
              Lacak
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="relative min-h-[44px] min-w-[44px] px-3 sm:px-4 bg-surface border border-border-subtle rounded-lg text-deep-forest hover:bg-deep-forest hover:text-warm-cream transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
              aria-label="Keranjang Belanja"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden sm:inline text-xs font-semibold">Keranjang</span>
              {mounted && totalItems > 0 && (
                <span className="bg-dusty-rose text-deep-forest text-[11px] font-bold px-1.5 min-w-[20px] h-5 rounded-full inline-flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* ========== HERO CONTENT SECTION ========== */}
      <section className="w-full bg-warm-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <Badge variant="primary" className="px-3.5 py-1">
                {heroCopy.badge}
              </Badge>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-deep-forest leading-tight tracking-tight">
                {heroCopy.headline}
              </h1>

              <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
                {heroCopy.subheadline}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Button
                  onClick={scrollToCatalog}
                  variant="primary"
                  size="lg"
                  className="text-sm sm:text-base px-8 whitespace-nowrap"
                >
                  <span>{heroCopy.ctaText}</span>
                  <ArrowDown className="w-4 h-4" />
                </Button>

                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-muted justify-center sm:justify-start">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-teal shrink-0" />
                    <span>{trustBadge1Text}</span>
                  </span>
                  {showTrustBadge2 && (
                    <span className="flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-olive shrink-0" />
                      <span>{heroCopy.trustBadge2}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Product Spotlight */}
            {isSpotlightLoading ? (
              <div className="lg:col-span-5" aria-busy="true" aria-label="Memuat produk unggulan">
                <Card className="p-4 sm:p-6 mt-4 lg:mt-0 space-y-4">
                  <Skeleton className="aspect-square w-full rounded-lg" />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <Skeleton className="h-5 w-40" />
                      <div className="space-y-1 flex flex-col items-end">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-3 w-28" />
                      <div className="flex gap-1.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Skeleton key={idx} className="w-6 h-6 rounded-full" />
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              spotlightProduct &&
              activeVariant && (
                <div className="lg:col-span-5">
                  <Card className="relative p-4 sm:p-6 mt-4 lg:mt-0">
                    <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-soft-sand border border-border-subtle mb-4">
                      <div className="absolute top-3 left-3 z-10">
                        <Badge variant="rose">{spotlightProduct.badge || 'Best Seller'}</Badge>
                      </div>
                      <Image
                        src={activeVariant.image}
                        alt={spotlightProduct.name}
                        fill
                        priority
                        fetchPriority="high"
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover transition-transform duration-500 hover:scale-105"
                        unoptimized={activeVariant.image.startsWith('data:')}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="font-bold text-base text-deep-forest">
                          {spotlightProduct.name}
                        </h2>
                        <div className="text-right shrink-0">
                          {spotlightProduct.originalPrice && (
                            <span className="block text-xs line-through text-ink-muted leading-none mb-0.5 tabular-nums">
                              Rp {spotlightProduct.originalPrice.toLocaleString('id-ID')}
                            </span>
                          )}
                          <span className="font-bold text-sm text-teal tabular-nums">
                            Rp {spotlightProduct.price.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 text-xs">
                        <span className="text-ink-muted">
                          Warna Tampil: <strong className="text-deep-forest">{activeVariant.name}</strong>
                        </span>
                        <div className="flex flex-wrap gap-0.5 -ml-2">
                          {spotlightProduct.variants.map((v) => (
                            <button
                              type="button"
                              key={v.id}
                              onClick={() => setActiveVariantId(v.id)}
                              className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
                              title={v.name}
                              aria-label={`Pilih warna ${v.name}`}
                              aria-pressed={v.id === activeVariant.id}
                            >
                              <span
                                className={`w-6 h-6 rounded-full border-2 block transition-transform ${
                                  v.id === activeVariant.id
                                    ? 'border-deep-forest scale-110 ring-2 ring-deep-forest/20'
                                    : 'border-border-subtle'
                                }`}
                                style={{ backgroundColor: v.hex }}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </>
  );
};
