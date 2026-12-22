// useProductStore.ts — Zustand state management store for the Luvira product catalog.
// Now acts as a client-side cache and UI state manager, syncing with Postgres via API routes.

import { create } from 'zustand';
import { Product, Category } from '@/types/product';
import { MOCK_PRODUCTS } from '@/data/products';

import {
  CATEGORY_LABEL_MAP,
  DEFAULT_CATEGORIES,
  deriveCategoriesFromProducts,
} from '@/lib/catalog/categories';

export { CATEGORY_LABEL_MAP, DEFAULT_CATEGORIES, deriveCategoriesFromProducts };

interface ProductState {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  hasFetched: boolean;
  hasError: boolean;
  isMock: boolean;

  fetchProducts: () => Promise<void>;
  
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, updatedData: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateVariantStock: (productId: string, variantId: string, stock: number) => Promise<void>;

  addCategory: (category: Category) => void;
  updateCategory: (id: string, updatedData: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  resetToDefaultProducts: () => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  getTotalVariants: () => number;
}

export const useProductStore = create<ProductState>()((set, get) => ({
  products: [],
  categories: DEFAULT_CATEGORIES,
  isLoading: true,
  hasFetched: false,
  hasError: false,
  isMock: false,

  fetchProducts: async () => {
    const isDev = process.env.NODE_ENV === 'development';
    set({ isLoading: true, hasError: false });
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data) && !json.warning) {
          const loadedProducts = json.data;
          set({
            products: loadedProducts,
            categories: deriveCategoriesFromProducts(loadedProducts),
            hasError: false,
            isMock: Boolean(json.isMock),
          });
        } else if (isDev) {
          set({
            products: MOCK_PRODUCTS,
            categories: deriveCategoriesFromProducts(MOCK_PRODUCTS),
            hasError: false,
            isMock: true,
          });
        } else {
          set({
            products: [],
            categories: [],
            hasError: true,
            isMock: false,
          });
        }
      } else if (isDev) {
        set({
          products: MOCK_PRODUCTS,
          categories: deriveCategoriesFromProducts(MOCK_PRODUCTS),
          hasError: false,
          isMock: true,
        });
      } else {
        set({
          products: [],
          categories: [],
          hasError: true,
          isMock: false,
        });
      }
    } catch (e) {
      console.warn('Failed to fetch products from API', e);
      if (isDev) {
        set({
          products: MOCK_PRODUCTS,
          categories: deriveCategoriesFromProducts(MOCK_PRODUCTS),
          hasError: false,
          isMock: true,
        });
      } else {
        set({
          products: [],
          categories: [],
          hasError: true,
          isMock: false,
        });
      }
    } finally {
      set({ isLoading: false, hasFetched: true });
    }
  },

  addProduct: async (product) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (res.ok) {
        const { data } = await res.json();
        set((state) => {
          const nextProducts = [...state.products, data];
          return {
            products: nextProducts,
            categories: deriveCategoriesFromProducts(nextProducts),
          };
        });
      }
    } catch (e) {
      console.error(e);
    }
  },

  updateProduct: async (id, updatedData) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (res.ok) {
        const { data } = await res.json();
        set((state) => {
          const nextProducts = state.products.map((p) => (p.id === id ? data : p));
          return {
            products: nextProducts,
            categories: deriveCategoriesFromProducts(nextProducts),
          };
        });
      }
    } catch (e) {
      console.error(e);
    }
  },

  deleteProduct: async (id) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        set((state) => {
          const nextProducts = state.products.filter((p) => p.id !== id);
          return {
            products: nextProducts,
            categories: deriveCategoriesFromProducts(nextProducts),
          };
        });
      }
    } catch (e) {
      console.error(e);
    }
  },

  updateVariantStock: async (productId, variantId, stock) => {
    // Quick optimistic UI update
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stock: Math.max(0, stock) } : v
              ),
            }
          : p
      ),
    }));

    // In a real app we might just have a dedicated stock endpoint.
    // For now we re-send the whole product to our PUT endpoint
    const product = get().products.find((p) => p.id === productId);
    if (product) {
      try {
        await fetch(`/api/products/${productId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ variants: product.variants }),
        });
      } catch (e) {
        console.error(e);
      }
    }
  },

  addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),
  updateCategory: (id, updatedData) => set((state) => ({
    categories: state.categories.map((c) => (c.id === id ? { ...c, ...updatedData } : c)),
  })),
  deleteCategory: (id) => set((state) => ({
    categories: state.categories.filter((c) => c.id !== id),
  })),

  resetToDefaultProducts: async () => {
    await get().fetchProducts();
    set((state) => ({ categories: deriveCategoriesFromProducts(state.products) }));
  },

  getProductById: (id) => get().products.find((p) => p.id === id),
  getTotalVariants: () => get().products.reduce((total, p) => total + p.variants.length, 0),
}));
