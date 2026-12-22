// CartDrawer.tsx — Slide-over cart panel using Drawer UI kit & Olive & Silk Botanical tokens.

'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/store/useCartStore';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import type { MicrocopyContent } from '@/types/content';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { resolveSockImage, getNextSockFallbackSrc } from '@/lib/products/sock-images';

const CartItemThumb: React.FC<{
  rawImage: string;
  variantName: string;
  variantHex: string;
  model: string;
  alt: string;
}> = ({ rawImage, variantName, variantHex, model, alt }) => {
  const resolved = resolveSockImage(rawImage, variantName, variantHex, model);
  const [src, setSrc] = useState(resolved);

  useEffect(() => {
    setSrc(resolved);
  }, [resolved]);

  return (
    <Image
      src={src}
      alt={alt}
      width={64}
      height={64}
      sizes="64px"
      loading="lazy"
      unoptimized={src.startsWith('data:')}
      className="w-full h-full object-cover"
      onError={() => setSrc((prev) => getNextSockFallbackSrc(prev, variantHex, model))}
    />
  );
};

interface CartDrawerProps {
  microcopy?: MicrocopyContent;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  microcopy = DEFAULT_SITE_CONTENT.microcopy,
}) => {
  const { items, isOpen, closeCart, updateQuantity, removeItem, getTotalPrice, getTotalItems } =
    useCartStore();

  const totalPrice = getTotalPrice();
  const totalItems = getTotalItems();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Drawer isOpen={isOpen} onClose={closeCart} ariaLabel="Keranjang Belanja">
      {/* Header */}
      <div className="px-4 py-3 bg-deep-forest text-warm-cream flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-dusty-rose" aria-hidden="true" />
          <h2 className="font-bold text-base tracking-wide">
            Keranjang Belanja ({totalItems})
          </h2>
        </div>
        <button
          type="button"
          onClick={closeCart}
          className="w-11 h-11 rounded-lg hover:bg-warm-cream/10 text-warm-cream flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60"
          aria-label="Tutup Keranjang"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Shipping Promo Banner */}
      <div className="bg-soft-sand px-4 py-2.5 text-xs font-semibold text-deep-forest flex items-center gap-2 border-b border-border-subtle shrink-0">
        <Truck className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
        <span>{microcopy.cartPromo}</span>
      </div>

      {/* Scrollable Items List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-20 h-20 bg-soft-sand rounded-full flex items-center justify-center text-olive-text">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div>
              <h3 className="font-bold text-base text-ink">{microcopy.cartEmptyTitle}</h3>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                {microcopy.cartEmptySubtitle}
              </p>
            </div>
            <Button onClick={closeCart} variant="primary" size="md">
              {microcopy.cartCta}
            </Button>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={`${item.product.id}-${item.selectedVariant.id}`}
              className="bg-surface p-3 rounded-xl border border-border-subtle flex gap-3 items-center"
            >
              <div className="relative w-16 h-16 rounded-lg bg-soft-sand overflow-hidden shrink-0 border border-border-subtle">
                <CartItemThumb
                  rawImage={item.selectedVariant.image}
                  variantName={item.selectedVariant.name}
                  variantHex={item.selectedVariant.hex}
                  model={item.product.model}
                  alt={item.product.name}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <h4 className="font-bold text-xs text-ink truncate pt-2">
                    {item.product.name}
                  </h4>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id, item.selectedVariant.id)}
                    className="w-11 h-11 -mr-2 -mt-2 text-ink-muted hover:text-status-error transition-colors flex items-center justify-center rounded-lg cursor-pointer shrink-0"
                    aria-label={`Hapus ${item.product.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 -mt-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-border-subtle inline-block shrink-0"
                    style={{ backgroundColor: item.selectedVariant.hex }}
                  />
                  <span className="text-xs font-medium text-ink-muted truncate">
                    {item.selectedVariant.name}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mt-2">
                  <span className="font-bold text-xs sm:text-sm text-deep-forest tabular-nums">
                    {formatCurrency(item.product.price * item.quantity)}
                  </span>

                  <div className="flex items-center bg-warm-cream border border-border-subtle rounded-lg">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedVariant.id, item.quantity - 1)
                      }
                      className="w-10 h-10 text-ink-muted hover:text-deep-forest hover:bg-soft-sand rounded-l-lg flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Kurangi Jumlah"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold text-ink min-w-6 text-center tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product.id, item.selectedVariant.id, item.quantity + 1)
                      }
                      className="w-10 h-10 text-ink-muted hover:text-deep-forest hover:bg-soft-sand rounded-r-lg flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Tambah Jumlah"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Checkout Summary */}
      {items.length > 0 && (
        <div className="p-4 bg-surface border-t border-border-subtle space-y-3 shrink-0">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal ({totalItems} pasang)</span>
              <span className="font-semibold text-ink tabular-nums">
                {formatCurrency(totalPrice)}
              </span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Estimasi Ongkir</span>
              <span className="text-teal font-semibold">Dihitung di checkout</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-deep-forest pt-2 border-t border-border-subtle">
              <span>Total Sementara</span>
              <span className="tabular-nums">{formatCurrency(totalPrice)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            onClick={closeCart}
            className={buttonVariants({
              variant: 'primary',
              size: 'lg',
              fullWidth: true,
              className: 'text-sm sm:text-base',
            })}
          >
            <span>Lanjut ke Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </Drawer>
  );
};
