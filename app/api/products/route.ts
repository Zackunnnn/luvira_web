import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { isOwner } from '@/lib/auth';
import { Product } from '@/types/product';
import { resolveSockImage } from '@/lib/products/sock-images';
import { MOCK_PRODUCTS } from '@/data/products';
import { revalidateCatalogCache } from '@/lib/catalog/server-catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Check if database is configured
    if (!process.env.DATABASE_URL) {
      const resolvedMock = MOCK_PRODUCTS.map((p) => ({
        ...p,
        variants: p.variants.map((v) => ({
          ...v,
          image: resolveSockImage(v.image, v.name, v.hex, p.model),
        })),
      }));
      return Response.json({ warning: 'Database belum dikonfigurasi', data: resolvedMock });
    }

    const totalCount = await prisma.product.count();
    if (totalCount === 0) {
      const resolvedMock = MOCK_PRODUCTS.map((p) => ({
        ...p,
        variants: p.variants.map((v) => ({
          ...v,
          image: resolveSockImage(v.image, v.name, v.hex, p.model),
        })),
      }));
      return Response.json({ data: resolvedMock });
    }

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        variants: {
          where: {
            isActive: true,
          },
          include: {
            stocks: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
    
    const ownerStatus = await isOwner();

    const mappedProducts = products.map((p) => {
      // Strip cost fields if not owner
      const productData: any = { ...p };
      if (!ownerStatus) {
        delete productData.costPrice;
        delete productData.packingCost;
      }

      return {
        ...productData,
        variants: p.variants.map((v: any) => {
          const totalStock = Array.isArray(v.stocks)
            ? v.stocks.reduce((acc: number, s: any) => acc + Math.max(0, (s.qty || 0) - (s.reserved || 0)), 0)
            : (typeof v.stock === 'number' ? v.stock : 50);
          return {
            id: v.id,
            name: v.name,
            hex: v.hex,
            image: resolveSockImage(v.imageUrl, v.name, v.hex, p.model),
            stock: totalStock,
          };
        }),
      };
    });
    
    return new Response(JSON.stringify({ data: mappedProducts }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    console.warn('[Products API] Fallback to MOCK_PRODUCTS:', error);
    const resolvedMock = MOCK_PRODUCTS.map((p) => ({
      ...p,
      variants: p.variants.map((v) => ({
        ...v,
        image: resolveSockImage(v.image, v.name, v.hex, p.model),
      })),
    }));
    return Response.json({ data: resolvedMock });
  }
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
