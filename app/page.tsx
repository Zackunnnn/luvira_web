// app/page.tsx — Server Component landing page with ISR (revalidate = 60s) & tag invalidation.
// Product catalog and site copy are loaded server-side so initial HTML contains real names/prices
// without browser fetch waterfalls. Only interactive controls hydrate as minimal client islands.

import React from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutLuvira } from '@/components/sections/AboutLuvira';
import { FeatureHighlight } from '@/components/sections/FeatureHighlight';
import { Footer } from '@/components/sections/Footer';
import { CatalogSection } from '@/components/products/CatalogSection';
import { FloatingCartBar } from '@/components/cart/FloatingCartBar';
import { ProductCatalogJsonLd } from '@/components/seo/JsonLd';
import { getPublicCatalog, getPublicSiteContent } from '@/lib/catalog/server-catalog';
import { deriveCategoriesFromProducts } from '@/lib/catalog/categories';

export const revalidate = 60;

export default async function Home() {
  const [catalog, content] = await Promise.all([
    getPublicCatalog(),
    getPublicSiteContent(),
  ]);

  const categories = catalog.products.length > 0
    ? deriveCategoriesFromProducts(catalog.products)
    : [];
  const spotlightProduct = catalog.products[0] ?? null;

  return (
    <div className="min-h-screen bg-warm-cream text-ink flex flex-col justify-between">
      {/* Structured data strictly from real server-loaded catalog (never mock prices) */}
      {!catalog.isMock && catalog.products.length > 0 && (
        <ProductCatalogJsonLd products={catalog.products} />
      )}

      <main className="flex-1">
        {/* ========== SECTION 1: HERO ========== */}
        <HeroSection
          heroCopy={content.hero}
          spotlightProduct={spotlightProduct}
          isMockData={catalog.isMock}
        />

        {/* ========== SECTION 2: ABOUT LUVIRA (Brand Philosophy) ========== */}
        <section id="about" className="scroll-mt-36">
          <AboutLuvira aboutCopy={content.about} />
        </section>

        {/* ========== SECTION 3: PRODUCT CATALOG GRID ========== */}
        <CatalogSection
          initialProducts={catalog.products}
          categories={categories}
          microcopy={content.microcopy}
          unavailable={catalog.unavailable}
          isMockData={catalog.isMock}
        />

        {/* ========== SECTION 4: SOCK TECHNOLOGY & FEATURES SHOWCASE ========== */}
        <FeatureHighlight featuresCopy={content.features} />
      </main>

      {/* ========== FOOTER ========== */}
      <Footer />

      {/* ========== FLOATING CART BAR & DRAWER ========== */}
      <FloatingCartBar microcopy={content.microcopy} />
    </div>
  );
}
