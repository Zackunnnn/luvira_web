// components/products/CatalogSection.tsx — Client island for interactive catalog filtering.
// Receives server-rendered products, categories, and microcopy from app/page.tsx (no client fetch).

'use client';

import React, { useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ProductFilter } from '@/components/products/ProductFilter';
import { ProductCard } from '@/components/products/ProductCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Category, FilterCategory, Product } from '@/types/product';
import type { MicrocopyContent } from '@/types/content';

interface CatalogSectionProps {
  initialProducts: Product[];
  categories: Category[];
  microcopy: MicrocopyContent;
  unavailable?: boolean;
  isMockData?: boolean;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  initialProducts,
  categories,
  microcopy,
  unavailable = false,
  isMockData = false,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');

  const filteredProducts = initialProducts.filter((product) => {
    if (activeFilter === 'all') return true;
    return product.model === activeFilter;
  });

  return (
    <section
      id="catalog"
      className="scroll-mt-36 py-12 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto space-y-6"
    >
      {/* Catalog section header */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="flex items-center justify-center flex-wrap gap-2">
          <Badge variant="secondary" className="uppercase tracking-widest px-3 py-1">
            {microcopy.catalogBadge}
          </Badge>
          {isMockData && (
            <Badge variant="rose" className="px-3 py-1">
              Mode Dev — Harga Mock Lokal
            </Badge>
          )}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-deep-forest tracking-tight">
          {microcopy.catalogTitle}
        </h2>
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
          {microcopy.catalogSubtitle}
        </p>
      </div>

      {/* Category Filter Tabs */}
      {!unavailable && categories.length > 0 && (
        <ProductFilter
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          categories={categories}
        />
      )}

      {/* Responsive Product Grid */}
      {unavailable ? (
        <div className="max-w-lg mx-auto rounded-xl border border-border-subtle bg-surface p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-soft-sand text-deep-forest flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-deep-forest">
              Katalog Sedang Tidak Dapat Dimuat
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Koneksi ke layanan katalog kami sedang mengalami gangguan sementara. Silakan muat ulang halaman dalam beberapa saat.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Muat Ulang Halaman</span>
          </Button>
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
  );
};
