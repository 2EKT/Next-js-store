import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { shadeCardSchema, slugify } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const { id } = await context.params;
    const cardId = Number(id);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      return fail("Invalid shade card ID", 400);
    }

    const body = await request.json();
    const parsed = shadeCardSchema.parse(body);

    const updated = await prisma.shadeCard.update({
      where: { id: cardId },
      data: {
        title: parsed.title,
        slug: slugify(parsed.title),
        description: parsed.description ?? null,
        image: parsed.image ?? null,
        pdfFile: parsed.pdfFile,
      },
    });
    return ok(updated);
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
    const cardId = Number(id);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      return fail("Invalid shade card ID", 400);
    }

    await prisma.shadeCard.delete({ where: { id: cardId } });
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
