import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { productSchema, slugify } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const products = await prisma.product.findMany({
      include: { category: { select: { id: true, title: true } } },
      orderBy: { createdAt: "desc" },
    });

    return ok(
      products.map((p) => ({
        ...p,
        ogPrice: Number(p.ogPrice),
        salePrice: Number(p.salePrice),
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const body = await request.json();
    const parsed = productSchema.parse(body);

    const baseSlug = slugify(parsed.title) || `product-${Date.now()}`;
    const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const product = await prisma.product.create({
      data: {
        title: parsed.title,
        slug,
        categoryId: parsed.categoryId,
        shortDescription: parsed.shortDescription,
        longDescription: parsed.longDescription,
        image: parsed.image,
        ogPrice: parsed.ogPrice,
        salePrice: parsed.salePrice,
        inStock: parsed.inStock,
        quantities: parsed.quantities,
        colorNumber: parsed.colorNumber ?? null,
        coverageArea: parsed.coverageArea ?? null,
        qualityPack: parsed.qualityPack ?? null,
        paintType: parsed.paintType,
        status: parsed.status,
      },
    });

    return ok(
      {
        ...product,
        ogPrice: Number(product.ogPrice),
        salePrice: Number(product.salePrice),
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
