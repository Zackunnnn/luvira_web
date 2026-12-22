// app/checkout/page.tsx
// ============================================================================
// Halaman Checkout Luvira 2.0 (Mobile-first, Multi-step, Server-Side Pricing)
// Sesuai docs/LUVIRA_2_PLAN.md Bagian 7.4, 8.1, 8.2, E2E-01, E2E-02, E2E-04, E2E-06, E2E-13, E2E-14
// ============================================================================

'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { CascadingAddressCombobox, AddressDestination } from '@/components/checkout/CascadingAddressCombobox';
import BankAccountSelector from '@/components/checkout/BankAccountSelector';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToastStore } from '@/components/ui/Toast';
import {
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
  Truck,
  CreditCard,
  Building2,
  Tag,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MapPin,
  ChevronRight,
  Info,
  Zap,
} from 'lucide-react';
import { normalizeWhatsAppNumber } from '@/lib/whatsapp';
import { resolveSockImage } from '@/lib/products/sock-images';

const DEFAULT_PPN_RATE = 0;

declare global {
  interface Window {
    snap: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, getTotalItems, clearCart } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Form Customer Info
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [waConsent, setWaConsent] = useState(true);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Alamat Cascading
  const [destination, setDestination] = useState<AddressDestination>({
    provinceId: '',
    provinceName: '',
    cityId: '',
    cityName: '',
    districtId: '',
    districtName: '',
    subDistrictId: '',
    subDistrictName: '',
    postalCode: '',
    street: '',
  });
  const [addressError, setAddressError] = useState<string | null>(null);

  // Pengiriman & RajaOngkir
  const [shippingRates, setShippingRates] = useState<any[]>([]);
  const [selectedRate, setSelectedRate] = useState<any>(null);
  const [isLoadingShipping, setIsLoadingShipping] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [handlingRegionInfo, setHandlingRegionInfo] = useState<{
    name: string;
    isFallback: boolean;
    reason?: string;
  } | null>(null);

  // Promo Code
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoData, setPromoData] = useState<any>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'MIDTRANS_SNAP' | 'MANUAL_TRANSFER'>('MIDTRANS_SNAP');

  // Dynamic PPN Rate from System Settings
  const [ppnRate, setPpnRate] = useState<number>(DEFAULT_PPN_RATE);

  // Submit Processing
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Helper pemuatan script Snap Midtrans yang adaptif sesuai environment token
  const loadSnapScript = (isSandbox: boolean, clientKey?: string): Promise<void> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve();

      const targetSrc = isSandbox
        ? 'https://app.sandbox.midtrans.com/snap/snap.js'
        : 'https://app.midtrans.com/snap/snap.js';

      const existing = document.querySelector('script[src*="snap.js"]') as HTMLScriptElement | null;
      if (existing) {
        if (existing.src.includes(isSandbox ? 'sandbox.midtrans.com' : 'app.midtrans.com') && window.snap) {
          return resolve();
        }
        try {
          existing.remove();
          delete (window as any).snap;
        } catch {
          // Abaikan
        }
      }

      const script = document.createElement('script');
      script.src = targetSrc;
      if (clientKey) {
        script.setAttribute('data-client-key', clientKey);
      }
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        console.warn('[Midtrans] Gagal memuat script snap.js');
        resolve();
      };
      document.body.appendChild(script);
    });
  };

  // Pre-load script Snap Midtrans saat halaman pertama kali dibuka
  useEffect(() => {
    const isProd = process.env.NEXT_PUBLIC_MIDTRANS_ENV === 'production';
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || 'SB-Mid-client-TESTKEY123';
    loadSnapScript(!isProd, clientKey);
  }, []);

  // Restore saved address from localStorage & load active system settings (PPN Rate)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('luvira_saved_address');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.provinceName) setDestination(parsed);
      }
      const savedName = localStorage.getItem('luvira_customer_name');
      if (savedName) setCustomerName(savedName);
      const savedPhone = localStorage.getItem('luvira_customer_phone');
      if (savedPhone) setCustomerPhone(savedPhone);
    } catch {
      // Abaikan
    }

    async function loadPublicSettings() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (typeof json.ppnRate === 'number') {
            setPpnRate(json.ppnRate / 100);
          }
        }
      } catch (err) {
        console.warn('Failed to load public settings', err);
      }
    }
    loadPublicSettings();
  }, []);

  const cartItems = mounted ? items : [];
  const totalItems = mounted ? getTotalItems() : 0;
  const baseSubtotal = mounted ? getTotalPrice() : 0;

  // Hitung ongkir otomatis saat alamat (provinsi + kota) dan item berubah
  useEffect(() => {
    // Ongkir hanya dapat dihitung setelah provinsi dan kota/kabupaten tujuan ditentukan
    if (!destination.provinceName || (!destination.cityName && !destination.cityId) || cartItems.length === 0) {
      setShippingRates([]);
      setSelectedRate(null);
      setIsLoadingShipping(false);
      return;
    }

    let isSubscribed = true;
    setIsLoadingShipping(true);
    setShippingError(null);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/shipping/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destination: {
              provinceName: destination.provinceName,
              cityName: destination.cityName,
              districtName: destination.districtName,
              subDistrictName: destination.subDistrictName,
              subDistrictId: destination.subDistrictId,
              cityId: destination.cityId,
            },
            items: cartItems.map((i) => ({
              productId: i.product.id,
              variantId: i.selectedVariant.id,
              quantity: i.quantity,
            })),
            courier: 'all',
          }),
        });

        const data = await res.json();
        if (!isSubscribed) return;

        if (data.rates && data.rates.length > 0) {
          setShippingRates(data.rates);
          setSelectedRate(data.rates[0]);
          if (data.originRegion) {
            setHandlingRegionInfo({
              name: data.originRegion.name,
              isFallback: data.isFallbackToPusat,
              reason: data.fallbackReason,
            });
          }
        } else {
          // Graceful handling jika tarif tidak kembali (E2E-14)
          setShippingError(data.error || 'Tarif ongkir belum tersedia untuk wilayah ini.');
          setShippingRates([]);
          setSelectedRate(null);
        }
      } catch (err: any) {
        if (!isSubscribed) return;
        setShippingError('Gagal memuat tarif ongkir. Silakan coba kembali.');
      } finally {
        if (isSubscribed) setIsLoadingShipping(false);
      }
    }, 500);

    return () => {
      isSubscribed = false;
      clearTimeout(timer);
    };
  }, [destination.provinceName, destination.cityName, destination.cityId, destination.subDistrictId, cartItems.length]);

  // Validasi & Terapkan Promo
  const handleApplyPromo = async () => {
    if (!promoCodeInput.trim()) return;
    setIsApplyingPromo(true);
    setPromoError(null);

    try {
      const res = await fetch('/api/promos/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: promoCodeInput.trim(),
          destinationProvince: destination.provinceName,
          subtotal: baseSubtotal,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPromoData(data.data);
        showToast({
          message: `Kode promo ${data.data.code} berhasil diterapkan`,
          variant: 'success',
        });
      } else {
        setPromoError(data.error || 'Kode promo tidak valid.');
        setPromoData(null);
      }
    } catch {
      setPromoError('Gagal memvalidasi kode promo.');
    } finally {
      setIsApplyingPromo(false);
    }
  };

  // Kalkulasi Harga Tampilan Klien
  let discountAmount = 0;
  if (promoData) {
    const dType = (promoData.discountType || '').toLowerCase();
    if (dType === 'percentage' || dType === 'persen') {
      discountAmount = Math.round((baseSubtotal * promoData.discountValue) / 100);
      const maxD = promoData.maxDiscount || promoData.maxDiscountAmount;
      if (maxD && discountAmount > maxD) {
        discountAmount = maxD;
      }
    } else {
      discountAmount = Math.min(baseSubtotal, promoData.discountValue);
    }
  }

  const netPrice = Math.max(0, baseSubtotal - discountAmount);
  const isFreeTax = promoData?.isFreeTax === true || ppnRate <= 0;
  const ppnAmount = isFreeTax ? 0 : Math.round(netPrice * ppnRate);
  const isFreeShipping = promoData?.isFreeShipping === true;
  const shippingCost = isFreeShipping ? 0 : selectedRate?.cost || 0;
  const totalPrice = netPrice + ppnAmount + shippingCost;

  // Handler Checkout Submit
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setPhoneError(null);
    setAddressError(null);

    // 1. Validasi Nama
    if (!customerName.trim()) {
      setSubmitError('Nama lengkap pemesan wajib diisi.');
      return;
    }

    // 2. Validasi & Normalisasi WA
    const normPhone = normalizeWhatsAppNumber(customerPhone);
    if (!normPhone || normPhone.length < 10) {
      setPhoneError('Nomor WhatsApp tidak valid (minimal 10 digit, contoh: 0812...).');
      return;
    }

    // 3. Validasi Alamat
    if (!destination.provinceName || !destination.street.trim()) {
      setAddressError('Alamat pengiriman belum lengkap (provinsi dan nama jalan wajib diisi).');
      return;
    }

    // 4. Validasi Ongkir
    if (!selectedRate && !isFreeShipping) {
      setSubmitError('Silakan pilih opsi pengiriman terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Simpan alamat dan kontak terakhir ke localStorage
      localStorage.setItem('luvira_saved_address', JSON.stringify(destination));
      localStorage.setItem('luvira_customer_name', customerName);
      localStorage.setItem('luvira_customer_phone', customerPhone);

      const payload = {
        customerName: customerName.trim(),
        customerPhone: normPhone,
        customerEmail: customerEmail.trim() || undefined,
        destination: {
          provinceName: destination.provinceName,
          cityName: destination.cityName,
          districtName: destination.districtName,
          subDistrictName: destination.subDistrictName,
          postalCode: destination.postalCode,
          street: destination.street,
          notes: destination.benchmark,
        },
        items: cartItems.map((item) => ({
          productId: item.product.id,
          variantId: item.selectedVariant.id,
          quantity: item.quantity,
        })),
        paymentMethod,
        promoCodeId: promoData?.id,
        shippingCourier: selectedRate ? `${selectedRate.courier} - ${selectedRate.service}` : 'GRATIS',
        shippingCost,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memproses pesanan.');
      }

      const createdOrder = data.order;
      clearCart();

      // Alur Pembayaran
      if (paymentMethod === 'MIDTRANS_SNAP') {
        const isMockToken =
          !data.token ||
          data.token.startsWith('MOCK-') ||
          data.token.startsWith('FALLBACK-');

        if (data.token && !isMockToken) {
          // Pastikan script Snap cocok persis dengan environment token (Sandbox vs Production)
          await loadSnapScript(
            Boolean(data.isSandbox),
            data.clientKey || process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
          );

          if (typeof window !== 'undefined' && window.snap && typeof window.snap.pay === 'function') {
            window.snap.pay(data.token, {
              onSuccess: () => {
                router.push(`/order/${createdOrder.code}/status`);
              },
              onPending: () => {
                router.push(`/order/${createdOrder.code}/status`);
              },
              onError: (err: any) => {
                console.error('[Snap Error]', err);
                router.push(`/order/${createdOrder.code}/status?error=payment_failed`);
              },
              onClose: () => {
                router.push(`/order/${createdOrder.code}/status`);
              },
            });
          } else if (data.redirectUrl) {
            // Fallback buka URL pembayaran jika popup diblokir / snap gagal inisialisasi
            window.location.href = data.redirectUrl;
          } else {
            router.push(`/order/${createdOrder.code}/status`);
          }
        } else if (data.redirectUrl && !isMockToken) {
          window.location.href = data.redirectUrl;
        } else {
          // Token mock simulasi
          router.push(`/order/${createdOrder.code}/status`);
        }
      } else {
        // Transfer Manual -> Buka Halaman Status & Upload Bukti Transfer
        router.push(`/order/${createdOrder.code}/status`);
      }
    } catch (err: any) {
      console.error('[Checkout Error]', err);
      setSubmitError(err.message || 'Terjadi kesalahan sistem saat checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-warm-cream">
        <Loader2 className="h-8 w-8 animate-spin text-deep-forest" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-warm-cream px-4 text-center">
        <ShoppingBag className="h-16 w-16 text-border-subtle" />
        <h1 className="mt-4 text-lg font-bold text-deep-forest">Keranjang Belanja Kosong</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Yuk lihat koleksi kaus kaki muslimah Luvira yang nyaman dan syar&apos;i.
        </p>
        <Link
          href="/"
          className={buttonVariants({ variant: 'primary', size: 'md', className: 'mt-5 text-sm' })}
        >
          Lihat Katalog
        </Link>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-warm-cream text-ink pb-28 sm:pb-12">
      {/* Header Top Nav */}
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-warm-cream">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-2 sm:px-6">
          <Link
            href="/"
            className="min-h-[44px] flex items-center space-x-1.5 text-xs font-semibold text-ink-muted hover:text-deep-forest transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Toko</span>
          </Link>
          <BrandLogo size="sm" theme="light" priority />
          <div className="flex items-center space-x-1 text-xs font-medium text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-teal" />
            <span className="hidden sm:inline">Checkout Aman</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* KOLOM KIRI: FORM DATA, ALAMAT, ONGKIR, PEMBAYARAN */}
          <div className="space-y-6 lg:col-span-7">
            {/* 1. DATA PEMESAN */}
            <Card className="p-4 sm:p-5">
              <h1 className="mb-3 flex items-center space-x-2 text-sm font-bold text-deep-forest sm:text-base">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-deep-forest text-xs text-warm-cream">
                  1
                </span>
                <span>Data Pemesan</span>
              </h1>

              <div className="space-y-3">
                <Input
                  id="customer-name"
                  label="Nama Lengkap *"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Fatimah Az-Zahra"
                />

                <div>
                  <Input
                    id="customer-phone"
                    label="Nomor WhatsApp *"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setPhoneError(null);
                    }}
                    placeholder="081234567890"
                    error={phoneError || undefined}
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Notifikasi pesanan dan konfirmasi akan dikirim ke nomor ini.
                  </p>
                  <label className="mt-2 min-h-[44px] flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      id="wa-consent-checkbox"
                      checked={waConsent}
                      onChange={(e) => setWaConsent(e.target.checked)}
                      className="h-4 w-4 rounded border-border-subtle accent-deep-forest focus:ring-teal"
                    />
                    <span className="text-xs text-ink">
                      Kirim update pesanan lewat WhatsApp
                    </span>
                  </label>
                </div>

                <Input
                  id="customer-email"
                  label="Alamat Email (Opsional)"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="email@contoh.com"
                />
              </div>
            </Card>

            {/* 2. ALAMAT PENGIRIMAN CASCADING & QUICK SEARCH */}
            <section>
              <CascadingAddressCombobox
                value={destination}
                onChange={(newDest) => {
                  setDestination(newDest);
                  setAddressError(null);
                }}
                error={addressError || undefined}
              />
            </section>

            {/* 3. PENGIRIMAN & RAJAONGKIR */}
            <Card className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <div className="flex items-center space-x-2">
                  <Truck className="h-5 w-5 text-teal" />
                  <h2 className="text-sm font-bold text-deep-forest sm:text-base">
                    Metode Pengiriman
                  </h2>
                </div>
                {handlingRegionInfo && (
                  <span
                    id="badge-handling-region"
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      handlingRegionInfo.isFallback
                        ? 'bg-status-warning-bg text-status-warning border border-status-warning/25'
                        : 'bg-status-success-bg text-teal border border-teal/25'
                    }`}
                  >
                    Dikirim dari: {handlingRegionInfo.name}
                    {handlingRegionInfo.isFallback && ' (Pusat)'}
                  </span>
                )}
              </div>

              {handlingRegionInfo?.isFallback && (
                <div className="mt-2.5 rounded-lg bg-status-warning-bg p-3 text-xs text-status-warning border border-status-warning/25">
                  <p className="font-semibold">Catatan Distribusi:</p>
                  <p>{handlingRegionInfo.reason || 'Stok dialihkan ke Gudang Pusat.'}</p>
                </div>
              )}

              {/* Informative Tip: Standar Ekspedisi 1 kg */}
              <div className="mt-3 flex items-start space-x-2 rounded-lg bg-soft-sand p-3 text-xs text-deep-forest border border-border-subtle">
                <Info className="h-4 w-4 text-teal shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold">Hemat Ongkir:</strong> Ekspedisi mengenakan tarif minimal 1 kg (muat hingga 25-28 pasang kaus kaki). Tambah belanjaan, ongkos kirim tidak naik!
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {!destination.provinceName ? (
                  <p className="text-xs text-ink-muted italic">
                    Silakan pilih provinsi dan kota tujuan di atas untuk melihat pilihan ongkos kirim.
                  </p>
                ) : (!destination.cityName && !destination.cityId) ? (
                  <p className="text-xs text-ink-muted italic">
                    Silakan tentukan kota/kabupaten tujuan untuk menghitung ongkos kirim.
                  </p>
                ) : isLoadingShipping ? (
                  <div className="space-y-2 py-1">
                    <div className="flex items-center space-x-2 text-xs text-ink-muted mb-2">
                      <Loader2 className="h-4 w-4 animate-spin text-teal shrink-0" />
                      <span>Menghitung ongkir terbaik dari RajaOngkir...</span>
                    </div>
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                  </div>
                ) : shippingError ? (
                  <div className="rounded-lg bg-status-error-bg p-3 text-xs text-status-error border border-status-error/25">
                    <p className="font-semibold">{shippingError}</p>
                    <p className="mt-0.5">
                      Anda tetap dapat mencoba memilih atau melanjutkan pesanan.
                    </p>
                  </div>
                ) : (
                  shippingRates.map((rate, idx) => {
                    const isSelected = selectedRate?.courier === rate.courier && selectedRate?.service === rate.service;

                    return (
                      <label
                        key={`${rate.courier}-${rate.service}-${idx}`}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-colors ${
                          isSelected
                            ? 'border-deep-forest bg-soft-sand ring-1 ring-deep-forest'
                            : 'border-border-subtle bg-surface hover:border-olive/50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="shippingRate"
                            checked={isSelected}
                            onChange={() => setSelectedRate(rate)}
                            className="h-4 w-4 accent-deep-forest focus:ring-teal"
                          />
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="rounded px-2 py-0.5 text-[11px] font-bold border bg-soft-sand text-deep-forest border-border-subtle">
                                {rate.courier}
                              </span>
                              <p className="text-xs font-bold text-deep-forest">
                                {rate.service}
                              </p>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                              {rate.description} • Estimasi: {rate.etd}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-deep-forest tabular-nums shrink-0 ml-2">
                          {isFreeShipping ? 'GRATIS' : `Rp ${rate.cost.toLocaleString('id-ID')}`}
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            </Card>

            {/* 4. METODE PEMBAYARAN */}
            <Card className="p-4 sm:p-5">
              <div className="flex items-center space-x-2 border-b border-border-subtle pb-3">
                <CreditCard className="h-5 w-5 text-teal" />
                <h2 className="text-sm font-bold text-deep-forest sm:text-base">
                  Metode Pembayaran
                </h2>
              </div>

              <div className="mt-3 space-y-3">
                {/* Midtrans Snap - Recommended */}
                <label
                  className={`relative flex cursor-pointer items-start space-x-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === 'MIDTRANS_SNAP'
                      ? 'border-deep-forest bg-status-success-bg ring-1 ring-deep-forest'
                      : 'border-border-subtle bg-surface hover:border-olive/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="MIDTRANS_SNAP"
                    checked={paymentMethod === 'MIDTRANS_SNAP'}
                    onChange={() => setPaymentMethod('MIDTRANS_SNAP')}
                    className="mt-1 h-4 w-4 accent-deep-forest focus:ring-teal"
                  />
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <p className="text-xs font-bold text-deep-forest">
                        Pembayaran Otomatis (Midtrans)
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-2.5 py-0.5 text-[11px] font-bold text-teal border border-teal/25">
                        <Zap className="h-3 w-3 text-teal fill-teal" />
                        Direkomendasikan • Konfirmasi Instan
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      Virtual Account (BCA, Mandiri, BRI, BNI, Permata), QRIS (Semua m-Banking & E-Wallet), dan Kartu.
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-teal">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal shrink-0" />
                      <span>Otomatis lunas detik itu juga, tanpa perlu unggah atau verifikasi struk transfer.</span>
                    </div>
                  </div>
                </label>

                {/* Manual Transfer */}
                <label
                  className={`flex cursor-pointer items-start space-x-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === 'MANUAL_TRANSFER'
                      ? 'border-deep-forest bg-soft-sand ring-1 ring-deep-forest'
                      : 'border-border-subtle bg-surface hover:border-olive/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="MANUAL_TRANSFER"
                    checked={paymentMethod === 'MANUAL_TRANSFER'}
                    onChange={() => setPaymentMethod('MANUAL_TRANSFER')}
                    className="mt-1 h-4 w-4 accent-deep-forest focus:ring-teal"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-deep-forest">
                      Transfer Bank Manual (BSI / Jago Syariah)
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      Transfer langsung ke rekening toko. Wajib mengunggah foto struk bukti transfer dan menunggu verifikasi admin.
                    </p>
                  </div>
                </label>

                {paymentMethod === 'MANUAL_TRANSFER' && <BankAccountSelector />}
              </div>
            </Card>
          </div>

          {/* KOLOM KANAN: RINGKASAN ITEM, KUPON PROMO, TOTAL HARGA */}
          <div className="space-y-6 lg:col-span-5">
            <Card className="p-4 sm:p-5">
              <h2 className="mb-3 text-sm font-bold text-deep-forest">
                Ringkasan Pesanan ({totalItems} pasang)
              </h2>

              <div className="max-h-60 divide-y divide-border-subtle overflow-y-auto pr-1">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-3 py-2.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-soft-sand border border-border-subtle">
                      <img
                        src={resolveSockImage(item.selectedVariant.image, item.selectedVariant.name, item.selectedVariant.hex, item.product.model)}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.selectedVariant.name} • {item.quantity}x
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-deep-forest tabular-nums shrink-0">
                      Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>

              {/* INPUT KODE PROMO */}
              <div className="mt-4 border-t border-border-subtle pt-3">
                <label htmlFor="input-promo-code" className="mb-1.5 block text-xs font-semibold text-ink">
                  Punya Kode Promo?
                </label>
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <input
                      id="input-promo-code"
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => {
                        setPromoCodeInput(e.target.value.toUpperCase());
                        setPromoError(null);
                      }}
                      placeholder="Masukkan kode promo"
                      className="w-full min-h-[44px] rounded-lg border border-border-subtle bg-surface py-2 pl-9 pr-3 text-xs uppercase text-ink placeholder:text-ink-muted/60 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25"
                    />
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                  </div>
                  <Button
                    type="button"
                    id="btn-apply-promo"
                    variant="primary"
                    size="md"
                    disabled={isApplyingPromo || !promoCodeInput.trim()}
                    onClick={handleApplyPromo}
                    className="text-xs shrink-0"
                  >
                    {isApplyingPromo ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Pakai'
                    )}
                  </Button>
                </div>

                {promoError && (
                  <p className="mt-1.5 text-xs font-medium text-status-error" id="promo-error-message">
                    {promoError}
                  </p>
                )}

                {promoData && (
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-status-success-bg px-3 py-2 text-xs text-deep-forest border border-teal/25">
                    <div className="flex items-center space-x-1.5">
                      <CheckCircle2 className="h-4 w-4 text-teal" />
                      <span className="font-semibold">{promoData.code} diterapkan</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPromoData(null);
                        setPromoCodeInput('');
                      }}
                      className="min-h-[36px] px-2 text-xs text-ink-muted hover:text-deep-forest underline cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              {/* RINCIAN BIAYA */}
              <div className="mt-4 space-y-2 border-t border-border-subtle pt-3 text-xs text-ink-muted">
                <div className="flex justify-between">
                  <span>Subtotal Produk</span>
                  <span className="font-semibold text-ink tabular-nums">
                    Rp {baseSubtotal.toLocaleString('id-ID')}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-teal font-semibold">
                    <span>Diskon Promo</span>
                    <span className="tabular-nums">- Rp {discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}

                {ppnRate > 0 && !isFreeTax && (
                  <div className="flex justify-between">
                    <span>
                      PPN ({Math.round(ppnRate * 100)}%)
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      Rp {ppnAmount.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Ongkos Kirim</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {isFreeShipping ? 'Gratis' : `Rp ${shippingCost.toLocaleString('id-ID')}`}
                  </span>
                </div>

                <div className="flex justify-between border-t border-border-subtle pt-2.5 text-sm font-bold text-deep-forest">
                  <span>Total Pembayaran</span>
                  <span className="text-teal font-bold tabular-nums" id="total-price-display">
                    Rp {totalPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {submitError && (
                <div className="mt-3 rounded-lg bg-status-error-bg p-3 text-xs text-status-error border border-status-error/25 flex items-start space-x-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-status-error mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Desktop Submit Button */}
              <Button
                type="submit"
                id="btn-submit-order-desktop"
                variant="primary"
                size="lg"
                fullWidth
                disabled={isSubmitting}
                className="mt-5 hidden text-sm sm:flex"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses Pesanan...</span>
                  </>
                ) : (
                  <span className="tabular-nums">
                    {paymentMethod === 'MIDTRANS_SNAP' ? 'Bayar Otomatis Sekarang (Midtrans)' : 'Buat Pesanan & Upload Struk'} • Rp{' '}
                    {totalPrice.toLocaleString('id-ID')}
                  </span>
                )}
              </Button>
            </Card>
          </div>

          {/* FLOATING BOTTOM BAR UNTUK MOBILE HP (360PX+) */}
          <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border-subtle bg-surface px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))] shadow-[var(--shadow-float)] sm:hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted font-medium">Total Pembayaran</p>
                <p className="text-sm font-bold text-deep-forest tabular-nums" id="mobile-total-price">
                  Rp {totalPrice.toLocaleString('id-ID')}
                </p>
              </div>
              <Button
                type="submit"
                id="btn-submit-order-mobile"
                variant="primary"
                size="md"
                disabled={isSubmitting}
                className="text-xs px-5 shrink-0"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>{paymentMethod === 'MIDTRANS_SNAP' ? 'Bayar Otomatis (Instan)' : 'Buat Pesanan'}</span>
                )}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
