import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { isOwner } from '@/lib/auth';
import { Product } from '@/types/product';
import { resolveSockImage } from '@/lib/products/sock-images';
import { revalidateCatalogCache } from '@/lib/catalog/server-catalog';

export const dynamic = 'force-dynamic';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.DATABASE_URL) {
      return Response.json({ error: 'Database belum dikonfigurasi' }, { status: 503 });
    }

    const { id } = await params;
    const body: Partial<Product> = await request.json();
    
    // Construct data object for Prisma
    const dataToUpdate: any = {};
    if (body.name !== undefined) dataToUpdate.name = body.name;
    if (body.model !== undefined) dataToUpdate.model = body.model;
    if (body.price !== undefined) dataToUpdate.price = body.price;
    if (body.originalPrice !== undefined) dataToUpdate.originalPrice = body.originalPrice;
    if (body.rating !== undefined) dataToUpdate.rating = body.rating;
    if (body.reviewsCount !== undefined) dataToUpdate.reviewsCount = body.reviewsCount;
    if (body.badge !== undefined) dataToUpdate.badge = body.badge;
    if (body.description !== undefined) dataToUpdate.description = body.description;
    if (body.features !== undefined) dataToUpdate.features = body.features;

    const ownerStatus = await isOwner();
    
    if (ownerStatus) {
      if ((body as any).costPrice !== undefined) dataToUpdate.costPrice = (body as any).costPrice;
      if ((body as any).packingCost !== undefined) dataToUpdate.packingCost = (body as any).packingCost;
    }

    // Handle variants: since this is a simple CMS, we can delete old variants and create new ones
    // Or we can just update them if we have an array of variants
    if (body.variants) {
      dataToUpdate.variants = {
        deleteMany: {}, // Delete all existing variants for this product
        create: body.variants.map((v) => ({
          id: v.id,
          name: v.name,
          hex: v.hex,
          imageUrl: v.image,
          stock: v.stock,
        })),
      };
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: dataToUpdate,
      include: { variants: true },
    });

    const productData: any = { ...updatedProduct };
    if (!ownerStatus) {
      delete productData.costPrice;
      delete productData.packingCost;
    }

    const mappedProduct = {
      ...productData,
      variants: updatedProduct.variants.map((v: any) => ({
        id: v.id,
        name: v.name,
        hex: v.hex,
        image: resolveSockImage(v.imageUrl, v.name, v.hex, updatedProduct.model),
        stock: v.stock,
      }))
    };

    revalidateCatalogCache();
    return Response.json({ success: true, data: mappedProduct });
  } catch (error) {
    console.error(`[Products API] Error PUT:`, error);
    return Response.json({ error: 'Gagal memperbarui produk' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!process.env.DATABASE_URL) {
      return Response.json({ error: 'Database belum dikonfigurasi' }, { status: 503 });
    }

    const { id } = await params;

    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });

    revalidateCatalogCache();
    return Response.json({ success: true });
  } catch (error) {
    console.error(`[Products API] Error DELETE:`, error);
    return Response.json({ error: 'Gagal menghapus produk' }, { status: 500 });
  }
}
