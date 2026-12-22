// components/cart/FloatingCartBar.tsx — Client island for floating quick-checkout bar + CartDrawer.

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { buttonVariants } from '@/components/ui/Button';
import type { MicrocopyContent } from '@/types/content';

interface FloatingCartBarProps {
  microcopy: MicrocopyContent;
}

export const FloatingCartBar: React.FC<FloatingCartBarProps> = ({ microcopy }) => {
  const { openCart, getTotalItems, getTotalPrice } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = mounted ? getTotalItems() : 0;
  const totalPrice = mounted ? getTotalPrice() : 0;

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <>
      {/* Spacer so floating cart bar never covers footer content */}
      {totalItems > 0 && <div className="h-24 shrink-0" aria-hidden="true" />}

      {totalItems > 0 && (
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

      <CartDrawer microcopy={microcopy} />
    </>
  );
};
