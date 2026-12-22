import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { SiteContent } from '@/types/content';
import { getPublicSiteContent, revalidateSiteContentCache } from '@/lib/catalog/server-catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await getPublicSiteContent();
  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}

export async function PUT(request: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) {
      return Response.json({ error: 'Database belum dikonfigurasi' }, { status: 503 });
    }

    const body: SiteContent = await request.json();

    const updatedContent = await prisma.siteContent.upsert({
      where: { id: 'singleton' },
      update: {
        hero: body.hero as any,
        about: body.about as any,
        features: body.features as any,
        microcopy: body.microcopy as any,
      },
      create: {
        id: 'singleton',
        hero: body.hero as any,
        about: body.about as any,
        features: body.features as any,
        microcopy: body.microcopy as any,
      },
    });

    revalidateSiteContentCache();

    return Response.json({ success: true, data: updatedContent });
  } catch (error) {
    console.error('[Content API] Error PUT:', error);
    return Response.json({ error: 'Gagal memperbarui konten' }, { status: 500 });
  }
}
