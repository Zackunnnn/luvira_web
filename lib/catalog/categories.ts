// lib/catalog/categories.ts — Pure category constants & helpers (safe for Server Components).

import { Product, Category } from '@/types/product';

export const CATEGORY_LABEL_MAP: Record<string, { label: string; iconName: string }> = {
  'emboss': { label: 'Emboss', iconName: 'Sparkles' },
  'emboss-split-toe': { label: 'Emboss Split Toe', iconName: 'Sparkles' },
  'black-sole': { label: 'Black Sole', iconName: 'Layers' },
  'black-sole-split-toe': { label: 'Black Sole Split Toe', iconName: 'Layers' },
  'anti-slip-split-toe': { label: 'Anti-Slip Split Toe', iconName: 'ShieldCheck' },
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'emboss', label: 'Emboss', iconName: 'Sparkles' },
  { id: 'emboss-split-toe', label: 'Emboss Split Toe', iconName: 'Sparkles' },
  { id: 'black-sole', label: 'Black Sole', iconName: 'Layers' },
  { id: 'black-sole-split-toe', label: 'Black Sole Split Toe', iconName: 'Layers' },
  { id: 'anti-slip-split-toe', label: 'Anti-Slip Split Toe', iconName: 'ShieldCheck' },
];

/**
 * Pengaman Awan: turunkan daftar kategori langsung dari model produk yang ada di katalog,
 * diurutkan sesuai urutan baku DEFAULT_CATEGORIES.
 */
export function deriveCategoriesFromProducts(products: Product[]): Category[] {
  if (!products || products.length === 0) {
    return DEFAULT_CATEGORIES;
  }
  const existingModels = new Set(products.map((p) => p.model).filter(Boolean));
  const categories: Category[] = [];

  for (const def of DEFAULT_CATEGORIES) {
    if (existingModels.has(def.id)) {
      categories.push(def);
    }
  }

  for (const model of existingModels) {
    if (!DEFAULT_CATEGORIES.some((c) => c.id === model)) {
      categories.push({
        id: model,
        label: CATEGORY_LABEL_MAP[model]?.label || model,
        iconName: CATEGORY_LABEL_MAP[model]?.iconName || 'Tag',
      });
    }
  }

  return categories.length > 0 ? categories : DEFAULT_CATEGORIES;
}
