// HeroSection.tsx — Sticky navigation bar + scrollable hero content section
// Contains: Announcement strip, brand logo & nav, 2-column desktop hero with
// product spotlight & color switcher, and primary CTA button

'use client'; // Required for client-side interactivity (useState, onClick, etc.)

import React, { useState, useEffect } from 'react'; // React core + state hook
import Image from 'next/image'; // Next.js optimized image component
import { ShoppingBag, Sparkles, ShieldCheck, Heart, ArrowDown } from 'lucide-react'; // Icon imports
import { useCartStore } from '@/store/useCartStore'; // Zustand cart store for cart state
import { useProductStore } from '@/store/useProductStore'; // Zustand product catalog store
import { useContentStore } from '@/store/useContentStore'; // Zustand dynamic copywriting store
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent'; // Fallback seed content
import Link from 'next/link';
import { Button } from '@/components/ui/Button'; // Reusable Button component
import { BrandLogo } from '@/components/ui/BrandLogo'; // Universal official brand logo
import { LocationSelectorBar } from '@/components/store/LocationSelectorModal';

export const HeroSection: React.FC = () => {
  // Access cart state for header cart button badge count
  const { openCart, getTotalItems } = useCartStore();
  const totalItems = getTotalItems(); // Calculate total items currently in cart

  // Access dynamic product catalog from Zustand store
  const { products, isLoading, hasFetched } = useProductStore();

  // Access dynamic site content from Zustand store
  const { content } = useContentStore();

  // FIX: Prevent Zustand hydration mismatch — defer store data until client mount
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Use dynamic content once mounted on client, fallback to default during SSR
  const heroCopy = mounted ? content.hero : DEFAULT_SITE_CONTENT.hero;

  // Select the first product as the hero spotlight feature product only after API fetch completes
  const isSpotlightLoading = !mounted || isLoading || !hasFetched;
  const spotlightProduct = !isSpotlightLoading && products.length > 0 ? products[0] : null;
  // Track which color variant is currently displayed in the spotlight card
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const activeVariant = spotlightProduct?.variants.find(v => v.id === activeVariantId) || spotlightProduct?.variants[0] || null;

  // Smooth scroll handler for "Pilih Koleksi Sekarang" CTA button
  const scrollToCatalog = () => {
    const catalogElement = document.getElementById('catalog'); // Find catalog section by ID
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: 'smooth' }); // Animate scroll to catalog
    }
  };

  return (
    <>
      {/* ========== STICKY NAV SECTION (Only nav bar stays pinned on scroll) ========== */}
      <div className="w-full bg-warm-cream/95 border-b border-deep-forest/10 sticky top-0 z-30 backdrop-blur-md">
        {/* Announcement strip — promotional banner at the very top */}
        <div className="bg-deep-forest text-warm-cream text-center text-xs py-1.5 px-4 font-medium tracking-wide flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-dusty-rose animate-pulse" /> {/* Animated sparkle icon */}
          <span>{heroCopy.announcement}</span>
          <Sparkles className="w-3.5 h-3.5 text-dusty-rose animate-pulse" />
        </div>

        {/* Location Selector Strip (Luvira 2.0 Regional Stock Awareness) */}
        <LocationSelectorBar />

        {/* Main Navigation Bar — Logo, desktop links, and cart button */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-3 flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center">
            <BrandLogo size="md" theme="light" />
          </div>

          {/* Desktop Quick Nav Links — hidden on mobile, visible on md+ */}
          <div className="hidden md:flex items-center gap-8 text-xs font-bold text-muted-charcoal">
            {/* Scroll to catalog section via JS */}
            <button onClick={scrollToCatalog} className="hover:text-deep-forest transition-colors cursor-pointer">
              Koleksi Produk
            </button>
            {/* Anchor links to page sections */}
            <a href="#about" className="hover:text-deep-forest transition-colors">
              Filosofi Brand
            </a>
            <a href="#features" className="hover:text-deep-forest transition-colors">
              Keunggulan Fitur
            </a>
            <Link href="/nasihat" className="hover:text-deep-forest transition-colors">
              Nasihat Syar&apos;i
            </Link>
            <Link href="/track" className="text-leaf-olive hover:text-deep-forest transition-colors flex items-center gap-1 font-extrabold">
              Lacak Pesanan
            </Link>
          </div>

          {/* Cart Trigger Button & Mobile Track Link */}
          <div className="flex items-center gap-2">
            <Link
              href="/nasihat"
              className="md:hidden text-xs font-bold text-deep-forest px-2 py-1.5 rounded-xl border border-deep-forest/15 hover:bg-deep-forest/5"
            >
              Nasihat
            </Link>
            <Link
              href="/track"
              className="md:hidden text-xs font-bold text-deep-forest px-2 py-1.5 rounded-xl border border-deep-forest/15 hover:bg-deep-forest/5"
            >
              Lacak
            </Link>
            <button
              onClick={openCart}
              className="relative px-4 py-2 bg-white border border-deep-forest/15 rounded-2xl shadow-sm text-deep-forest hover:bg-deep-forest hover:text-warm-cream transition-all duration-200 cursor-pointer active:scale-95 flex items-center gap-2"
              aria-label="Keranjang Belanja"
            >
              <ShoppingBag className="w-5 h-5" /> {/* Cart icon */}
              {/* Label text only shown on sm+ screens */}
              <span className="hidden sm:inline text-xs font-bold">Keranjang</span>
              {/* Cart item count badge — conditionally rendered when items > 0 */}
              {mounted && totalItems > 0 && (
                <span className="bg-dusty-rose text-white text-[11px] font-bold px-2 py-0.5 rounded-full border border-warm-cream">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* ========== HERO CONTENT SECTION (Scrolls naturally with the page) ========== */}
      <section className="w-full bg-warm-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 lg:py-16">
          {/* 2-Column Grid: 7-col text / 5-col spotlight on desktop, stacked on mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* LEFT COLUMN: Copywriting, badge, headline, sub-headline, and CTAs */}
            <div className="lg:col-span-7 space-y-5 text-left">
              {/* Feature badge pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-deep-forest/10 text-deep-forest text-xs font-bold border border-deep-forest/20 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-dusty-rose" />
                <span>{heroCopy.badge}</span>
              </div>

              {/* Main headline — responsive sizing */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-deep-forest leading-tight tracking-tight">
                {heroCopy.headline}
              </h1>

              {/* Sub-headline paragraph */}
              <p className="text-xs sm:text-base text-muted-charcoal/80 leading-relaxed max-w-2xl">
                {heroCopy.subheadline}
              </p>

              {/* CTA button row + trust indicators */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                {/* Primary CTA — smooth scroll to catalog section */}
                <Button
                  onClick={scrollToCatalog}
                  variant="primary"
                  size="lg"
                  className="shadow-xl shadow-deep-forest/20 text-sm sm:text-base font-bold py-4 px-8"
                >
                  <span>{heroCopy.ctaText}</span>
                  <ArrowDown className="w-4 h-4 animate-bounce" /> {/* Animated arrow */}
                </Button>

                {/* Trust indicators / micro-badges */}
                <div className="flex items-center gap-4 text-xs font-semibold text-muted-charcoal/80 justify-center">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-dusty-rose" /> {heroCopy.trustBadge1}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-leaf-olive fill-leaf-olive/20" /> {heroCopy.trustBadge2}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Interactive Product Spotlight Showcase Card */}
            {isSpotlightLoading ? (
            <div className="lg:col-span-5" aria-busy="true" aria-label="Memuat produk unggulan">
              <div className="relative rounded-3xl bg-gradient-to-br from-white to-warm-cream p-4 sm:p-6 border border-deep-forest/15 shadow-xl mt-6 lg:mt-0 animate-pulse">
                <div className="relative aspect-square w-full rounded-2xl bg-deep-forest/5 border border-deep-forest/10 mb-4 mt-2" />
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="h-5 w-40 rounded-full bg-deep-forest/10" />
                    <div className="space-y-1 flex flex-col items-end">
                      <div className="h-3 w-16 rounded-full bg-deep-forest/10" />
                      <div className="h-4 w-20 rounded-full bg-deep-forest/15" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-28 rounded-full bg-deep-forest/10" />
                    <div className="flex gap-1.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <div key={idx} className="w-6 h-6 rounded-full bg-deep-forest/10" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            ) : spotlightProduct && activeVariant && (
            <div className="lg:col-span-5">
              {/* Spotlight container with gradient border and shadow */}
              <div className="relative rounded-3xl bg-gradient-to-br from-white to-warm-cream p-4 sm:p-6 border border-deep-forest/15 shadow-xl mt-6 lg:mt-0">
                {/* Floating "Best Seller" badge in top-right corner */}
                <div className="absolute -top-3 right-4 sm:right-6 bg-dusty-rose text-white text-[11px] font-bold px-4 py-1.5 rounded-full shadow-md z-20">
                  {spotlightProduct.badge || 'Best Seller'}
                </div>

                {/* Product image — changes dynamically based on selected variant */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-warm-cream border border-deep-forest/10 mb-4 mt-2">
                  <Image
                    src={activeVariant.image} // Dynamic: updates when user clicks variant swatch
                    alt={spotlightProduct.name}
                    fill // Fill parent container (aspect-square)
                    className="object-cover transition-transform duration-500 hover:scale-105"
                    unoptimized // Bypass Next.js image optimization for SVG data URIs
                  />
                </div>

                {/* Product info: name, price, and color variant selector */}
                <div className="space-y-3">
                  {/* Name and price row */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-deep-forest">
                      {spotlightProduct.name}
                    </h3>
                    <div className="text-right">
                      {spotlightProduct.originalPrice && (
                        <span className="block text-[11px] line-through text-muted-charcoal/50 leading-none mb-0.5">
                          Rp {spotlightProduct.originalPrice.toLocaleString('id-ID')}
                        </span>
                      )}
                      <span className="font-extrabold text-sm text-leaf-olive">
                        Rp {spotlightProduct.price.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  {/* Color variant swatches — clicking changes the product image above */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-charcoal/70">Warna Tampil: <strong className="text-deep-forest">{activeVariant.name}</strong></span>
                    <div className="flex gap-1.5">
                      {spotlightProduct.variants.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => setActiveVariantId(v.id)} // Switch displayed variant
                          className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                            v.id === activeVariant.id ? 'border-deep-forest scale-110 shadow-sm' : 'border-white'
                          }`}
                          style={{ backgroundColor: v.hex }} // Apply variant color as background
                          title={v.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}

          </div>
        </div>
      </section>
    </>
  );
};
