// components/checkout/CascadingAddressCombobox.tsx
// ============================================================================
// Komponen Form Alamat Cascading & Quick Search Luvira 2.0
// Sesuai docs/LUVIRA_2_PLAN.md Bagian 8.1, 13 (E2E-13)
// Mobile-first, Keyboard navigable, Auto-save ke localStorage
// ============================================================================

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Check, Loader2, Navigation } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

export interface AddressDestination {
  provinceId: string;
  provinceName: string;
  cityId: string;
  cityName: string;
  districtId: string;
  districtName: string;
  subDistrictId: string;
  subDistrictName: string;
  postalCode: string;
  street: string;
  rtRw?: string;
  benchmark?: string;
}

interface CascadingAddressProps {
  value: AddressDestination;
  onChange: (dest: AddressDestination) => void;
  error?: string;
}

export const CascadingAddressCombobox: React.FC<CascadingAddressProps> = ({
  value,
  onChange,
  error,
}) => {
  // Mode: "quick" (pencarian cepat) atau "manual" (bertingkat)
  const [activeTab, setActiveTab] = useState<'quick' | 'manual'>('quick');

  // GPS Geolocation state
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Quick search state
  const [quickQuery, setQuickQuery] = useState('');
  const [quickResults, setQuickResults] = useState<any[]>([]);
  const [isSearchingQuick, setIsSearchingQuick] = useState(false);
  const [showQuickDropdown, setShowQuickDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const quickInputRef = useRef<HTMLInputElement>(null);

  // Cascading states
  const [provinces, setProvinces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [subDistricts, setSubDistricts] = useState<any[]>([]);

  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingSubDistricts, setLoadingSubDistricts] = useState(false);

  // Fungsi Deteksi Lokasi Otomatis dari Perangkat (Browser Geolocation API)
  const handleDetectLocation = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsMessage({
        type: 'error',
        text: 'Perangkat atau browser Anda tidak mendukung akses lokasi GPS.',
      });
      return;
    }

    setIsDetectingGps(true);
    setGpsMessage({
      type: 'info',
      text: 'Meminta izin akses lokasi perangkat Anda...',
    });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGpsMessage({
          type: 'info',
          text: 'Koordinat GPS diterima! Menghubungkan ke wilayah pengiriman...',
        });

        try {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const res = await fetch(
            `/api/shipping/destinations?type=gps&lat=${lat}&lng=${lng}`
          );
          const json = await res.json();

          if (json.success && json.data) {
            const d = json.data;
            onChange({
              ...value,
              provinceId: d.provinceId,
              provinceName: d.provinceName,
              cityId: d.cityId,
              cityName: d.cityName,
              districtId: d.districtId,
              districtName: d.districtName,
              subDistrictId: d.subDistrictId,
              subDistrictName: d.subDistrictName,
              postalCode: d.postalCode,
              street: d.street ? (value.street ? value.street : d.street) : value.street,
            });

            setQuickQuery(
              d.formattedAddress ||
                `${d.subDistrictName}, ${d.districtName}, ${d.cityName}`
            );

            setGpsMessage({
              type: 'success',
              text: `Wilayah terdeteksi: ${d.cityName}, ${d.provinceName} (${d.postalCode})`,
            });
          } else {
            setGpsMessage({
              type: 'error',
              text:
                json.error ||
                'Nama wilayah tidak dapat dicocokkan otomatis. Silakan gunakan Cari Cepat.',
            });
          }
        } catch (err: any) {
          console.error('[GPS Geolocation Error]', err);
          setGpsMessage({
            type: 'error',
            text: 'Gagal mendeteksi wilayah dari server. Silakan ketik nama kota di Cari Cepat.',
          });
        } finally {
          setIsDetectingGps(false);
        }
      },
      (err) => {
        setIsDetectingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsMessage({
            type: 'error',
            text: 'Izin lokasi tidak diberikan. Anda tetap bisa memilih wilayah via Cari Cepat di bawah.',
          });
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsMessage({
            type: 'error',
            text: 'Informasi lokasi tidak tersedia pada perangkat ini. Silakan gunakan Cari Cepat.',
          });
        } else {
          setGpsMessage({
            type: 'error',
            text: 'Waktu deteksi lokasi habis. Silakan gunakan Cari Cepat di bawah.',
          });
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Load provinces awal
  useEffect(() => {
    let isMounted = true;
    setLoadingProvinces(true);
    fetch('/api/shipping/destinations?type=provinces')
      .then((res) => res.json())
      .then((json) => {
        if (isMounted && json.success) {
          setProvinces(json.data);
        }
      })
      .catch((err) => console.error('[Fetch Provinces Error]', err))
      .finally(() => {
        if (isMounted) setLoadingProvinces(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Quick search debounce 400ms (E2E-13)
  useEffect(() => {
    if (quickQuery.trim().length < 3) {
      setQuickResults([]);
      setShowQuickDropdown(false);
      return;
    }

    setIsSearchingQuick(true);
    const handler = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/shipping/destinations?type=quick&q=${encodeURIComponent(quickQuery)}`
        );
        const json = await res.json();
        if (json.success) {
          setQuickResults(json.data || []);
          setShowQuickDropdown(true);
          setHighlightedIndex(0);
        }
      } catch (err) {
        console.error('[Quick Search Error]', err);
      } finally {
        setIsSearchingQuick(false);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [quickQuery]);

  // Load cities jika provinceId berubah
  useEffect(() => {
    if (!value.provinceId) {
      setCities([]);
      return;
    }
    setLoadingCities(true);
    fetch(`/api/shipping/destinations?type=cities&provinceId=${value.provinceId}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCities(json.data);
      })
      .catch(console.error)
      .finally(() => setLoadingCities(false));
  }, [value.provinceId]);

  // Load districts jika cityId berubah
  useEffect(() => {
    if (!value.cityId) {
      setDistricts([]);
      return;
    }
    setLoadingDistricts(true);
    fetch(`/api/shipping/destinations?type=districts&cityId=${value.cityId}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setDistricts(json.data);
      })
      .catch(console.error)
      .finally(() => setLoadingDistricts(false));
  }, [value.cityId]);

  // Load subdistricts jika districtId berubah
  useEffect(() => {
    if (!value.districtId) {
      setSubDistricts([]);
      return;
    }
    setLoadingSubDistricts(true);
    fetch(`/api/shipping/destinations?type=subdistricts&districtId=${value.districtId}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setSubDistricts(json.data);
      })
      .catch(console.error)
      .finally(() => setLoadingSubDistricts(false));
  }, [value.districtId]);

  // Pilih item dari Quick Search
  const handleSelectQuickResult = (item: any) => {
    onChange({
      ...value,
      provinceId: item.provinceId,
      provinceName: item.provinceName,
      cityId: item.cityId,
      cityName: item.cityName,
      districtId: item.districtId,
      districtName: item.districtName,
      subDistrictId: item.subDistrictId,
      subDistrictName: item.subDistrictName,
      postalCode: item.postalCode,
    });
    setQuickQuery(item.label);
    setShowQuickDropdown(false);
  };

  // Navigasi keyboard pada quick search dropdown
  const handleKeyDownQuick = (e: React.KeyboardEvent) => {
    if (!showQuickDropdown || quickResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < quickResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : quickResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < quickResults.length) {
        handleSelectQuickResult(quickResults[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowQuickDropdown(false);
    }
  };

  return (
    <Card className="space-y-4 p-4 text-ink sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center space-x-2">
          <MapPin className="h-5 w-5 text-teal shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-bold text-deep-forest sm:text-base">
            Alamat Pengiriman
          </h3>
        </div>
        <div className="flex rounded-lg bg-soft-sand p-1 text-xs font-semibold border border-border-subtle">
          <button
            type="button"
            id="tab-quick-search"
            onClick={() => setActiveTab('quick')}
            className={`min-h-[36px] rounded-md px-3 py-1 transition-colors cursor-pointer ${
              activeTab === 'quick'
                ? 'bg-surface text-deep-forest shadow-[var(--shadow-subtle)]'
                : 'text-ink-muted hover:text-deep-forest'
            }`}
          >
            Cari Cepat
          </button>
          <button
            type="button"
            id="tab-manual-search"
            onClick={() => setActiveTab('manual')}
            className={`min-h-[36px] rounded-md px-3 py-1 transition-colors cursor-pointer ${
              activeTab === 'manual'
                ? 'bg-surface text-deep-forest shadow-[var(--shadow-subtle)]'
                : 'text-ink-muted hover:text-deep-forest'
            }`}
          >
            Pilih Bertingkat
          </button>
        </div>
      </div>

      {/* BANNER DETEKSI LOKASI OTOMATIS (GPS DEVICE) */}
      <div className="rounded-xl border border-teal/25 bg-status-success-bg p-3.5 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-teal/15 text-teal shrink-0">
              <Navigation className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-deep-forest">
                Deteksi Wilayah Otomatis (Izin Lokasi Perangkat)
              </p>
              <p className="text-xs text-ink-muted leading-snug mt-0.5">
                Tanpa perlu memilih manual — tekan tombol untuk mengizinkan deteksi otomatis lokasi & ongkir Anda.
              </p>
            </div>
          </div>
          <Button
            type="button"
            id="btn-detect-gps-location"
            onClick={handleDetectLocation}
            disabled={isDetectingGps}
            variant="secondary"
            size="md"
            className="text-xs shrink-0"
          >
            {isDetectingGps ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Mendeteksi...</span>
              </>
            ) : (
              <>
                <Navigation className="h-4 w-4" />
                <span>Gunakan Lokasi Saya</span>
              </>
            )}
          </Button>
        </div>

        {gpsMessage && (
          <div
            id="gps-feedback-message"
            className={`mt-2.5 rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-2 border ${
              gpsMessage.type === 'success'
                ? 'bg-surface text-deep-forest border-teal/30'
                : gpsMessage.type === 'error'
                ? 'bg-status-error-bg text-status-error border-status-error/30'
                : 'bg-status-warning-bg text-status-warning border-status-warning/30'
            }`}
          >
            {gpsMessage.type === 'success' && (
              <Check className="h-3.5 w-3.5 text-teal shrink-0" />
            )}
            {gpsMessage.type === 'info' && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-status-warning shrink-0" />
            )}
            <span className="flex-1">{gpsMessage.text}</span>
          </div>
        )}
      </div>

      {/* 1. CARI CEPAT AUTOCOMPLETE (DEBOUNCED 400MS) */}
      {activeTab === 'quick' && (
        <div className="relative">
          <label
            htmlFor="input-quick-destination"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Ketik Kelurahan, Kecamatan, atau Kota
          </label>
          <div className="relative">
            <input
              id="input-quick-destination"
              ref={quickInputRef}
              type="text"
              autoComplete="off"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              onKeyDown={handleKeyDownQuick}
              onFocus={() => quickResults.length > 0 && setShowQuickDropdown(true)}
              placeholder="Contoh: Kemirimuka, Beji, Depok"
              className="w-full min-h-[44px] rounded-lg border border-border-subtle bg-surface py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted/60 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" aria-hidden="true" />
            {isSearchingQuick && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-ink-muted" />
            )}
          </div>

          {/* Dropdown Quick Search */}
          {showQuickDropdown && quickResults.length > 0 && (
            <div
              id="quick-destination-dropdown"
              className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-border-subtle bg-surface py-1 shadow-[var(--shadow-float)]"
            >
              {quickResults.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleSelectQuickResult(item)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`flex w-full min-h-[44px] items-center px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    highlightedIndex === index
                      ? 'bg-status-success-bg text-deep-forest font-semibold'
                      : 'text-ink hover:bg-soft-sand'
                  }`}
                >
                  <MapPin className="mr-2 h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Info terpilih dari quick search */}
          {value.provinceName && (
            <div className="mt-2 rounded-lg bg-soft-sand p-2.5 text-xs text-deep-forest border border-border-subtle">
              <span className="font-semibold">Lokasi Terpilih: </span>
              {value.subDistrictName ? `${value.subDistrictName}, ` : ''}
              {value.districtName ? `${value.districtName}, ` : ''}
              {value.cityName}, {value.provinceName} {value.postalCode}
            </div>
          )}
        </div>
      )}

      {/* 2. PILIH BERTINGKAT (PROVINSI -> KOTA -> KECAMATAN -> KELURAHAN) */}
      {activeTab === 'manual' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            id="select-province"
            label="Provinsi *"
            value={value.provinceId}
            onChange={(e) => {
              const pId = e.target.value;
              const pObj = provinces.find((p) => p.id === pId);
              onChange({
                ...value,
                provinceId: pId,
                provinceName: pObj?.name || '',
                cityId: '',
                cityName: '',
                districtId: '',
                districtName: '',
                subDistrictId: '',
                subDistrictName: '',
                postalCode: '',
              });
            }}
            disabled={loadingProvinces}
          >
            <option value="">-- Pilih Provinsi --</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>

          <Select
            id="select-city"
            label="Kota / Kabupaten *"
            value={value.cityId}
            onChange={(e) => {
              const cId = e.target.value;
              const cObj = cities.find((c) => c.id === cId);
              const formattedCityName = cObj ? (cObj.type ? `${cObj.type} ${cObj.name}` : cObj.name) : '';
              onChange({
                ...value,
                cityId: cId,
                cityName: formattedCityName,
                districtId: '',
                districtName: '',
                subDistrictId: '',
                subDistrictName: '',
                postalCode: cObj?.postalCode || '',
              });
            }}
            disabled={!value.provinceId || loadingCities}
          >
            <option value="">-- Pilih Kota/Kabupaten --</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.type ? `${c.type} ` : ''}{c.name}
              </option>
            ))}
          </Select>

          <Select
            id="select-district"
            label="Kecamatan *"
            value={value.districtId}
            onChange={(e) => {
              const dId = e.target.value;
              const dObj = districts.find((d) => d.id === dId);
              onChange({
                ...value,
                districtId: dId,
                districtName: dObj?.name || '',
                subDistrictId: '',
                subDistrictName: '',
              });
            }}
            disabled={!value.cityId || loadingDistricts}
          >
            <option value="">-- Pilih Kecamatan --</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>

          <Select
            id="select-subdistrict"
            label="Kelurahan / Desa *"
            value={value.subDistrictId}
            onChange={(e) => {
              const sdId = e.target.value;
              const sdObj = subDistricts.find((sd) => sd.id === sdId);
              onChange({
                ...value,
                subDistrictId: sdId,
                subDistrictName: sdObj?.name || '',
                postalCode: sdObj?.postalCode || value.postalCode,
              });
            }}
            disabled={!value.districtId || loadingSubDistricts}
          >
            <option value="">-- Pilih Kelurahan --</option>
            {subDistricts.map((sd) => (
              <option key={sd.id} value={sd.id}>
                {sd.name}{sd.postalCode ? ` (${sd.postalCode})` : ''}
              </option>
            ))}
          </Select>
        </div>
      )}

      {/* 3. DETAIL ALAMAT: JALAN, RT/RW, NOMOR, PATOKAN (E2E-13) */}
      <div className="space-y-3 pt-2">
        <Textarea
          id="input-street-address"
          label="Nama Jalan, Gang, Blok, No. Rumah *"
          rows={2}
          required
          value={value.street || ''}
          onChange={(e) => onChange({ ...value, street: e.target.value })}
          placeholder="Contoh: Jl. Margonda Raya No. 45 RT 02/RW 03"
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="input-rtrw"
            label="RT / RW (Opsional)"
            type="text"
            value={value.rtRw || ''}
            onChange={(e) => onChange({ ...value, rtRw: e.target.value })}
            placeholder="02/03"
          />

          <Input
            id="input-postal-code"
            label="Kode Pos *"
            type="text"
            required
            value={value.postalCode || ''}
            onChange={(e) => onChange({ ...value, postalCode: e.target.value })}
            placeholder="16424"
          />
        </div>

        <Input
          id="input-benchmark"
          label="Patokan Kurir (Opsional)"
          type="text"
          value={value.benchmark || ''}
          onChange={(e) => onChange({ ...value, benchmark: e.target.value })}
          placeholder="Dekat Masjid Nurul Huda / Pagar Hitam"
        />
      </div>

      {error && (
        <p className="text-xs font-medium text-status-error" id="address-error-message">
          {error}
        </p>
      )}
    </Card>
  );
};
