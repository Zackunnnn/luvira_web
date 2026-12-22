// lib/catalog/server-catalog.ts
// Server-side catalog & site content loader with Next.js unstable_cache + tag revalidation.
// Ensures:
// 1. Single Prisma findMany round-trip (no redundant product.count()).
// 2. Narrow select (never queries ProductCost/HPP or calls cookies()/isOwner() inside cache).
// 3. Production NEVER silently falls back to MOCK_PRODUCTS prices on DB outage.

import { unstable_cache, revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/db';
import { resolveSockImage } from '@/lib/products/sock-images';
import { MOCK_PRODUCTS } from '@/data/products';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import type { Product } from '@/types/product';
import type { SiteContent } from '@/types/content';

export const CATALOG_CACHE_TAG = 'catalog';
export const SITE_CONTENT_CACHE_TAG = 'site-content';
export const CATALOG_REVALIDATE_SECONDS = 60;

export interface PublicCatalogResult {
  products: Product[];
  unavailable: boolean;
  isMock: boolean;
}

function resolveProductList(list: Product[]): Product[] {
  return list.map((p) => ({
    ...p,
    variants: p.variants.map((v) => ({
      ...v,
      image: resolveSockImage(v.image, v.name, v.hex, p.model),
    })),
  }));
}

/**
 * Invalidate cached public catalog immediately after admin/API mutations.
 * Uses `{ expire: 0 }` (Next.js 16 2-arg signature) so stale prices are not served.
 */
export function revalidateCatalogCache(): void {
  try {
    revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
    revalidatePath('/');
  } catch (error) {
    // Allow mutation route handlers called outside a Next.js request context (e.g. unit tests)
    console.warn('[Catalog Cache] revalidateCatalogCache skipped:', error);
  }
}

export function revalidateSiteContentCache(): void {
  try {
    revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 });
    revalidatePath('/');
  } catch (error) {
    console.warn('[Content Cache] revalidateSiteContentCache skipped:', error);
  }
}

/**
 * Pure DB query (1 round-trip via findMany with narrow select — no count(), no HPP/cost, no cookies()).
 */
export async function queryPublicProductsFromDb(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      model: true,
      price: true,
      originalPrice: true,
      rating: true,
      reviewsCount: true,
      badge: true,
      description: true,
      features: true,
      variants: {
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          hex: true,
          imageUrl: true,
          stocks: {
            select: {
              qty: true,
              reserved: true,
            },
          },
        },
      },
    },
  });

  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    model: p.model,
    price: p.price,
    originalPrice: p.originalPrice ?? undefined,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    badge: p.badge ?? undefined,
    description: p.description,
    features: p.features,
    variants: p.variants.map((v) => {
      const totalStock = Array.isArray(v.stocks) && v.stocks.length > 0
        ? v.stocks.reduce((acc, s) => acc + Math.max(0, (s.qty || 0) - (s.reserved || 0)), 0)
        : 0;
      return {
        id: v.id,
        name: v.name,
        hex: v.hex,
        image: resolveSockImage(v.imageUrl, v.name, v.hex, p.model),
        stock: totalStock,
      };
    }),
  }));
}

async function queryPublicSiteContentFromDb(): Promise<SiteContent | null> {
  const record = await prisma.siteContent.findUnique({
    where: { id: 'singleton' },
    select: {
      hero: true,
      about: true,
      features: true,
      microcopy: true,
    },
  });

  if (!record) return null;

  return {
    hero: (record.hero as unknown as SiteContent['hero']) || DEFAULT_SITE_CONTENT.hero,
    about: (record.about as unknown as SiteContent['about']) || DEFAULT_SITE_CONTENT.about,
    features: (record.features as unknown as SiteContent['features']) || DEFAULT_SITE_CONTENT.features,
    microcopy: (record.microcopy as unknown as SiteContent['microcopy']) || DEFAULT_SITE_CONTENT.microcopy,
  };
}

// Keep try/catch OUTSIDE unstable_cache so DB errors are never cached for 60s.
const getCachedPublicProducts = unstable_cache(
  queryPublicProductsFromDb,
  ['public-catalog-products-v1'],
  {
    tags: [CATALOG_CACHE_TAG],
    revalidate: CATALOG_REVALIDATE_SECONDS,
  }
);

const getCachedPublicSiteContent = unstable_cache(
  queryPublicSiteContentFromDb,
  ['public-site-content-v1'],
  {
    tags: [SITE_CONTENT_CACHE_TAG],
    revalidate: CATALOG_REVALIDATE_SECONDS,
  }
);

/**
 * Safe public catalog loader for Server Components and GET /api/products.
 * - Production: DB error or missing DATABASE_URL returns `{ products: [], unavailable: true, isMock: false }`.
 * - Development: DB error or missing DATABASE_URL returns resolved MOCK_PRODUCTS with `isMock: true`.
 * - Empty DB: returns `{ products: [], unavailable: false, isMock: false }` (never invents mock prices).
 */
export async function getPublicCatalog(): Promise<PublicCatalogResult> {
  const isDev = process.env.NODE_ENV === 'development';

  if (!process.env.DATABASE_URL) {
    if (isDev) {
      return {
        products: resolveProductList(MOCK_PRODUCTS),
        unavailable: false,
        isMock: true,
      };
    }
    return { products: [], unavailable: true, isMock: false };
  }

  try {
    const products = await getCachedPublicProducts();
    return {
      products,
      unavailable: false,
      isMock: false,
    };
  } catch (error) {
    console.error('[Catalog Loader] Failed to load products from DB:', error);
    if (isDev) {
      return {
        products: resolveProductList(MOCK_PRODUCTS),
        unavailable: false,
        isMock: true,
      };
    }
    return { products: [], unavailable: true, isMock: false };
  }
}

/**
 * Safe public site content loader (copywriting only, no prices).
 * Falls back cleanly to DEFAULT_SITE_CONTENT if DB is empty or unreachable.
 */
export async function getPublicSiteContent(): Promise<SiteContent> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_SITE_CONTENT;
  }

  try {
    const content = await getCachedPublicSiteContent();
    return content ?? DEFAULT_SITE_CONTENT;
  } catch (error) {
    console.warn('[Content Loader] Falling back to DEFAULT_SITE_CONTENT:', error);
    return DEFAULT_SITE_CONTENT;
  }
}
