import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/security/auth";
import { categorySchema, slugify } from "@/lib/validators/schemas";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return fail("Unauthorized", 401);

    const { id } = await context.params;
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return fail("Invalid category ID", 400);
    }

    const body = await request.json();
    const parsed = categorySchema.parse(body);

    const updated = await prisma.category.update({
      where: { id: categoryId },
      data: {
        title: parsed.title,
        slug: slugify(parsed.title),
        status: parsed.status,
        ...(parsed.image !== undefined ? { image: parsed.image } : {}),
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
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return fail("Invalid category ID", 400);
    }

    await prisma.category.delete({ where: { id: categoryId } });
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
