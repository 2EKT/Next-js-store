import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { productSchema, slugify } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return fail("Invalid product ID", 400);
    }

    const body = await request.json();
    const parsed = productSchema.parse(body);

    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        title: parsed.title,
        slug: slugify(parsed.title),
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

    return ok({
      ...updated,
      ogPrice: Number(updated.ogPrice),
      salePrice: Number(updated.salePrice),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return fail("Invalid product ID", 400);
    }

    await prisma.product.delete({ where: { id: productId } });
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
