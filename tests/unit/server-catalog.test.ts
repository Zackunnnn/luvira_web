import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const findManyMock = vi.fn();
const countMock = vi.fn();
const findUniqueContentMock = vi.fn();
const revalidateTagMock = vi.fn();
const revalidatePathMock = vi.fn();

vi.mock('next/cache', () => ({
  unstable_cache: (fn: () => Promise<unknown>) => fn,
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args),
}));

vi.mock('@/lib/db', () => ({
  prisma: {
    product: {
      findMany: (...args: unknown[]) => findManyMock(...args),
      count: (...args: unknown[]) => countMock(...args),
    },
    siteContent: {
      findUnique: (...args: unknown[]) => findUniqueContentMock(...args),
    },
  },
}));

import {
  getPublicCatalog,
  queryPublicProductsFromDb,
  revalidateCatalogCache,
  CATALOG_CACHE_TAG,
} from '@/lib/catalog/server-catalog';

describe('Server Catalog Loader & Anti-Mock Guard', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.DATABASE_URL = 'postgresql://test-db';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('queryPublicProductsFromDb hanya memanggil findMany sekali dan tidak memanggil count()', async () => {
    findManyMock.mockResolvedValue([
      {
        id: 'p1',
        name: 'Emboss Split Toe',
        model: 'emboss-split-toe',
        price: 35000,
        originalPrice: 45000,
        rating: 4.9,
        reviewsCount: 10,
        badge: 'Best Seller',
        description: 'Desc',
        features: ['Fitur 1'],
        variants: [
          {
            id: 'v1',
            name: 'Cudpahnut',
            hex: '#e2be9e',
            imageUrl: '/socks-web/est6.webp',
            stocks: [
              { qty: 10, reserved: 2 },
              { qty: 5, reserved: 1 },
            ],
          },
          {
            id: 'v2',
            name: 'Special Tan',
            hex: '#e3bea8',
            imageUrl: '/socks-web/est5.webp',
            stocks: [],
          },
        ],
      },
    ]);

    const products = await queryPublicProductsFromDb();
    expect(findManyMock).toHaveBeenCalledTimes(1);
    expect(countMock).not.toHaveBeenCalled();
    expect(products).toHaveLength(1);
    expect(products[0].variants[0].stock).toBe(12);
    expect(products[0].variants[1].stock).toBe(0);
  });

  it('production: DB error mengembalikan array kosong + unavailable: true + isMock: false', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    findManyMock.mockRejectedValue(new Error('DB offline'));

    const result = await getPublicCatalog();
    expect(result.products).toEqual([]);
    expect(result.unavailable).toBe(true);
    expect(result.isMock).toBe(false);
    errSpy.mockRestore();
    vi.unstubAllEnvs();
  });

  it('production: DATABASE_URL kosong mengembalikan array kosong + unavailable: true + isMock: false', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.DATABASE_URL;

    const result = await getPublicCatalog();
    expect(result.products).toEqual([]);
    expect(result.unavailable).toBe(true);
    expect(result.isMock).toBe(false);
    vi.unstubAllEnvs();
  });

  it('production: DB kosong mengembalikan array kosong tanpa fallback MOCK_PRODUCTS', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    findManyMock.mockResolvedValue([]);

    const result = await getPublicCatalog();
    expect(result.products).toEqual([]);
    expect(result.unavailable).toBe(false);
    expect(result.isMock).toBe(false);
    vi.unstubAllEnvs();
  });

  it('development: DB error mengembalikan 5 MOCK_PRODUCTS dengan isMock: true', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    findManyMock.mockRejectedValue(new Error('Local Neon unreachable'));

    const result = await getPublicCatalog();
    expect(result.products).toHaveLength(5);
    expect(result.unavailable).toBe(false);
    expect(result.isMock).toBe(true);
    errSpy.mockRestore();
    vi.unstubAllEnvs();
  });

  it('revalidateCatalogCache memanggil revalidateTag 2-argumen dengan expire: 0 dan revalidatePath("/")', () => {
    revalidateCatalogCache();
    expect(revalidateTagMock).toHaveBeenCalledWith(CATALOG_CACHE_TAG, { expire: 0 });
    expect(revalidatePathMock).toHaveBeenCalledWith('/');
  });
});
