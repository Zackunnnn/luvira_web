// ProductCard.tsx — Individual product card with quick-color swatch selector,
// direct add-to-cart, and trigger for ProductDetailModal.

'use client';

import React, { useState, useEffect } from 'react';
import { Product, ColorVariant } from '@/types/product';
import { ColorSelector } from './ColorSelector';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useToastStore } from '@/components/ui/Toast';
import { Star, Plus, Check, Eye, AlertCircle } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { ProductDetailModal } from './ProductDetailModal';
import { resolveSockImage, handleSockImageError } from '@/lib/products/sock-images';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [selectedVariant, setSelectedVariant] = useState<ColorVariant>(product.variants[0]);
  const [added, setAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { addItem } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);

  useEffect(() => {
    if (product.variants.length > 0) {
      const exists = product.variants.find((v) => v.id === selectedVariant?.id);
      if (!exists) {
        setSelectedVariant(product.variants[0]);
      }
    }
  }, [product.variants, selectedVariant]);

  // Preload all variant images for instant zero-delay switching
  useEffect(() => {
    if (typeof window !== 'undefined' && product?.variants) {
      product.variants.forEach((v) => {
        const src = resolveSockImage(v.image, v.name, v.hex, product.model);
        if (src && !src.startsWith('data:')) {
          const img = new window.Image();
          img.src = src;
        }
      });
    }
  }, [product]);

  const variantStock = typeof selectedVariant?.stock === 'number' ? selectedVariant.stock : 50;
  const isOutOfStock = variantStock <= 0;
  const isLowStock = variantStock > 0 && variantStock <= 5;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    addItem(product, selectedVariant, 1);
    showToast({
      message: `${product.name} (${selectedVariant.name}) masuk keranjang`,
      variant: 'success',
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const imageSrc = resolveSockImage(
    selectedVariant.image,
    selectedVariant.name,
    selectedVariant.hex,
    product.model
  );

  return (
    <>
      <Card className="overflow-hidden flex flex-col justify-between group transition-colors hover:border-olive/50">
        <div>
          <div
            onClick={() => setShowModal(true)}
            className="relative aspect-square w-full bg-soft-sand overflow-hidden cursor-pointer"
          >
            <img
              src={imageSrc}
              alt={`${product.name} - ${selectedVariant.name}`}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => handleSockImageError(e, selectedVariant.hex, product.model)}
            />

            <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
              {product.badge && <Badge variant="rose">{product.badge}</Badge>}
            </div>

            {isOutOfStock && (
              <div className="absolute bottom-3 left-3 z-10">
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-dusty-rose text-deep-forest px-2.5 py-0.5 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" /> Stok Habis
                </span>
              </div>
            )}

            {isLowStock && (
              <div className="absolute bottom-3 left-3 z-10">
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-status-warning text-warm-cream px-2.5 py-0.5 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" /> Sisa {variantStock} pcs
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowModal(true);
              }}
              className="absolute top-2.5 right-2.5 w-11 h-11 rounded-full bg-surface border border-border-subtle text-deep-forest hover:bg-deep-forest hover:text-warm-cream transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
              title="Lihat Detail & Cerita Produk"
              aria-label="Lihat Detail Produk"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-dusty-rose text-dusty-rose" />
                <span className="font-bold text-ink">{product.rating}</span>
                <span>({product.reviewsCount})</span>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-teal hover:underline cursor-pointer -my-2"
              >
                Detail Fitur →
              </button>
            </div>

            <h3
              onClick={() => setShowModal(true)}
              className="font-bold text-sm sm:text-base text-ink leading-snug line-clamp-1 group-hover:text-teal transition-colors cursor-pointer"
            >
              {product.name}
            </h3>

            <ColorSelector
              variants={product.variants}
              selectedVariant={selectedVariant}
              onSelect={setSelectedVariant}
            />

            <div className="pt-1 flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-bold text-deep-forest tabular-nums">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-ink-muted line-through tabular-nums">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-5 pb-4 sm:pb-5">
          <Button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            variant={added ? 'secondary' : 'primary'}
            fullWidth
            size="md"
            className="text-xs sm:text-sm"
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> Masuk Keranjang!
              </>
            ) : isOutOfStock ? (
              <>Varian Stok Habis</>
            ) : (
              <>
                <Plus className="w-4 h-4" /> Tambah ke Keranjang
              </>
            )}
          </Button>
        </div>
      </Card>

      <ProductDetailModal
        product={product}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        initialVariantId={selectedVariant.id}
      />
    </>
  );
};
