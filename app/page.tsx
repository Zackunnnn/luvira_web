// app/page.tsx — Main landing page for the Luvira e-commerce storefront.
// Assembles all page sections in the required order:
// 1. Hero Section → 2. About Luvira → 3. Product Catalog Grid → 4. Feature Showcase → 5. Footer & Cart
// Uses 'use client' because it relies on useState and Zustand hooks.

'use client';

import React, { useState, useEffect } from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutLuvira } from '@/components/sections/AboutLuvira';
import { FeatureHighlight } from '@/components/sections/FeatureHighlight';
import { Footer } from '@/components/sections/Footer';
import { ProductFilter } from '@/components/products/ProductFilter';
import { ProductCard } from '@/components/products/ProductCard';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/Button';
import { FilterCategory } from '@/types/product';
import { useProductStore } from '@/store/useProductStore';
import { useCartStore } from '@/store/useCartStore';
import { useContentStore } from '@/store/useContentStore';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const { openCart, getTotalItems, getTotalPrice } = useCartStore();
  const { products, isLoading, hasFetched, fetchProducts } = useProductStore();
  const { content, fetchContent } = useContentStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    fetchProducts();
    fetchContent();
  }, [fetchProducts, fetchContent]);

  // Read products only after mount and initial API fetch to avoid flashing MOCK_PRODUCTS prices
  const isCatalogLoading = !mounted || isLoading || !hasFetched;
  const catalogProducts = !isCatalogLoading ? products : [];
  const microcopy = mounted ? content.microcopy : DEFAULT_SITE_CONTENT.microcopy;

  const filteredProducts = catalogProducts.filter((product) => {
    if (activeFilter === 'all') return true;
    return product.model === activeFilter;
  });

  const totalItems = mounted ? getTotalItems() : 0;
  const totalPrice = mounted ? getTotalPrice() : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      className={`min-h-screen bg-warm-cream text-ink flex flex-col justify-between ${
        mounted && totalItems > 0 ? 'pb-24' : ''
      }`}
    >
      <main className="flex-1">
        {/* ========== SECTION 1: HERO ========== */}
        <HeroSection />

        {/* ========== SECTION 2: ABOUT LUVIRA (Brand Philosophy) ========== */}
        <section id="about" className="scroll-mt-36">
          <AboutLuvira />
        </section>

        {/* ========== SECTION 3: PRODUCT CATALOG GRID ========== */}
        <section
          id="catalog"
          className="scroll-mt-36 py-12 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto space-y-6"
        >
          {/* Catalog section header */}
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <Badge variant="secondary" className="uppercase tracking-widest px-3 py-1">
              {microcopy.catalogBadge}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-deep-forest tracking-tight">
              {microcopy.catalogTitle}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              {microcopy.catalogSubtitle}
            </p>
          </div>

          {/* Category Filter Tabs */}
          <ProductFilter activeFilter={activeFilter} onFilterChange={setActiveFilter} />

          {/* Responsive Product Grid */}
          {isCatalogLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2"
              aria-busy="true"
              aria-label="Memuat katalog produk"
            >
              {Array.from({ length: 4 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden flex flex-col justify-between">
                  <div>
                    <Skeleton className="aspect-square w-full rounded-none" />
                    <div className="p-4 sm:p-5 space-y-3">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-4 w-3/4" />
                      <div className="flex items-center gap-2 pt-1">
                        {Array.from({ length: 4 }).map((__, sIdx) => (
                          <Skeleton key={sIdx} className="w-6 h-6 rounded-full" />
                        ))}
                      </div>
                      <div className="pt-1 flex items-baseline gap-2">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </div>
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                    <Skeleton className="h-11 w-full rounded-lg" />
                  </div>
                </Card>
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <p className="text-sm sm:text-base text-ink-muted">
                Belum ada produk untuk koleksi ini.
              </p>
            </div>
          )}
        </section>

        {/* ========== SECTION 4: SOCK TECHNOLOGY & FEATURES SHOWCASE ========== */}
        <FeatureHighlight />
      </main>

      {/* ========== FOOTER ========== */}
      <Footer />

      {/* ========== FLOATING QUICK CHECKOUT BAR ========== */}
      {mounted && totalItems > 0 && (
        <div className="fixed bottom-4 pb-[env(safe-area-inset-bottom,0px)] left-1/2 -translate-x-1/2 w-full max-w-lg px-3 sm:px-4 z-40">
          <div className="bg-deep-forest text-warm-cream p-3 rounded-xl shadow-[var(--shadow-float)] border border-warm-cream/15 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={openCart}
                  aria-label="Buka Keranjang"
                  className="w-11 h-11 rounded-lg bg-teal/40 hover:bg-teal/60 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5 text-warm-cream" />
                </button>
                <span className="absolute -top-1 -right-1 bg-dusty-rose text-deep-forest text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center border border-deep-forest pointer-events-none">
                  {totalItems}
                </span>
              </div>
              <div className="truncate">
                <div className="text-xs text-warm-cream/80 leading-tight">Total Keranjang</div>
                <div className="text-sm font-bold text-warm-cream tabular-nums truncate">
                  {formatCurrency(totalPrice)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openCart}
                className="px-3 min-h-[44px] text-xs font-semibold text-warm-cream bg-warm-cream/15 hover:bg-warm-cream/25 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
              >
                Detail
              </button>
              <Link
                href="/checkout"
                className={buttonVariants({
                  variant: 'ghost',
                  size: 'md',
                  className:
                    'bg-warm-cream text-deep-forest hover:bg-soft-sand text-xs font-bold px-4',
                })}
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========== CART DRAWER ========== */}
      <CartDrawer />
    </div>
  );
}
