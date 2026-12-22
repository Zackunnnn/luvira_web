// ProductDetailModal.tsx — Interactive Product Detail Modal using Modal UI kit & Olive & Silk Botanical tokens.

'use client';

import React, { useState, useEffect } from 'react';
import { Product, ColorVariant } from '@/types/product';
import { useCartStore } from '@/store/useCartStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToastStore } from '@/components/ui/Toast';
import { resolveSockImage, handleSockImageError } from '@/lib/products/sock-images';
import {
  Star,
  Plus,
  Minus,
  Check,
  ShieldCheck,
  Heart,
  Droplets,
  HelpCircle,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Layers,
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  initialVariantId?: string;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  initialVariantId,
}) => {
  const { addItem, openCart } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);

  const [selectedVariant, setSelectedVariant] = useState<ColorVariant | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [activeAccordion, setActiveAccordion] = useState<string>('features');

  useEffect(() => {
    if (product && product.variants.length > 0) {
      if (initialVariantId) {
        const found = product.variants.find((v) => v.id === initialVariantId);
        setSelectedVariant(found || product.variants[0]);
      } else {
        setSelectedVariant(product.variants[0]);
      }
      setQuantity(1);
      setIsAdded(false);
      setActiveAccordion('features');
    }
  }, [product, initialVariantId, isOpen]);

  // Preload all variant images for this product into browser cache
  useEffect(() => {
    if (typeof window !== 'undefined' && product?.variants) {
      product.variants.forEach((v) => {
        const src = resolveSockImage(v.image, v.name, v.hex, product?.model);
        if (src && !src.startsWith('data:')) {
          const img = new window.Image();
          img.src = src;
        }
      });
    }
  }, [product]);

  if (!isOpen || !product || !selectedVariant) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const subtotal = product.price * quantity;
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const variantStock = typeof selectedVariant.stock === 'number' ? selectedVariant.stock : 50;
  const isOutOfStock = variantStock <= 0;
  const isLowStock = variantStock > 0 && variantStock <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addItem(product, selectedVariant, quantity);
    showToast({
      message: `${product.name} (${selectedVariant.name}) masuk keranjang`,
      variant: 'success',
    });
    setIsAdded(true);

    setTimeout(() => {
      setIsAdded(false);
      onClose();
      openCart();
    }, 600);
  };

  const toggleAccordion = (sectionKey: string) => {
    setActiveAccordion((prev) => (prev === sectionKey ? '' : sectionKey));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={`Detail Koleksi ${product.name}`}
      className="max-w-3xl"
      title={
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-dusty-rose" aria-hidden="true" />
          <span className="text-xs font-bold tracking-widest text-deep-forest uppercase">
            Detail Koleksi Luvira
          </span>
        </div>
      }
    >
      {/* Scrollable Modal Content */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left: Product Visual Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-square w-full rounded-xl bg-soft-sand overflow-hidden border border-border-subtle group">
              <img
                src={resolveSockImage(selectedVariant.image, selectedVariant.name, selectedVariant.hex, product.model)}
                alt={`${product.name} - ${selectedVariant.name}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                onError={(e) => handleSockImageError(e, selectedVariant.hex, product.model)}
              />

              <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                {product.badge && <Badge variant="rose">{product.badge}</Badge>}
                {discountPercent && (
                  <Badge variant="teal">Hemat {discountPercent}%</Badge>
                )}
              </div>

              <div className="absolute bottom-3 right-3 z-10">
                {!isOutOfStock ? (
                  <div className="flex flex-col items-end gap-1.5">
                    {isLowStock && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-status-warning text-warm-cream px-2.5 py-1 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" /> Sisa {variantStock} pcs
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-surface text-teal px-2.5 py-1 rounded-full border border-teal/25">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ready Stock
                    </span>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-dusty-rose text-deep-forest px-2.5 py-1 rounded-full">
                    <AlertCircle className="w-3.5 h-3.5" /> Stok Habis
                  </span>
                )}
              </div>
            </div>

            {/* Color Swatch Interactive Picker */}
            <div className="p-3.5 bg-warm-cream rounded-xl border border-border-subtle space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="text-ink-muted font-medium">Pilihan Varian Warna:</span>
                <span className="font-bold text-deep-forest truncate">{selectedVariant.name}</span>
              </div>

              <div className="flex items-center flex-wrap -mx-1">
                {product.variants.map((v) => {
                  const isSelected = v.id === selectedVariant.id;
                  const upperHex = v.hex.toUpperCase();
                  const isLight =
                    upperHex === '#FFFDF9' || upperHex === '#F7FAFC' || upperHex === '#FDFBF7' || upperHex === '#FAF7F2';
                  return (
                    <button
                      type="button"
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 ${
                        v.stock === 0 ? 'opacity-50' : ''
                      }`}
                      title={`${v.name} ${v.stock > 0 ? `(Stok: ${v.stock})` : '(Habis)'}`}
                      aria-label={`Pilih warna ${v.name}`}
                      aria-pressed={isSelected}
                    >
                      <span
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
                          isSelected
                            ? 'border-deep-forest scale-110 ring-2 ring-deep-forest/25'
                            : 'border-border-subtle hover:scale-105'
                        }`}
                        style={{ backgroundColor: v.hex }}
                      >
                        {isSelected && (
                          <Check className={`w-4 h-4 ${isLight ? 'text-deep-forest' : 'text-surface'}`} />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Product Storytelling, Price, & Overview */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="uppercase tracking-wider">
                  Model: {product.model}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-ink-muted">
                  <Star className="w-3.5 h-3.5 fill-dusty-rose text-dusty-rose" />
                  <span className="font-bold text-ink">{product.rating}</span>
                  <span>({product.reviewsCount} Ulasan)</span>
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-deep-forest tracking-tight">
                {product.name}
              </h3>
            </div>

            <div className="flex items-baseline gap-2.5 pb-3 border-b border-border-subtle">
              <span className="text-2xl sm:text-3xl font-bold text-deep-forest tabular-nums">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-ink-muted line-through tabular-nums">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              {product.description}
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 bg-warm-cream rounded-lg border border-border-subtle flex items-center gap-2 text-xs font-semibold text-deep-forest">
                <ShieldCheck className="w-4 h-4 text-teal shrink-0" />
                <span>Garansi Anti-Meral</span>
              </div>
              <div className="p-3 bg-warm-cream rounded-lg border border-border-subtle flex items-center gap-2 text-xs font-semibold text-deep-forest">
                <Heart className="w-4 h-4 text-olive shrink-0" />
                <span>Serat Premium Pilihan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Accordions */}
        <div className="border-t border-border-subtle pt-4 space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
            Eksplorasi Fitur & Informasi Kualitas
          </h4>

          <div className="border border-border-subtle rounded-xl overflow-hidden bg-warm-cream">
            <button
              type="button"
              onClick={() => toggleAccordion('features')}
              aria-expanded={activeAccordion === 'features'}
              className="w-full min-h-[44px] px-4 py-3 text-left font-bold text-xs sm:text-sm text-deep-forest flex items-center justify-between cursor-pointer hover:bg-soft-sand transition-colors"
            >
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal" />
                Keunggulan Model & Desain Ergonomis
              </span>
              {activeAccordion === 'features' ? (
                <ChevronUp className="w-4 h-4 text-deep-forest" />
              ) : (
                <ChevronDown className="w-4 h-4 text-ink-muted" />
              )}
            </button>

            {activeAccordion === 'features' && (
              <div className="px-4 pb-4 pt-2 space-y-2 border-t border-border-subtle text-xs text-ink">
                <ul className="space-y-2">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="border border-border-subtle rounded-xl overflow-hidden bg-warm-cream">
            <button
              type="button"
              onClick={() => toggleAccordion('material')}
              aria-expanded={activeAccordion === 'material'}
              className="w-full min-h-[44px] px-4 py-3 text-left font-bold text-xs sm:text-sm text-deep-forest flex items-center justify-between cursor-pointer hover:bg-soft-sand transition-colors"
            >
              <span className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-teal" />
                Standar Mutu Material & Kenyamanan Syar&apos;i
              </span>
              {activeAccordion === 'material' ? (
                <ChevronUp className="w-4 h-4 text-deep-forest" />
              ) : (
                <ChevronDown className="w-4 h-4 text-ink-muted" />
              )}
            </button>

            {activeAccordion === 'material' && (
              <div className="px-4 pb-4 pt-2 space-y-2.5 border-t border-border-subtle text-xs text-ink-muted leading-relaxed">
                <p>
                  Kaus kaki Luvira diproduksi menggunakan <strong className="text-ink">Serat Tekstil Berkualitas Tinggi Grade A</strong> yang halus, kuat, dan dirajut presisi untuk memastikan sirkulasi udara optimal serta ketahanan jangka panjang.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-3 bg-surface rounded-lg border border-border-subtle">
                    <strong className="block text-deep-forest">Daya Tutup Sempurna</strong>
                    Rajutan rapat tidak menerawang, menjaga aurat kaki muslimah tetap aman di segala posisi.
                  </div>
                  <div className="p-3 bg-surface rounded-lg border border-border-subtle">
                    <strong className="block text-teal">Wudhu & Activity Friendly</strong>
                    Elastisitas lembut yang mudah digulung atau dilepas saat berwudhu tanpa rasa sesak berbekas.
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border border-border-subtle rounded-xl overflow-hidden bg-warm-cream">
            <button
              type="button"
              onClick={() => toggleAccordion('care')}
              aria-expanded={activeAccordion === 'care'}
              className="w-full min-h-[44px] px-4 py-3 text-left font-bold text-xs sm:text-sm text-deep-forest flex items-center justify-between cursor-pointer hover:bg-soft-sand transition-colors"
            >
              <span className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-teal" />
                Panduan Perawatan (Care Guide)
              </span>
              {activeAccordion === 'care' ? (
                <ChevronUp className="w-4 h-4 text-deep-forest" />
              ) : (
                <ChevronDown className="w-4 h-4 text-ink-muted" />
              )}
            </button>

            {activeAccordion === 'care' && (
              <div className="px-4 pb-4 pt-2 space-y-2 border-t border-border-subtle text-xs text-ink-muted leading-relaxed">
                <ul className="space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive shrink-0" />
                    <span>Cuci dengan air suhu ruang (maks 30°C) menggunakan deterjen lembut.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive shrink-0" />
                    <span>Hindari penggunaan pemutih klorin agar elastisitas karet rajut tetap awet.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive shrink-0" />
                    <span>Jemur di tempat teduh dengan sirkulasi udara baik (hindari paparan matahari terik langsung).</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-olive shrink-0" />
                    <span>Simpan dalam keadaan terlipat rapi tanpa ditarik paksa.</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Action Bar (Footer) */}
      <div className="p-4 sm:p-5 bg-surface border-t border-border-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center justify-between sm:justify-start gap-4">
          <div className="flex items-center bg-warm-cream border border-border-subtle rounded-lg">
            <button
              type="button"
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              disabled={quantity <= 1 || selectedVariant.stock === 0}
              className="w-11 h-11 rounded-l-lg text-ink-muted hover:text-deep-forest hover:bg-soft-sand flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
              aria-label="Kurangi Jumlah"
            >
              <Minus className="w-4 h-4" />
            </button>

            <span className="font-bold text-sm text-deep-forest min-w-8 text-center tabular-nums">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => setQuantity((prev) => prev + 1)}
              disabled={selectedVariant.stock === 0 || quantity >= selectedVariant.stock}
              className="w-11 h-11 rounded-r-lg text-ink-muted hover:text-deep-forest hover:bg-soft-sand flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
              aria-label="Tambah Jumlah"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div>
            <div className="text-xs text-ink-muted font-medium">
              Subtotal ({quantity} pasang)
            </div>
            <div className="text-base font-bold text-deep-forest tabular-nums">
              {formatCurrency(subtotal)}
            </div>
          </div>
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          variant={isAdded ? 'secondary' : 'primary'}
          size="lg"
          className="flex-1 sm:max-w-xs text-sm"
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4" /> Masuk Keranjang!
            </>
          ) : isOutOfStock ? (
            <>Varian Stok Habis</>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" /> Tambah ke Keranjang
            </>
          )}
        </Button>
      </div>
    </Modal>
  );
};
