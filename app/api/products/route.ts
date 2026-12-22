import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { isOwner } from '@/lib/auth';
import { Product } from '@/types/product';
import { getPublicCatalog, revalidateCatalogCache } from '@/lib/catalog/server-catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  const catalog = await getPublicCatalog();

  if (catalog.unavailable) {
    return new Response(
      JSON.stringify({
        error: 'Katalog sedang tidak dapat diakses. Silakan coba beberapa saat lagi.',
        data: [],
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
  }

  return new Response(
    JSON.stringify({
      data: catalog.products,
      ...(catalog.isMock ? { isMock: true } : {}),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': catalog.isMock
          ? 'no-store'
          : 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) {
      return Response.json({ error: 'Database belum dikonfigurasi' }, { status: 503 });
    }

    const body: Product = await request.json();
    const { id, name, model, price, originalPrice, rating, reviewsCount, badge, description, features, variants } = body;

    const ownerStatus = await isOwner();

    const dataToCreate: any = {
      id: id || `prod-${Date.now()}`,
      name,
      model,
      price,
      originalPrice,
      rating,
      reviewsCount,
      badge,
      description,
      features,
      variants: {
        create: variants.map((v: any) => ({
          id: v.id,
          name: v.name,
          hex: v.hex,
          imageUrl: v.image,
          stock: v.stock,
        }))
      }
    };

    if (ownerStatus) {
      if ((body as any).costPrice !== undefined) dataToCreate.costPrice = (body as any).costPrice;
      if ((body as any).packingCost !== undefined) dataToCreate.packingCost = (body as any).packingCost;
    }

    const newProduct = await prisma.product.create({
      data: dataToCreate,
      include: { variants: true },
    });

    const productData: any = { ...newProduct };
    if (!ownerStatus) {
      delete productData.costPrice;
      delete productData.packingCost;
    }

    const mappedProduct = {
      ...productData,
      variants: newProduct.variants.map((v: any) => ({
        id: v.id,
        name: v.name,
        hex: v.hex,
        image: v.imageUrl,
        stock: v.stock,
      }))
    };

    revalidateCatalogCache();
    return Response.json({ success: true, data: mappedProduct });
  } catch (error) {
    console.error('[Products API] Error POST:', error);
    return Response.json({ error: 'Gagal membuat produk' }, { status: 500 });
  }
}
