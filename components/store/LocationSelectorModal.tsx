// components/store/LocationSelectorModal.tsx
// Modal & Bar Pemilih Lokasi Pembeli Luvira 2.0 using Modal UI kit & Olive & Silk Botanical tokens.

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, ChevronRight, Check, Navigation, Loader2, AlertCircle, Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export interface UserLocation {
  provinceId: string;
  provinceName: string;
  cityId?: string;
  cityName?: string;
}

const DEFAULT_LOCATION: UserLocation = {
  provinceId: '32',
  provinceName: 'Jawa Barat (Pusat)',
  cityName: 'Kota Depok',
};

export const LocationSelectorBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<UserLocation>(DEFAULT_LOCATION);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('luvira_user_location');
      if (saved) {
        setCurrentLocation(JSON.parse(saved));
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  const handleOpenModal = () => {
    setIsOpen(true);
    setGpsError(null);
    setSearchQuery('');
    if (provinces.length === 0) {
      setLoading(true);
      fetch('/api/shipping/destinations?type=provinces')
        .then((res) => res.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data)) {
            setProvinces(json.data);
          }
        })
        .finally(() => setLoading(false));
    }
  };

  const handleSelectProvince = (prov: any) => {
    const newLoc: UserLocation = {
      provinceId: prov.id,
      provinceName: prov.name,
    };
    setCurrentLocation(newLoc);
    try {
      localStorage.setItem('luvira_user_location', JSON.stringify(newLoc));
    } catch {
      // Abaikan
    }
    setIsOpen(false);
  };

  const handleDetectGps = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsError('Browser atau perangkat Anda tidak mendukung fitur deteksi GPS.');
      return;
    }

    setIsDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const res = await fetch(`/api/shipping/destinations?type=gps&lat=${lat}&lng=${lng}`);
          const json = await res.json();

          if (json.success && json.data) {
            const newLoc: UserLocation = {
              provinceId: json.data.provinceId,
              provinceName: json.data.provinceName,
              cityId: json.data.cityId,
              cityName: json.data.cityName,
            };
            setCurrentLocation(newLoc);
            try {
              localStorage.setItem('luvira_user_location', JSON.stringify(newLoc));
            } catch {
              // Abaikan
            }
            setIsOpen(false);
          } else {
            setGpsError(json.error || 'Gagal memetakan koordinat ke wilayah pengiriman.');
          }
        } catch {
          setGpsError('Koneksi terputus saat membaca lokasi server.');
        } finally {
          setIsDetectingGps(false);
        }
      },
      (error) => {
        setIsDetectingGps(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Izin akses GPS belum diberikan. Silakan pilih provinsi secara manual di bawah.');
        } else {
          setGpsError('Tidak dapat memperoleh sinyal GPS dari perangkat Anda.');
        }
      },
      { timeout: 12000, enableHighAccuracy: true }
    );
  };

  const filteredProvinces = useMemo(() => {
    if (!searchQuery.trim()) return provinces;
    const q = searchQuery.toLowerCase().trim();
    return provinces.filter((p) => (p.name || '').toLowerCase().includes(q));
  }, [provinces, searchQuery]);

  return (
    <>
      {/* Top Location Bar */}
      <div
        id="location-selector-bar"
        className="flex items-center justify-between bg-soft-sand border-b border-border-subtle px-4 sm:px-6 text-xs text-ink-muted"
      >
        <div className="flex items-center space-x-1.5 truncate py-1">
          <MapPin className="h-3.5 w-3.5 text-teal shrink-0" aria-hidden="true" />
          <span className="text-ink-muted">Dikirim ke:</span>
          <span className="font-semibold text-ink truncate" id="selected-location-label">
            {currentLocation.cityName ? `${currentLocation.cityName}, ` : ''}
            {currentLocation.provinceName}
          </span>
        </div>
        <button
          type="button"
          id="btn-open-location-modal"
          onClick={handleOpenModal}
          className="ml-2 min-h-[44px] inline-flex items-center gap-0.5 font-semibold text-teal hover:text-deep-forest transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 rounded"
        >
          <span>Ubah Lokasi</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Modal via UI Kit */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        backdropId="location-modal-backdrop"
        id="location-modal-dialog"
        closeButtonId="btn-close-location-modal"
        ariaLabel="Pilih Wilayah Pengiriman"
        className="max-w-md"
        title={
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-teal/10 p-2 text-teal">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Pilih Wilayah Pengiriman</h3>
              <p className="text-xs text-ink-muted">
                Luvira Multi-Hub Routing (Depok & Yogyakarta)
              </p>
            </div>
          </div>
        }
      >
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Deteksi Lokasi Otomatis (GPS) */}
          <div className="rounded-xl border border-teal/25 bg-status-success-bg p-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Navigation className="h-4 w-4 text-teal mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <h4 className="text-xs font-bold text-deep-forest">
                  Deteksi Lokasi Otomatis (Izin GPS)
                </h4>
                <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                  Izinkan browser membaca posisi perangkat Anda untuk estimasi ongkir & gudang terdekat tercepat.
                </p>
              </div>
            </div>

            {gpsError && (
              <div className="flex items-start gap-1.5 rounded-lg bg-status-error-bg border border-status-error/25 p-2.5 text-xs text-status-error">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{gpsError}</span>
              </div>
            )}

            <Button
              type="button"
              id="btn-detect-gps-location"
              disabled={isDetectingGps}
              onClick={handleDetectGps}
              variant="primary"
              size="md"
              fullWidth
              className="text-xs"
            >
              {isDetectingGps ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mendeteksi Lokasi Perangkat...</span>
                </>
              ) : (
                <>
                  <Navigation className="h-4 w-4" />
                  <span>Gunakan Lokasi Perangkat Saya</span>
                </>
              )}
            </Button>
          </div>

          <div className="relative flex items-center justify-center my-1">
            <div className="border-t border-border-subtle w-full" />
            <span className="bg-surface px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted absolute">
              Atau Pilih Provinsi Manual
            </span>
          </div>

          {/* Kolom Pencarian Provinsi */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" aria-hidden="true" />
            <input
              type="text"
              id="input-search-province"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama provinsi (misal: Jawa Barat, DKI)..."
              className="w-full min-h-[44px] rounded-lg border border-border-subtle bg-warm-cream py-2.5 pl-10 pr-3 text-xs sm:text-sm text-ink placeholder:text-ink-muted/60 focus:border-teal focus:bg-surface focus:outline-none focus:ring-2 focus:ring-teal/25"
            />
          </div>

          {/* Daftar Provinsi */}
          <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
            {loading ? (
              <div className="py-8 text-center text-xs text-ink-muted flex flex-col items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-teal" />
                <span>Memuat data wilayah...</span>
              </div>
            ) : filteredProvinces.length === 0 ? (
              <div className="py-6 text-center text-xs text-ink-muted">
                Tidak ada provinsi yang cocok dengan &quot;{searchQuery}&quot;
              </div>
            ) : (
              filteredProvinces.map((p) => {
                const isSelected = currentLocation.provinceId === p.id;
                return (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => handleSelectProvince(p)}
                    className={`flex w-full min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-status-success-bg text-deep-forest font-bold border border-teal/30'
                        : 'text-ink hover:bg-soft-sand border border-transparent'
                    }`}
                  >
                    <span>{p.name}</span>
                    {isSelected && <Check className="h-4 w-4 text-teal shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="border-t border-border-subtle px-5 py-3.5 bg-warm-cream shrink-0">
          <Button
            type="button"
            id="btn-cancel-location-modal"
            variant="outline"
            size="md"
            fullWidth
            onClick={() => setIsOpen(false)}
            className="text-xs border-border-subtle"
          >
            Batal / Tutup
          </Button>
        </div>
      </Modal>
    </>
  );
};
